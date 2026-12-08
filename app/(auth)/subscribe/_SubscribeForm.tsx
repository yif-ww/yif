"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import type { PaymentMethod } from "@/lib/bank-transfer-rules";
import { formatCurrency } from "@/lib/currency";
import type { CheckoutCurrency } from "@/lib/membership-checkout";
import { startMembershipPayment, type PaymentState } from "./actions";

export type Plan = {
  slug: string;
  name: string;
  description: string | null;
  badge: string | null;
  prices: { currency: string; amount: number }[];
};

const ROW =
  "flex cursor-pointer items-center gap-4 rounded-xl border-[1.5px] border-[#e2d7c2] bg-white px-5 py-4 has-[:checked]:border-[var(--yif-gold)] has-[:checked]:ring-[3px] has-[:checked]:ring-[var(--yif-gold-pale)] has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-55";
const RADIO = "size-5 flex-none accent-[var(--yif-gold)]";
const HEADING = "font-display text-3xl font-semibold text-[var(--yif-navy)]";

const METHODS: Record<PaymentMethod, { label: string; about: string; button: string }> = {
  bank_transfer: {
    label: "Bank transfer",
    about:
      "Pay into YIF's Nigerian account, then send the receipt on WhatsApp. We switch on your membership after checking it.",
    button: "Continue to bank details",
  },
  paystack: {
    label: "Card payment",
    about: "You finish paying on Paystack. Your membership starts as soon as the payment succeeds.",
    button: "Continue to Paystack",
  },
  stripe: {
    label: "Card payment",
    about: "You finish paying on Stripe. Your membership starts as soon as the payment succeeds.",
    button: "Continue to Stripe",
  },
};

export function SubscribeForm({
  plans,
  currencies,
  initialSlug,
  initialCurrency,
  country,
  methods,
}: {
  plans: Plan[];
  currencies: CheckoutCurrency[];
  initialSlug: string;
  initialCurrency: CheckoutCurrency;
  country: string | null;
  /** At least one. */
  methods: PaymentMethod[];
}) {
  const [state, action, pending] = useActionState<PaymentState, FormData>(
    startMembershipPayment,
    {},
  );
  const [slug, setSlug] = useState(initialSlug);
  const [currency, setCurrency] = useState(initialCurrency);
  const [method, setMethod] = useState(methods[0]);

  const priceOf = (plan: Plan) => plan.prices.find((p) => p.currency === currency)?.amount ?? 0;
  const chosen = plans.find((p) => p.slug === slug && priceOf(p) > 0) ?? plans.find((p) => priceOf(p) > 0);
  const total = chosen ? formatCurrency(priceOf(chosen), currency) : null;

  return (
    <form action={action} className="flex w-full max-w-2xl flex-col gap-8">
      <fieldset className="flex flex-col gap-3">
        <legend className={`${HEADING} mb-3`}>Your plan</legend>

        {currencies.length > 1 && (
          <div className="flex gap-2" role="radiogroup" aria-label="Currency">
            {currencies.map((c) => (
              <label
                key={c}
                className="cursor-pointer rounded-lg border-[1.5px] border-[#e2d7c2] bg-white px-4 py-2 text-sm font-semibold has-[:checked]:border-[var(--yif-navy)] has-[:checked]:bg-[var(--yif-navy)] has-[:checked]:text-white has-[:focus-visible]:outline-2"
              >
                <input
                  type="radio"
                  name="currency"
                  value={c}
                  checked={currency === c}
                  onChange={() => setCurrency(c)}
                  className="sr-only"
                />
                {c}
              </label>
            ))}
          </div>
        )}
        {currencies.length === 1 && <input type="hidden" name="currency" value={currency} />}

        {plans.map((plan) => {
          const price = priceOf(plan);
          return (
            <label key={plan.slug} className={ROW}>
              <input
                type="radio"
                name="tierSlug"
                value={plan.slug}
                checked={chosen?.slug === plan.slug}
                disabled={price <= 0}
                onChange={() => setSlug(plan.slug)}
                className={RADIO}
              />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <strong className="text-[17px] text-[var(--yif-navy)]">
                  {plan.name}
                  {plan.badge && (
                    <span className="ml-2 rounded-full bg-[var(--yif-gold-pale)] px-2 py-0.5 text-xs text-[#5c4416]">
                      {plan.badge}
                    </span>
                  )}
                </strong>
                {plan.description && (
                  <span className="text-sm text-[#4a4a4a]">{plan.description}</span>
                )}
              </span>
              <strong className="text-lg">
                {price > 0 ? formatCurrency(price, currency) : "Not available"}
              </strong>
            </label>
          );
        })}
        <p className="text-sm text-[#5c5c5c]">
          All prices are for one year.{" "}
          <Link href="/membership" className="underline">
            Compare plans
          </Link>
        </p>
      </fieldset>

      <section className="flex flex-col gap-3">
        <h2 className={HEADING}>Payment</h2>
        {methods.map((m) => (
          <label key={m} className={ROW}>
            <input
              type="radio"
              name="method"
              value={m}
              checked={method === m}
              onChange={() => setMethod(m)}
              className={RADIO}
            />
            <span className="flex flex-col gap-1">
              <strong className="text-[17px] text-[var(--yif-navy)]">{METHODS[m].label}</strong>
              <span className="text-sm leading-normal text-[#4a4a4a]">{METHODS[m].about}</span>
            </span>
          </label>
        ))}
        {country === "Nigeria" && !methods.includes("paystack") && (
          <p className="flex items-center justify-between gap-3 rounded-xl border-[1.5px] border-dashed border-[#e2d7c2] px-5 py-4 text-[#6b6253]">
            Card payment
            <span className="rounded-full bg-[var(--yif-cream-dark)] px-2.5 py-1 text-xs font-semibold text-[#5c5446]">
              Coming soon
            </span>
          </p>
        )}
        <p className="text-sm text-[#5c5c5c]">
          Prices shown for {country ?? "your country"}. Wrong country?{" "}
          <Link href="/contact" className="underline">
            Contact us
          </Link>
          .
        </p>
      </section>

      <section className="flex flex-col gap-3 rounded-2xl border-[1.5px] border-[#e2d7c2] bg-white p-6">
        {chosen && total ? (
          <>
            <p className="flex justify-between gap-4">
              <span>{chosen.name} membership, one year</span>
              <span>{total}</span>
            </p>
            <p className="flex justify-between gap-4 border-t border-[var(--yif-cream-dark)] pt-3 text-lg font-bold">
              <span>Total</span>
              <span>{total}</span>
            </p>
          </>
        ) : (
          <p>No plan is available in {currency} yet.</p>
        )}
        {state.error && (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {state.error}
          </p>
        )}
        <button
          type="submit"
          disabled={pending || !chosen}
          className="min-h-13 rounded-xl bg-[var(--yif-navy)] px-4 py-3 text-base font-semibold text-white transition-colors hover:bg-[var(--yif-navy-light)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "One moment…" : `${METHODS[method].button} →`}
        </button>
      </section>
    </form>
  );
}
