// Bank-transfer rules with no database or network, so they can be tested on
// their own.

import { randomInt } from "node:crypto";
import { z } from "zod";

/** `Transaction.provider` for a manual transfer into YIF's account. */
export const BANK_TRANSFER = "bank_transfer";

export type PaymentMethod = "bank_transfer" | "paystack" | "stripe";

export type PaymentSetup = {
  bankTransferEnabled: boolean;
  bankName: string | null;
  accountName: string | null;
  accountNumber: string | null;
  whatsappNumber: string | null;
  paystackMembershipEnabled: boolean;
};

/** Bank transfer is offered only when every detail the member needs is filled in. */
export function bankTransferReady(s: PaymentSetup): boolean {
  return Boolean(
    s.bankTransferEnabled && s.bankName && s.accountName && s.accountNumber && s.whatsappNumber,
  );
}

/** How a member living in `country` can pay for membership right now. */
export function paymentMethodsFor(
  country: string | null | undefined,
  setup: PaymentSetup,
): PaymentMethod[] {
  if (country !== "Nigeria") return ["stripe"];
  const methods: PaymentMethod[] = [];
  if (bankTransferReady(setup)) methods.push("bank_transfer");
  if (setup.paystackMembershipEnabled) methods.push("paystack");
  return methods;
}

export function whatsappLink(number: string, text: string): string {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}

/** The message pre-filled for the member. No email address: keep it short and private. */
export function receiptMessage(input: {
  name: string;
  planName: string;
  amount: string;
  reference: string;
}): string {
  return [
    `Hello YIF, I have paid ${input.amount} for ${input.planName} membership.`,
    `Name: ${input.name}`,
    `Reference: ${input.reference}`,
    "My receipt is attached.",
  ].join("\n");
}

// No 0, O, 1 or I: the member types this into their bank app.
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function newTransferReference(): string {
  let code = "";
  for (let i = 0; i < 6; i++) code += ALPHABET[randomInt(ALPHABET.length)];
  return `YIF-BT-${code}`;
}

// Blank is allowed everywhere: bank transfer is simply not offered until all
// four details are in.
const optional = (pattern: RegExp, message: string) =>
  z
    .string()
    .transform((v) => v.replace(/[\s()-]/g, ""))
    .refine((v) => v === "" || pattern.test(v), message)
    .transform((v) => v || null);

const text = z
  .string()
  .trim()
  .max(100, "Keep names under 100 characters.")
  .transform((v) => v || null);

export const paymentSettingsSchema = z.object({
  bankName: text,
  accountName: text,
  accountNumber: optional(/^\d{10}$/, "The account number must be 10 digits."),
  whatsappNumber: optional(
    /^\+[1-9]\d{7,14}$/,
    "Write the WhatsApp number with the country code, starting with +.",
  ),
  bankTransferEnabled: z.boolean(),
  paystackMembershipEnabled: z.boolean(),
});
