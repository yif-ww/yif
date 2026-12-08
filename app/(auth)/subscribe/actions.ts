"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { startBankTransfer } from "@/lib/bank-transfer";
import { paymentMethodsFor } from "@/lib/bank-transfer-rules";
import {
  CHECKOUT_CURRENCIES,
  CheckoutError,
  prepareMembershipPurchase,
} from "@/lib/membership-checkout";
import { getPaymentSettings } from "@/lib/payment-settings";
import { paystackRequest, toKobo } from "@/lib/paystack";
import { prisma } from "@/lib/prisma";
import { getViewer } from "@/lib/require-member-access";
import { sendMembershipInitialization } from "@/lib/send-email";
import { assertStripeConfigured, stripe, toStripeMinor } from "@/lib/stripe";
import { recordTransactionInit } from "@/lib/transactions";

export type PaymentState = { error?: string };

const schema = z.object({
  tierSlug: z.string().min(1, "Choose a plan").max(64),
  currency: z.enum(CHECKOUT_CURRENCIES),
  method: z.enum(["bank_transfer", "paystack", "stripe"], "Choose how to pay"),
});

type PaystackInit = { authorization_url: string; access_code: string; reference: string };

/** Starts a payment: bank transfer or Paystack in Nigeria, Stripe elsewhere. */
export async function startMembershipPayment(
  _prev: PaymentState,
  formData: FormData,
): Promise<PaymentState> {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  if (viewer.access === "admin") return { error: "Admin accounts do not need a membership." };

  const parsed = schema.safeParse({
    tierSlug: formData.get("tierSlug") ?? "",
    currency: formData.get("currency"),
    method: formData.get("method"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { tierSlug, currency, method } = parsed.data;

  // Never trust the form about which methods are switched on.
  const [{ country }, settings] = await Promise.all([
    prisma.user.findUniqueOrThrow({
      where: { id: viewer.session.user.id },
      select: { country: true },
    }),
    getPaymentSettings(),
  ]);
  if (!paymentMethodsFor(country, settings).includes(method)) {
    return { error: "That way of paying is not available right now." };
  }

  if (method === "bank_transfer") {
    let reference: string;
    try {
      reference = await startBankTransfer(viewer.session.user.id, tierSlug);
    } catch (err) {
      if (err instanceof CheckoutError) return { error: err.message };
      throw err;
    }
    redirect(`/subscribe/transfer/${reference}`);
  }

  let purchase: Awaited<ReturnType<typeof prepareMembershipPurchase>>;
  try {
    purchase = await prepareMembershipPurchase(viewer.session.user.id, tierSlug, currency);
  } catch (err) {
    if (err instanceof CheckoutError) return { error: err.message };
    throw err;
  }
  const { user, member, tier, price, paymentType, name, metadata } = purchase;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://www.yifww.org";
  const record = (reference: string, provider: "paystack" | "stripe") =>
    recordTransactionInit({
      reference,
      purpose: "MEMBERSHIP",
      amountNaira: price,
      currency,
      provider,
      customerEmail: user.email,
      customerName: name,
      customerPhone: user.phone,
      userId: user.id,
      memberId: member.id,
      metadata,
    }).catch((err) => console.error("[startMembershipPayment] tx record failed:", err));

  // ── NGN → Paystack ──────────────────────────────────────────────
  if (currency === "NGN") {
    let init: PaystackInit;
    try {
      const field = (display_name: string, variable_name: string, value: string) => ({
        display_name,
        variable_name,
        value,
      });
      init = (
        await paystackRequest<PaystackInit>("/transaction/initialize", {
          method: "POST",
          body: JSON.stringify({
            email: user.email,
            amount: toKobo(price),
            callback_url: `${appUrl}/payment/callback`,
            metadata: {
              custom_fields: [
                field("Payment Type", "payment_type", paymentType),
                field("Member ID", "member_id", member.id),
                field("Tier ID", "tier_id", tier.id),
                field("To Tier ID", "to_tier_id", tier.id),
                field("Membership Tier", "membership_tier", tier.name),
                field("Full Name", "full_name", name),
              ],
            },
          }),
        })
      ).data;
    } catch (err) {
      return { error: err instanceof Error ? err.message : "Payment setup failed." };
    }

    await prisma.member.update({
      where: { id: member.id },
      data: { paystackRef: init.reference },
    });
    await record(init.reference, "paystack");

    sendMembershipInitialization({
      recipientName: name,
      tierName: tier.name,
      amountNaira: `₦${price.toLocaleString("en-NG")}`,
      reference: init.reference,
      paymentUrl: init.authorization_url,
      recipientEmail: user.email,
    }).catch((err) => console.error("[startMembershipPayment] init email failed:", err));

    redirect(init.authorization_url);
  }

  // ── USD / GBP / EUR → Stripe ─────────────────────────────────────
  try {
    assertStripeConfigured();
  } catch {
    return { error: "International card payments are not available yet. Please contact us." };
  }

  const currencyCode = currency.toLowerCase();
  let checkout: { url: string | null; id: string };
  try {
    checkout = await stripe.checkout.sessions.create({
      mode: "payment",
      currency: currencyCode,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: currencyCode,
            unit_amount: toStripeMinor(price),
            product_data: {
              name: `YIF ${tier.name} Membership`,
              description: tier.description || `Annual ${tier.name} membership`,
            },
          },
        },
      ],
      customer_email: user.email,
      success_url: `${appUrl}/payment/stripe-callback?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/subscribe`,
      metadata: {
        ...metadata,
        purpose: "MEMBERSHIP",
        memberId: member.id,
        userId: user.id,
        customerEmail: user.email,
        customerName: name,
      },
    });
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Card checkout failed." };
  }
  if (!checkout.url) return { error: "Failed to create the payment. Please try again." };

  await record(checkout.id, "stripe");
  redirect(checkout.url);
}
