import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  bankAccounts,
  bankTransferReady,
  newTransferReference,
  paymentMethodsFor,
  paymentSettingsSchema,
  receiptMessage,
  whatsappLink,
} from "../../lib/bank-transfer-rules";
import { canApprovePayments } from "../../lib/roles";

const ready = {
  bankTransferEnabled: true,
  bankName: "Test Bank",
  accountName: "Test Account",
  accountNumber: "0000000000",
  whatsappNumber: "+2348000000000",
  paystackMembershipEnabled: false,
};

describe("bank transfer rules", () => {
  it("is offered only when switched on with all four details", () => {
    assert.equal(bankTransferReady(ready), true);
    assert.equal(bankTransferReady({ ...ready, bankTransferEnabled: false }), false);
    for (const field of ["bankName", "accountName", "accountNumber", "whatsappNumber"] as const) {
      assert.equal(bankTransferReady({ ...ready, [field]: null }), false, field);
    }
  });

  it("chooses how to pay from the country and the switches", () => {
    assert.deepEqual(paymentMethodsFor("Nigeria", ready), ["bank_transfer"]);
    assert.deepEqual(paymentMethodsFor("Nigeria", { ...ready, paystackMembershipEnabled: true }), [
      "bank_transfer",
      "paystack",
    ]);
    assert.deepEqual(paymentMethodsFor("Nigeria", { ...ready, bankName: null }), []);
    assert.deepEqual(paymentMethodsFor("Ghana", ready), ["stripe"]);
    assert.deepEqual(paymentMethodsFor(null, ready), ["stripe"]);
  });

  it("makes references without easily confused characters", () => {
    const seen = new Set<string>();
    for (let i = 0; i < 200; i++) {
      const reference = newTransferReference();
      assert.match(reference, /^YIF-BT-[A-HJ-NP-Z2-9]{6}$/);
      seen.add(reference);
    }
    assert.ok(seen.size > 190);
  });

  it("fills in the WhatsApp message, without an email address", () => {
    const text = receiptMessage({
      name: "Tolu Adeyemi",
      planName: "Gold",
      amount: "₦10,000",
      reference: "YIF-BT-ABC234",
    });
    assert.match(text, /₦10,000 for Gold membership/);
    assert.match(text, /Reference: YIF-BT-ABC234/);
    assert.doesNotMatch(text, /@/);

    const link = new URL(whatsappLink("+234 800 000 0000", text));
    assert.equal(link.origin + link.pathname, "https://wa.me/2348000000000");
    assert.equal(link.searchParams.get("text"), text);
  });

  it("checks what an admin types on the settings page", () => {
    const form = {
      ...ready,
      accountNumber: "0000 000 000",
      whatsappNumber: "+234 800 000 0000",
      secondBankName: "",
      secondAccountName: "",
      secondAccountNumber: "",
    };
    const parsed = paymentSettingsSchema.parse(form);
    assert.equal(parsed.accountNumber, "0000000000");
    assert.equal(parsed.whatsappNumber, "+2348000000000");

    assert.equal(paymentSettingsSchema.parse({ ...form, bankName: "  " }).bankName, null);
    assert.equal(paymentSettingsSchema.parse({ ...form, whatsappNumber: "" }).whatsappNumber, null);
    assert.equal(paymentSettingsSchema.safeParse({ ...form, accountNumber: "12345" }).success, false);
    assert.equal(
      paymentSettingsSchema.safeParse({ ...form, whatsappNumber: "08000000000" }).success,
      false,
    );
  });

  it("lists one or two accounts to pay into", () => {
    assert.equal(bankAccounts(ready).length, 1);
    const both = {
      ...ready,
      secondBankName: "Other Bank",
      secondAccountName: "Other Name",
      secondAccountNumber: "1111111111",
    };
    assert.deepEqual(
      bankAccounts(both).map((a) => a.accountNumber),
      ["0000000000", "1111111111"],
    );
    assert.equal(bankAccounts({ ...both, secondAccountNumber: null }).length, 1, "half-filled is ignored");
  });

  it("needs all three second-account details or none", () => {
    const form = { ...ready, secondBankName: "", secondAccountName: "", secondAccountNumber: "" };
    assert.equal(paymentSettingsSchema.safeParse(form).success, true);
    const full = {
      ...form,
      secondBankName: "Other Bank",
      secondAccountName: "Other Name",
      secondAccountNumber: "1111 111 111",
    };
    assert.equal(paymentSettingsSchema.parse(full).secondAccountNumber, "1111111111");
    assert.equal(paymentSettingsSchema.safeParse({ ...full, secondAccountName: "" }).success, false);
    assert.equal(paymentSettingsSchema.safeParse({ ...full, secondAccountNumber: "12" }).success, false);
  });

  it("lets only admins and payments approvers review transfers", () => {
    assert.equal(canApprovePayments("admin"), true);
    assert.equal(canApprovePayments("payments"), true);
    for (const role of ["user", "member", "organizer", "", null, undefined]) {
      assert.equal(canApprovePayments(role), false, String(role));
    }
  });
});
