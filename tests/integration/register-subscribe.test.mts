// Register for free, stay locked until a plan is paid, lock again when it runs
// out. Against a real (throwaway) database; nothing is charged or emailed.
//
//   TEST_DATABASE_URL=postgres://postgres:postgres@localhost:51334/template1 \
//     node --import tsx --test tests/integration/register-subscribe.test.mts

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

const { auth } = await import("../../lib/auth");
const { prisma } = await import("../../lib/prisma");
const { fulfilTransaction } = await import("../../lib/fulfillment");
const { accessFor } = await import("../../lib/membership-access");
const { CheckoutError, prepareMembershipPurchase } = await import("../../lib/membership-checkout");
const { registrationSchema, saveRegistrationProfile } = await import("../../lib/registration");
const { recordTransactionInit } = await import("../../lib/transactions");

const stamp = Date.now().toString(36);
const slug = `reg-${stamp}`;

const form = {
  fullName: "Tolu Adeyemi",
  email: `Tolu_${stamp}@Example.com`,
  password: "correct-horse-battery",
  phone: "+2348000000000",
  country: "Nigeria",
  stateProvince: "Lagos",
  cityDistrict: "Surulere",
};

async function access(userId: string) {
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    include: { member: true },
  });
  return accessFor(user.role, user.member, new Date());
}

async function pay(userId: string, reference: string) {
  const purchase = await prepareMembershipPurchase(userId, slug, "NGN");
  await recordTransactionInit({
    reference,
    purpose: "MEMBERSHIP",
    amountNaira: purchase.price,
    customerEmail: purchase.user.email,
    userId,
    memberId: purchase.member.id,
    metadata: purchase.metadata,
  });
  await prisma.transaction.update({ where: { reference }, data: { status: "SUCCESS" } });
  await fulfilTransaction(reference, {}, { deliver: async () => {} });
  return purchase;
}

describe("register, then subscribe", () => {
  let userId = "";

  before(async () => {
    await prisma.membershipTier.create({
      data: {
        slug,
        name: "Test plan",
        prices: { create: [{ currency: "NGN", amount: 5000 }, { currency: "USD", amount: 20 }] },
      },
    });
  });

  after(async () => {
    await prisma.$disconnect();
  });

  it("refuses a country that is not on the list", () => {
    assert.equal(registrationSchema.safeParse({ ...form, country: "Nigeriaa" }).success, false);
  });

  it("creates an account with no plan and no payment, locked out of the portal", async () => {
    const data = registrationSchema.parse(form);
    assert.equal(data.email, form.email.toLowerCase());
    const result = await auth.api.signUpEmail({
      body: { name: data.fullName, email: data.email, password: data.password },
    });
    userId = result.user.id;
    await saveRegistrationProfile(userId, data);

    const user = await prisma.user.findUniqueOrThrow({
      where: { id: userId },
      include: { member: true, transactions: true },
    });
    assert.equal(user.country, "Nigeria");
    assert.equal(user.continent, "Africa");
    assert.equal(user.member, null);
    assert.equal(user.transactions.length, 0);
    assert.equal(await access(userId), "locked");
  });

  it("charges a member in Nigeria in naira only", async () => {
    await assert.rejects(prepareMembershipPurchase(userId, slug, "USD"), CheckoutError);
  });

  it("stays locked while payment is pending and opens once it is fulfilled", async () => {
    const purchase = await prepareMembershipPurchase(userId, slug, "NGN");
    assert.equal(purchase.paymentType, "membership");
    assert.equal(purchase.member.status, "PENDING");
    assert.equal(await access(userId), "locked");

    await pay(userId, `reg-first-${stamp}`);
    assert.equal(await access(userId), "member");
    const member = await prisma.member.findUniqueOrThrow({ where: { userId } });
    assert.match(member.membershipNumber ?? "", /^YIF-\d{4}-\d{4,}$/);
  });

  it("locks again when the year runs out, and a renewal keeps the number", async () => {
    const before = await prisma.member.update({
      where: { userId },
      data: { expiresAt: new Date(Date.now() - 1000) },
    });
    assert.equal(await access(userId), "locked");

    const purchase = await pay(userId, `reg-renew-${stamp}`);
    assert.equal(purchase.paymentType, "membership_renewal");
    assert.equal(await access(userId), "member");
    const member = await prisma.member.findUniqueOrThrow({ where: { userId } });
    assert.equal(member.membershipNumber, before.membershipNumber);
  });

  it("refuses payment from a suspended member", async () => {
    await prisma.member.update({ where: { userId }, data: { status: "SUSPENDED" } });
    assert.equal(await access(userId), "suspended");
    await assert.rejects(prepareMembershipPurchase(userId, slug, "NGN"), CheckoutError);
  });
});
