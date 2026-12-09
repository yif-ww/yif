// Paying membership by bank transfer: the member starts it, sends the receipt on
// WhatsApp, and a payments approver confirms or refuses it. Approval runs the
// same fulfilment as a card payment (lib/fulfillment.ts).
//
// Callers check who is signed in. Every change here is guarded by the row's
// current state, so a double click or two approvers cannot apply it twice.

import {
  BANK_TRANSFER,
  bankTransferReady,
  newTransferReference,
} from "@/lib/bank-transfer-rules";
import { fulfilTransaction, type FulfilmentOptions } from "@/lib/fulfillment";
import { convertToUsd } from "@/lib/fx";
import { CheckoutError, prepareMembershipPurchase } from "@/lib/membership-checkout";
import { getPaymentSettings } from "@/lib/payment-settings";
import { prisma } from "@/lib/prisma";
import { ADMIN, PAYMENTS_APPROVER } from "@/lib/roles";

/** Starts a transfer and returns its reference. */
export async function startBankTransfer(userId: string, tierSlug: string): Promise<string> {
  const [settings, user] = await Promise.all([
    getPaymentSettings(),
    prisma.user.findUniqueOrThrow({ where: { id: userId }, select: { country: true } }),
  ]);
  if (user.country !== "Nigeria") {
    throw new CheckoutError("Bank transfer is only for members living in Nigeria.");
  }
  if (!bankTransferReady(settings)) {
    throw new CheckoutError("Bank transfer is not available right now. Please contact us.");
  }

  // A receipt already sent means money may have moved: never replace that one.
  const sent = await prisma.transaction.findFirst({
    where: { userId, provider: BANK_TRANSFER, status: "PENDING", receiptSentAt: { not: null } },
  });
  if (sent) return sent.reference;

  const { user: buyer, member, price, name, metadata } = await prepareMembershipPurchase(
    userId,
    tierSlug,
    "NGN",
  );

  let reference = newTransferReference();
  while (await prisma.transaction.findUnique({ where: { reference }, select: { id: true } })) {
    reference = newTransferReference();
  }

  await prisma.$transaction([
    prisma.transaction.updateMany({
      where: { userId, provider: BANK_TRANSFER, status: "PENDING" },
      data: { status: "ABANDONED" },
    }),
    prisma.transaction.create({
      data: {
        provider: BANK_TRANSFER,
        reference,
        purpose: "MEMBERSHIP",
        status: "PENDING",
        amount: price,
        currency: "NGN",
        customerEmail: buyer.email,
        customerName: name,
        customerPhone: buyer.phone,
        userId,
        memberId: member.id,
        metadata,
      },
    }),
  ]);
  return reference;
}

export function getOwnTransfer(userId: string, reference: string) {
  return prisma.transaction.findFirst({
    where: { reference, userId, provider: BANK_TRANSFER },
  });
}

/** The newest transfer that still needs the member's attention, if any. */
export async function latestTransfer(userId: string) {
  const row = await prisma.transaction.findFirst({
    where: { userId, provider: BANK_TRANSFER, status: { not: "ABANDONED" } },
    orderBy: { createdAt: "desc" },
  });
  if (row?.status === "PENDING") return row;
  if (row?.status !== "FAILED") return null;
  const paidSince = await prisma.transaction.count({
    where: { userId, purpose: "MEMBERSHIP", status: "SUCCESS", createdAt: { gt: row.createdAt } },
  });
  return paidSince ? null : row;
}

export type ReceiptNotice = {
  to: string[];
  memberName: string;
  amount: number;
  reference: string;
};

/** Everyone who should hear about a receipt: the approvers, or else the admins. */
async function approverEmails(): Promise<string[]> {
  for (const role of [PAYMENTS_APPROVER, ADMIN]) {
    const users = await prisma.user.findMany({ where: { role }, select: { email: true } });
    if (users.length) return users.map((u) => u.email);
  }
  return [];
}

