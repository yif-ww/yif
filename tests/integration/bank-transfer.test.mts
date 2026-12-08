// Paying membership by bank transfer, from start to approval or refusal.
// Against a real (throwaway) database; nothing is emailed.
//
//   TEST_DATABASE_URL=postgres://postgres:postgres@localhost:51334/template1 \
//     node --import tsx --test tests/integration/bank-transfer.test.mts

import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";

const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error("Set TEST_DATABASE_URL to a throwaway local database.");
const host = new URL(url.replace(/^postgres(ql)?:/, "http:")).hostname;
if (host !== "localhost" && host !== "127.0.0.1") {
  throw new Error(`Refusing to run integration tests against ${host}.`);
}
process.env.DATABASE_URL = url;
process.env.BETTER_AUTH_SECRET = "test-secret-test-secret-test-secret-123";
process.env.BETTER_AUTH_URL = "http://localhost:3000";
process.env.RESEND_API_KEY = "re_test_dummy"; // never used: delivery is faked

const { prisma } = await import("../../lib/prisma");
const bank = await import("../../lib/bank-transfer");
const { accessFor } = await import("../../lib/membership-access");
const { CheckoutError } = await import("../../lib/membership-checkout");
const { getPaymentSettings } = await import("../../lib/payment-settings");

type Notice = import("../../lib/bank-transfer").ReceiptNotice;
type Refusal = import("../../lib/bank-transfer").RejectionNotice;

const stamp = Date.now().toString(36);
const slug = `bt-${stamp}`;
let counter = 0;

const details = {
  bankTransferEnabled: true,
  bankName: "Test Bank",
  accountName: "Test Account",
  accountNumber: "0000000000",
  whatsappNumber: "+2348000000000",
};

async function makeUser(country = "Nigeria", role = "user") {
  const id = `bt_${stamp}_${counter++}`;
  return prisma.user.create({
    data: {
      id,
      name: "Tolu Adeyemi",
      email: `${id}@example.com`,
      emailVerified: true,
      country,
      role,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  });
}

async function access(userId: string) {
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    include: { member: true },
  });
  return accessFor(user.role, user.member, new Date());
}

const row = (reference: string) => prisma.transaction.findUniqueOrThrow({ where: { reference } });

/** Starts a transfer and says the receipt is sent. */
async function sentTransfer() {
  const user = await makeUser();
  const reference = await bank.startBankTransfer(user.id, slug);
  await bank.markReceiptSent(user.id, reference, async () => {});
  return { user, reference, id: (await row(reference)).id };
}

describe("paying by bank transfer", () => {
  let approver: { id: string; email: string };

  before(async () => {
    await prisma.membershipTier.create({
      data: { slug, name: "Test plan", prices: { create: [{ currency: "NGN", amount: 5000 }] } },
    });
    await getPaymentSettings();
    await prisma.paymentSettings.update({ where: { id: "default" }, data: details });
    approver = await makeUser("Nigeria", "payments");
  });

  after(async () => {
    await prisma.paymentSettings.delete({ where: { id: "default" } });
    await prisma.user.update({ where: { id: approver.id }, data: { role: "user" } });
    await prisma.$disconnect();
  });

  it("refuses someone outside Nigeria", async () => {
    const user = await makeUser("Ghana");
    await assert.rejects(() => bank.startBankTransfer(user.id, slug), CheckoutError);
    assert.equal(await prisma.transaction.count({ where: { userId: user.id } }), 0);
  });

  it("is refused while a bank detail is missing", async () => {
    const user = await makeUser();
    await prisma.paymentSettings.update({ where: { id: "default" }, data: { accountNumber: null } });
    await assert.rejects(() => bank.startBankTransfer(user.id, slug), CheckoutError);
    await prisma.paymentSettings.update({ where: { id: "default" }, data: details });
  });

  it("goes from start to receipt to approval, once only", async () => {
    const user = await makeUser();
    const first = await bank.startBankTransfer(user.id, slug);
    const reference = await bank.startBankTransfer(user.id, slug);
    assert.equal((await row(first)).status, "ABANDONED", "changing your mind closes the old one");

    const started = await row(reference);
    assert.equal(started.status, "PENDING");
    assert.equal(started.provider, "bank_transfer");
    assert.equal(Number(started.amount), 5000, "the price comes from the database");
    assert.equal(await access(user.id), "locked");

    const notices: Notice[] = [];
    const notify = async (n: Notice) => void notices.push(n);
    assert.equal(await bank.markReceiptSent(user.id, reference, notify), true);
    assert.equal(await bank.markReceiptSent(user.id, reference, notify), false);
    assert.equal(notices.length, 1);
    assert.ok(notices[0].to.includes(approver.email));
    assert.equal(
      await bank.startBankTransfer(user.id, slug),
      reference,
      "a transfer with a receipt is never replaced",
    );

    let delivered = 0;
    const options = { deliver: async () => void delivered++ };
    assert.deepEqual(await bank.approveTransfer(started.id, approver.id, options), {});
    assert.ok((await bank.approveTransfer(started.id, approver.id, options)).error);
    assert.equal(delivered, 1);

    const member = await prisma.member.findUniqueOrThrow({ where: { userId: user.id } });
    assert.equal(member.status, "ACTIVE");
    assert.ok(member.membershipNumber);
    assert.ok(member.expiresAt! > new Date());
    assert.equal(await access(user.id), "member");

    const done = await row(reference);
    assert.equal(done.status, "SUCCESS");
    assert.equal(done.reviewedById, approver.id);
    assert.equal(await bank.latestTransfer(user.id), null);
  });

  it("keeps one person's transfer away from another", async () => {
    const { reference } = await sentTransfer();
    const other = await makeUser();
    assert.equal(await bank.getOwnTransfer(other.id, reference), null);
    assert.equal(await bank.cancelBankTransfer(other.id, reference), false);
    assert.equal(await bank.markReceiptSent(other.id, reference, async () => {}), false);
    assert.equal((await row(reference)).status, "PENDING");
  });

  it("refuses with a reason the member can see, and lets them start again", async () => {
    const { user, reference, id } = await sentTransfer();
    const told: Refusal[] = [];
    const notify = async (n: Refusal) => void told.push(n);

    assert.ok((await bank.rejectTransfer(id, approver.id, "no", notify)).error);
    assert.deepEqual(
      await bank.rejectTransfer(id, approver.id, "No money has arrived.", notify),
      {},
    );
    assert.equal(told.length, 1);
    assert.equal(told[0].to, user.email);

    const refused = await row(reference);
    assert.equal(refused.status, "FAILED");
    assert.equal(refused.reviewNote, "No money has arrived.");
    assert.ok((await bank.approveTransfer(id, approver.id)).error);
    assert.equal(await access(user.id), "locked");
    assert.equal((await bank.latestTransfer(user.id))?.reference, reference);

    assert.notEqual(await bank.startBankTransfer(user.id, slug), reference);
  });

  it("does not switch on a suspended member", async () => {
    const { user, reference, id } = await sentTransfer();
    await prisma.member.update({ where: { userId: user.id }, data: { status: "SUSPENDED" } });
    assert.ok((await bank.approveTransfer(id, approver.id)).error);
    assert.equal((await row(reference)).status, "PENDING");
  });
});
