import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { accessFor, hasActivePlan } from "../../lib/membership-access";
import { choosePaymentType } from "../../lib/membership-rules";

const now = new Date("2027-01-10T12:00:00Z");
const later = new Date("2027-06-01T00:00:00Z");
const earlier = new Date("2027-01-01T00:00:00Z");
const active = { status: "ACTIVE", expiresAt: later };

describe("membership access", () => {
  it("counts only an active plan that has not run out", () => {
    assert.equal(hasActivePlan(active, now), true);
    assert.equal(hasActivePlan({ status: "ACTIVE", expiresAt: earlier }, now), false);
    assert.equal(hasActivePlan({ status: "ACTIVE", expiresAt: now }, now), false);
    assert.equal(hasActivePlan({ status: "ACTIVE", expiresAt: null }, now), false);
    assert.equal(hasActivePlan({ status: "PENDING", expiresAt: later }, now), false);
    assert.equal(hasActivePlan(null, now), false);
  });

  it("locks accounts that never paid, are pending or have expired", () => {
    assert.equal(accessFor("user", null, now), "locked");
    assert.equal(accessFor("member", { status: "PENDING", expiresAt: null }, now), "locked");
    assert.equal(accessFor("user", { status: "EXPIRED", expiresAt: earlier }, now), "locked");
    assert.equal(accessFor("user", { status: "ACTIVE", expiresAt: earlier }, now), "locked");
    assert.equal(accessFor(null, null, now), "locked");
  });

  it("lets paid members in and tells suspended members apart", () => {
    assert.equal(accessFor("user", active, now), "member");
    assert.equal(accessFor("user", { status: "SUSPENDED", expiresAt: later }, now), "suspended");
  });

  it("never holds admins or payments approvers on the payment screen", () => {
    assert.equal(accessFor("admin", null, now), "admin");
    assert.equal(accessFor("admin", active, now), "admin");
    assert.equal(accessFor("payments", null, now), "approver");
    assert.equal(accessFor("payments", active, now), "member");
  });
});

describe("what a plan payment means", () => {
  const silver = { id: "silver", sortOrder: 1 };
  const gold = { id: "gold", sortOrder: 2 };
  const on = (tier: typeof silver, status: string, expiresAt: Date | null) => ({
    tierId: tier.id,
    tier,
    status,
    expiresAt,
  });
  const pay = (current: ReturnType<typeof on> | null, tier: typeof silver) =>
    choosePaymentType({ current, tier, now });

  it("treats a first payment as a new membership", () => {
    assert.equal(pay(null, gold), "membership");
    assert.equal(pay(on(gold, "PENDING", null), gold), "membership");
  });

  it("renews the same plan, whether or not it has run out", () => {
    assert.equal(pay(on(gold, "ACTIVE", later), gold), "membership_renewal");
    assert.equal(pay(on(gold, "EXPIRED", earlier), gold), "membership_renewal");
  });

  it("upgrades a paid-up member and refuses a paid downgrade", () => {
    assert.equal(pay(on(silver, "ACTIVE", later), gold), "membership_upgrade");
    assert.equal(pay(on(gold, "ACTIVE", later), silver), null);
  });

  it("lets a lapsed member come back on any plan", () => {
    assert.equal(pay(on(gold, "ACTIVE", earlier), silver), "membership");
  });
});
