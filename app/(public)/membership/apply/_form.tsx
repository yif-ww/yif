"use client";

import Link from "next/link";
import { startTransition, useActionState, useEffect, useState } from "react";
import { registerAccount, type RegisterState } from "./actions";

type CountryOption = { name: string; continent: string };

const INPUT =
  "min-h-12 w-full rounded-xl border-[1.5px] border-[#d6c9b0] bg-white px-4 py-3 text-[15px] text-[var(--yif-charcoal)] focus:border-[var(--yif-navy)] focus:outline-none focus:ring-1 focus:ring-[var(--yif-navy)] disabled:opacity-60";

function Field({
  id,
  label,
  errors,
  hint,
  children,
}: {
  id: string;
  label: string;
  errors?: string[];
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-[var(--yif-navy)]">
        {label}
      </label>
      {children}
      {hint && !errors && <p className="text-[13px] text-[#5c5c5c]">{hint}</p>}
      {errors && (
        <p role="alert" className="text-[13px] text-red-700">
          {errors[0]}
        </p>
      )}
    </div>
  );
}

export function RegisterForm({ tier, currency }: { tier?: string; currency?: string }) {
  const [state, formAction, pending] = useActionState<RegisterState, FormData>(
    registerAccount,
    {},
  );
  const [countries, setCountries] = useState<CountryOption[]>([]);
  const [country, setCountry] = useState("");
  // States are remembered with the country they belong to, so a late reply for
  // an earlier choice is never shown.
  const [loaded, setLoaded] = useState<{ country: string; states: string[] }>({
    country: "",
    states: [],
  });
  const states = loaded.country === country ? loaded.states : [];

  useEffect(() => {
    fetch("/api/locations/countries")
      .then((r) => r.json())
      .then(setCountries)
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!country) return;
    fetch(`/api/locations/states?country=${encodeURIComponent(country)}`)
      .then((r) => r.json())
      .then((list: string[]) => setLoaded({ country, states: list }))
      .catch(() => {});
  }, [country]);

  const errors = state.fieldErrors ?? {};

  return (
    <div className="bg-[var(--yif-cream)] px-5 py-12 text-[var(--yif-charcoal)]">
      <div className="mx-auto flex max-w-3xl flex-col gap-7">
        <div className="flex flex-col gap-3">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#a4722a]">
            Step 1 · Create your account
          </p>
          <h1 className="font-display text-4xl leading-none font-semibold text-[var(--yif-navy)] sm:text-6xl">
            Join the Yoruba Indigenes&apos; Foundation
          </h1>
          <p className="text-[17px] leading-relaxed">
            Creating an account is free and takes a minute. Next, you choose a yearly membership
            plan and pay to open the member portal.
          </p>
          <p className="text-sm">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-[var(--yif-navy)] underline">
              Sign in
            </Link>
          </p>
        </div>

        <form
          // Submitted by hand so a rejected form keeps what was typed.
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            startTransition(() => formAction(data));
          }}
          className="flex flex-col gap-5 rounded-2xl border-[1.5px] border-[#e2d7c2] bg-white p-5 sm:p-7"
        >
          {tier && <input type="hidden" name="tier" value={tier} />}
          {currency && <input type="hidden" name="currency" value={currency} />}

          {state.error && (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {state.error}
            </p>
          )}

          <Field id="fullName" label="Full name" errors={errors.fullName}>
            <input id="fullName" name="fullName" autoComplete="name" required placeholder="As it should appear on your card" className={INPUT} />
          </Field>
          <div className="flex flex-wrap gap-5 *:flex-1 *:basis-56">
            <Field id="email" label="Email" errors={errors.email}>
              <input id="email" name="email" type="email" autoComplete="email" required className={INPUT} />
            </Field>
            <Field id="phone" label="Phone (WhatsApp if you have it)" errors={errors.phone}>
              <input id="phone" name="phone" type="tel" autoComplete="tel" required placeholder="+234" className={INPUT} />
            </Field>
          </div>
          <Field id="password" label="Password" errors={errors.password} hint="At least 8 characters.">
            <input id="password" name="password" type="password" autoComplete="new-password" required minLength={8} className={INPUT} />
          </Field>
          <div className="flex flex-wrap gap-5 *:flex-1 *:basis-56">
            <Field id="country" label="Country you live in" errors={errors.country}>
              <select id="country" name="country" required value={country} onChange={(e) => setCountry(e.target.value)} className={INPUT}>
                <option value="">{countries.length ? "Select country" : "Loading…"}</option>
                {countries.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="stateProvince" label="State or region" errors={errors.stateProvince}>
              <select id="stateProvince" name="stateProvince" disabled={!states.length} className={INPUT} key={country}>
                <option value="">
                  {states.length ? "Select state or region" : country ? "None listed" : "Select country first"}
                </option>
                {states.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="cityDistrict" label="City or district" errors={errors.cityDistrict}>
              <input id="cityDistrict" name="cityDistrict" autoComplete="address-level2" required className={INPUT} />
            </Field>
          </div>

          <button
            type="submit"
            disabled={pending}
            className="min-h-13 rounded-xl bg-[var(--yif-navy)] px-4 py-3 text-base font-semibold text-white transition-colors hover:bg-[var(--yif-navy-light)] disabled:opacity-60"
          >
            {pending ? "Creating your account…" : "Create my account"}
          </button>
          <p className="text-center text-[13px] leading-relaxed text-[#5c5c5c]">
            By creating an account you agree to our{" "}
            <Link href="/terms" className="underline">
              terms
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="underline">
              privacy policy
            </Link>
            .
          </p>
        </form>
      </div>
    </div>
  );
}
