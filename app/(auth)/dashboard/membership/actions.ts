"use server";

import { getTierBySlug } from "@/lib/membership";
import { prisma } from "@/lib/prisma";
import { requireMemberAccess } from "@/lib/require-member-access";

// Renewing and upgrading are paid for on /subscribe.

type ActionState = {
  error?: string;
  success?: boolean;
};

// ────────────────────────────────────────────────
// DOWNGRADE: schedules a tier change — no payment
// required; takes effect at next renewal.
// ────────────────────────────────────────────────
export async function scheduleMembershipDowngrade(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { member } = await requireMemberAccess();

  const tierSlug = (formData.get("tierSlug") as string | null)?.trim();
  if (!tierSlug) return { error: "Invalid tier selected." };

  const targetTier = await getTierBySlug(tierSlug);
  if (!targetTier) return { error: "The selected tier was not found." };

  if (targetTier.sortOrder >= member.tier.sortOrder) {
    return { error: "Use the upgrade option to move to a higher tier." };
  }

  await prisma.member.update({
    where: { id: member.id },
    data: { pendingTierId: targetTier.id },
  });

  return { success: true };
}

// ────────────────────────────────────────────────
// CANCEL DOWNGRADE: clears pending tier change.
// ────────────────────────────────────────────────
export async function cancelPendingDowngrade(
  _prev: ActionState,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _formData: FormData,
): Promise<ActionState> {
  const { member } = await requireMemberAccess();

  await prisma.member.update({
    where: { id: member.id },
    data: { pendingTierId: null },
  });

  return { success: true };
}
