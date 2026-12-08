"use client";

import { startTransition, useActionState, type FormEvent } from "react";
import { addApprover, savePaymentSettings, type SettingsState } from "./actions";

const INPUT =
  "min-h-11 w-full rounded-lg border border-white/20 bg-white/5 px-3 text-[15px] text-white focus:border-[var(--yif-gold-light)] focus:outline-none";
const LABEL = "flex flex-col gap-1.5 text-sm font-semibold text-white/80";
const PRIMARY =
  "min-h-11 rounded-lg bg-[var(--yif-gold-light)] px-5 text-sm font-semibold text-[var(--yif-navy-dark)] disabled:opacity-60";

function useKeptForm(save: typeof savePaymentSettings) {
  const [state, action, pending] = useActionState<SettingsState, FormData>(save, {});
  // Submitted by hand so what was typed stays after an error.
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => action(data));
  };
  return { state, pending, onSubmit };
}

function Message({ state }: { state: SettingsState }) {
  return (
    <p role="status" className={`text-sm ${state.error ? "text-red-300" : "text-emerald-300"}`}>
      {state.error ?? state.saved}
    </p>
  );
}

function Switch({
  name,
  label,
  hint,
  on,
}: {
  name: string;
  label: string;
  hint: string;
  on: boolean;
}) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center justify-between gap-4">
      <span>
        <span className="block text-sm font-semibold text-white">{label}</span>
        <span className="block text-sm text-white/55">{hint}</span>
      </span>
      <input type="checkbox" role="switch" name={name} defaultChecked={on} className="peer sr-only" />
      <span
        aria-hidden
        className="relative h-7 w-12 shrink-0 rounded-full bg-white/20 transition-colors after:absolute after:left-1 after:top-1 after:size-5 after:rounded-full after:bg-white after:transition-transform peer-checked:bg-[var(--yif-green)] peer-checked:after:translate-x-5 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--yif-gold-light)]"
      />
    </label>
  );
}

export function SettingsForm({
  settings,
}: {
  settings: {
    bankName: string;
    accountName: string;
    accountNumber: string;
    secondBankName: string;
    secondAccountName: string;
    secondAccountNumber: string;
    whatsappNumber: string;
    bankTransferEnabled: boolean;
    paystackMembershipEnabled: boolean;
  };
}) {
  const { state, pending, onSubmit } = useKeptForm(savePaymentSettings);

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <label className={LABEL}>
        Bank name
        <input name="bankName" defaultValue={settings.bankName} className={INPUT} />
      </label>
      <label className={LABEL}>
        Account name
        <input name="accountName" defaultValue={settings.accountName} className={INPUT} />
      </label>
      <label className={LABEL}>
        Account number
        <input
          name="accountNumber"
          inputMode="numeric"
          defaultValue={settings.accountNumber}
          className={INPUT}
        />
      </label>
      <fieldset className="flex flex-col gap-4 rounded-xl border border-white/10 p-4">
        <legend className="px-2 text-sm font-semibold text-white/80">
          Second account (optional)
        </legend>
        <label className={LABEL}>
          Bank name
          <input name="secondBankName" defaultValue={settings.secondBankName} className={INPUT} />
        </label>
        <label className={LABEL}>
          Account name
          <input name="secondAccountName" defaultValue={settings.secondAccountName} className={INPUT} />
        </label>
        <label className={LABEL}>
          Account number
          <input
            name="secondAccountNumber"
            inputMode="numeric"
            defaultValue={settings.secondAccountNumber}
            className={INPUT}
          />
        </label>
      </fieldset>
      <label className={LABEL}>
        WhatsApp number for receipts
        <input
          name="whatsappNumber"
          type="tel"
          placeholder="+234…"
          defaultValue={settings.whatsappNumber}
          className={INPUT}
        />
      </label>
      <Switch
        name="bankTransferEnabled"
        label="Offer bank transfer"
        hint="Members in Nigeria. Needs all four details above."
        on={settings.bankTransferEnabled}
      />
      <Switch
        name="paystackMembershipEnabled"
        label="Paystack (Nigeria)"
        hint="Card payment for membership. Keep off until Paystack onboarding is done."
        on={settings.paystackMembershipEnabled}
      />
      <Message state={state} />
      <button type="submit" disabled={pending} className={`${PRIMARY} self-start`}>
        {pending ? "Saving…" : "Save settings"}
      </button>
    </form>
  );
}

export function AddApproverForm() {
  const { state, pending, onSubmit } = useKeptForm(addApprover);

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-2">
      <label className={LABEL}>
        Add by account email
        <input name="email" type="email" required className={INPUT} />
      </label>
      <Message state={state} />
      <button type="submit" disabled={pending} className={`${PRIMARY} self-start`}>
        {pending ? "Adding…" : "Add approver"}
      </button>
    </form>
  );
}
