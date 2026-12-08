"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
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

export function SubscribeForm({
  plans,
  currencies,
  initialSlug,
  initialCurrency,
  country,
}: {
  plans: Plan[];
  currencies: CheckoutCurrency[];
  initialSlug: string;
  initialCurrency: CheckoutCurrency;
  country: string | null;
}) {
  const [state, action, pending] = useActionState<PaymentState, FormData>(
    startMembershipPayment,
    {},
  );
  const [slug, setSlug] = useState(initialSlug);
  const [currency, setCurrency] = useState(initialCurrency);

  const priceOf = (plan: Plan) => plan.prices.find((p) => p.currency === currency)?.amount ?? 0;
  const chosen = plans.find((p) => p.slug === slug && priceOf(p) > 0) ?? plans.find((p) => priceOf(p) > 0);
  const total = chosen ? formatCurrency(priceOf(chosen), currency) : null;
  const provider = currency === "NGN" ? "Paystack" : "Stripe";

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
        <div className="rounded-xl border-[1.5px] border-[var(--yif-gold)] bg-white px-5 py-4">
          <strong className="text-[17px] text-[var(--yif-navy)]">Card payment</strong>
          <p className="text-sm text-[#4a4a4a]">
            You finish paying on {provider}. Your membership starts as soon as the payment succeeds.
          </p>
        </div>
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
          {pending ? "One moment…" : `Continue to ${provider} →`}
        </button>
      </section>
    </form>
  );
}