export async function markReceiptSent(
  userId: string,
  reference: string,
  notify: (notice: ReceiptNotice) => Promise<unknown> = async (notice) =>
    (await import("@/lib/send-email")).sendTransferReceiptNotice(notice),
): Promise<boolean> {
  const { count } = await prisma.transaction.updateMany({
    where: { reference, userId, provider: BANK_TRANSFER, status: "PENDING", receiptSentAt: null },
    data: { receiptSentAt: new Date() },
  });
  if (!count) return false;

  const row = await prisma.transaction.findUniqueOrThrow({ where: { reference } });
  const to = await approverEmails();
  if (to.length) {
    // The member's step is saved; a failed email must not undo it.
    await notify({
      to,
      memberName: row.customerName ?? row.customerEmail,
      amount: Number(row.amount),
      reference,
    }).catch((err) => console.error("[bank-transfer] approver email failed:", err));
  }
  return true;
}

export async function cancelBankTransfer(userId: string, reference: string): Promise<boolean> {
  const { count } = await prisma.transaction.updateMany({
    where: { reference, userId, provider: BANK_TRANSFER, status: "PENDING" },
    data: { status: "ABANDONED" },
  });
  return count > 0;
}

export type ReviewResult = { error?: string };

const ALREADY_REVIEWED = "This transfer has already been reviewed or cancelled.";

/** The money has arrived: switch the membership on. */
export async function approveTransfer(
  id: string,
  reviewerId: string,
  options: FulfilmentOptions = {},
): Promise<ReviewResult> {
  const row = await prisma.transaction.findFirst({ where: { id, provider: BANK_TRANSFER } });
  if (!row) return { error: "Transfer not found." };

  const member = row.memberId
    ? await prisma.member.findUnique({ where: { id: row.memberId } })
    : null;
  if (member?.status === "SUSPENDED") {
    return { error: "This member is suspended. Ask an admin before approving." };
  }

  const amount = Number(row.amount);
  const fx = await convertToUsd(amount, row.currency).catch(() => null);
  const now = options.now ?? new Date();
  const claim = await prisma.transaction.updateMany({
    where: { id, provider: BANK_TRANSFER, status: "PENDING" },
    data: {
      status: "SUCCESS",
      channel: BANK_TRANSFER,
      netAmount: amount,
      baseAmount: fx?.baseAmount ?? null,
      fxRate: fx?.fxRate ?? null,
      paidAt: now,
      reviewedAt: now,
      reviewedById: reviewerId,
    },
  });
  if (!claim.count) return { error: ALREADY_REVIEWED };

  try {
    await fulfilTransaction(row.reference, {}, options);
  } catch (err) {
    // Put it back in the queue, so it can be approved again once fixed.
    await prisma.transaction.updateMany({
      where: { id, status: "SUCCESS", fulfilledAt: null },
      data: { status: "PENDING", paidAt: null, reviewedAt: null, reviewedById: null },
    });
    throw err;
  }
  return {};
}

export type RejectionNotice = {
  to: string;
  name: string;
  reference: string;
  reason: string;
};

export async function rejectTransfer(
  id: string,
  reviewerId: string,
  note: string,
  notify: (notice: RejectionNotice) => Promise<unknown> = async (notice) =>
    (await import("@/lib/send-email")).sendTransferNotConfirmed(notice),
): Promise<ReviewResult> {
  const reason = note.trim().slice(0, 500);
  if (reason.length < 5) return { error: "Say why, so the member knows what to do." };

  const { count } = await prisma.transaction.updateMany({
    where: { id, provider: BANK_TRANSFER, status: "PENDING" },
    data: {
      status: "FAILED",
      reviewNote: reason,
      reviewedAt: new Date(),
      reviewedById: reviewerId,
    },
  });
  if (!count) return { error: ALREADY_REVIEWED };

  const row = await prisma.transaction.findUniqueOrThrow({ where: { id } });
  await notify({
    to: row.customerEmail,
    name: row.customerName ?? "Member",
    reference: row.reference,
    reason,
  }).catch((err) => console.error("[bank-transfer] member email failed:", err));
  return {};
}
