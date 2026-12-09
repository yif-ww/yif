// One bank transfer, from "here is the account" to "we're checking it" or "we
// could not confirm it". An approved transfer opens the member portal.

import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { CopyButton } from "@/components/ui/CopyButton";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { WhatsAppQr } from "@/components/ui/WhatsAppQr";
import { getOwnTransfer } from "@/lib/bank-transfer";
import {
  bankAccounts,
  bankTransferReady,
  receiptMessage,
  whatsappLink,
} from "@/lib/bank-transfer-rules";
import { formatCurrency } from "@/lib/currency";
import { ORG } from "@/lib/org-facts";
import { getPaymentSettings } from "@/lib/payment-settings";
import { getViewer } from "@/lib/require-member-access";
import { cancelTransfer, confirmReceiptSent } from "../../bank-transfer-actions";

export const metadata: Metadata = { title: "Pay by bank transfer | YIF" };

const H1 = "font-display text-4xl leading-none font-semibold text-[var(--yif-navy)] sm:text-5xl";
const PRIMARY =
  "inline-flex min-h-12 items-center justify-center rounded-xl bg-[var(--yif-navy)] px-6 font-semibold text-white";
const WHATSAPP =
  "inline-flex min-h-12 items-center justify-center rounded-xl bg-[var(--yif-green)] px-6 font-semibold text-white";

function when(date: Date) {
  return date.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Lagos",
  });
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--yif-cream)] text-[var(--yif-charcoal)]">
      <header className="flex items-center justify-between gap-3 bg-[var(--yif-navy-dark)] px-4 py-3 sm:px-12">
        <Link href="/" className="font-display text-3xl font-bold text-[var(--yif-gold-light)]">
          YIF
        </Link>
        <SignOutButton />
      </header>
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8 sm:px-8">
        {children}
      </main>
    </div>
  );
}

function CancelForm({ reference, label }: { reference: string; label: string }) {
  return (
    <form action={cancelTransfer}>
      <input type="hidden" name="reference" value={reference} />
      <SubmitButton className="min-h-11 text-sm text-[#8a3b28] underline">{label}</SubmitButton>
    </form>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <li className="flex gap-4">
      <span className="flex size-8 flex-none items-center justify-center rounded-full bg-[var(--yif-navy)] font-bold text-white">
        {n}
      </span>
      <div className="flex flex-col items-start gap-2">
        <strong className="text-[17px] text-[var(--yif-navy)]">{title}</strong>
        {children}
      </div>
    </li>
  );
}

export default async function TransferPage({
  params,
}: {
  params: Promise<{ reference: string }>;
}) {
  const { reference } = await params;
  const viewer = await getViewer();
  if (!viewer) redirect("/login");

  const transfer = await getOwnTransfer(viewer.session.user.id, reference);
  if (!transfer) notFound();
  if (transfer.status === "SUCCESS") redirect("/dashboard");
  if (transfer.status !== "PENDING" && transfer.status !== "FAILED") redirect("/subscribe");

  const settings = await getPaymentSettings();
  const amount = formatCurrency(Number(transfer.amount), "NGN");
  const metadata = transfer.metadata as { tierName?: string } | null;
  const planName = metadata?.tierName ?? "YIF";
  const name = transfer.customerName ?? viewer.session.user.name;
  const firstName = name.split(" ")[0];
  const message = receiptMessage({ name, planName, amount, reference });
  const chat = settings.whatsappNumber
    ? whatsappLink(settings.whatsappNumber, message)
    : ORG.whatsapp;
  const again = viewer.access === "member" ? "/dashboard/membership" : "/subscribe";

  // ── Not confirmed ──────────────────────────────────────────────
  if (transfer.status === "FAILED") {
    return (
      <Shell>
        <div className="mx-auto flex max-w-xl flex-col gap-5">
          <p className="self-start rounded-full bg-[#a8452d] px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-white">
            Payment not confirmed
          </p>
          <h1 className={H1}>We couldn&apos;t confirm your transfer</h1>
          <div className="flex flex-col gap-1.5 rounded-xl border-[1.5px] border-[#e9c3b8] bg-white p-5">
            <strong className="text-sm text-[#8a3b28]">Reason from YIF</strong>
            <p>{transfer.reviewNote}</p>
            <p className="text-sm text-[#5c5c5c]">
              Reference {reference}
              {transfer.reviewedAt && ` · reviewed ${when(transfer.reviewedAt)}`}
            </p>
          </div>
          <p>
            Nothing has been lost. Start a new payment, or message us on WhatsApp and we&apos;ll sort
            it out with you.
          </p>
          <Link href={again} className={PRIMARY}>
            Start a new payment
          </Link>
          <a href={chat} target="_blank" rel="noopener noreferrer" className={WHATSAPP}>
            Message YIF on WhatsApp
          </a>
        </div>
      </Shell>
    );
  }

  // ── Receipt sent, waiting for approval ─────────────────────────
  if (transfer.receiptSentAt) {
    const progress = [
      { done: true, title: "Transfer started", note: `${amount} · ref ${reference}` },
      { done: true, title: "Receipt sent on WhatsApp", note: when(transfer.receiptSentAt) },
      {
        done: false,
        title: "Approval by YIF",
        note: "We match the reference and amount to our bank statement.",
      },
      { done: false, title: "Membership switched on", note: "" },
    ];
    return (
      <Shell>
        <div className="mx-auto flex max-w-xl flex-col gap-5">
          <p className="self-start rounded-full bg-[var(--yif-gold-pale)] px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#5c4416]">
            Waiting for approval
          </p>
          <h1 className={H1}>Thank you, {firstName}. We&apos;re checking your payment.</h1>
          <p>We&apos;ll email you as soon as your membership is switched on. You can close this page.</p>
          <ol className="flex flex-col gap-4 rounded-2xl border-[1.5px] border-[#e2d7c2] bg-white p-5">
            {progress.map((step, i) => (
              <li key={step.title} className="flex items-start gap-3">
                <span
                  className={`flex size-7 flex-none items-center justify-center rounded-full text-sm font-bold ${step.done ? "bg-[var(--yif-green)] text-white" : "border-2 border-[#d6c9b0] text-[#6b6253]"}`}
                >
                  {step.done ? "✓" : i + 1}
                </span>
                <span className="flex flex-col">
                  <strong>{step.title}</strong>
                  {step.note && <span className="text-sm text-[#5c5c5c]">{step.note}</span>}
                </span>
              </li>
            ))}
          </ol>
          <div className="flex flex-col gap-2 rounded-xl bg-[var(--yif-cream-dark)] p-5 text-sm">
            <strong>The message to send</strong>
            <p className="whitespace-pre-line">{message}</p>
          </div>
          <a
            href={chat}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center justify-center rounded-xl border-[1.5px] border-[var(--yif-green)] px-6 font-semibold text-[var(--yif-green)]"
          >
            Send the receipt again on WhatsApp
          </a>
          {viewer.access === "member" && (
            <Link href="/dashboard" className="text-center text-sm underline">
              Back to the member portal
            </Link>
          )}
          <div className="flex justify-center">
            <CancelForm reference={reference} label="Made a mistake? Cancel and start again" />
          </div>
        </div>
      </Shell>
    );
  }

  // ── Pay ────────────────────────────────────────────────────────
  if (!bankTransferReady(settings)) {
    return (
      <Shell>
        <h1 className={H1}>Payment details are being set up</h1>
        <p>
          Please don&apos;t send any money yet. <Link href="/contact" className="underline">Contact us</Link>{" "}
          or call {ORG.phones[0]}.
        </p>
        <div>
          <CancelForm reference={reference} label="Cancel this transfer" />
        </div>
      </Shell>
    );
  }

  const accounts = bankAccounts(settings);

  return (
    <Shell>
      <div className="flex flex-col gap-3">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#a4722a]">
          Last step · Pay
        </p>
        <h1 className={H1}>Pay by bank transfer</h1>
        <p className="max-w-2xl text-[17px] leading-relaxed">
          Transfer the exact amount below{accounts.length > 1 ? ", into either account" : ""}, then send us your receipt on WhatsApp. Your membership is
          switched on as soon as we confirm the payment.
        </p>
      </div>

      <div className="flex flex-col items-start gap-7 lg:flex-row">
        <section className="w-full min-w-0 flex-1 rounded-2xl border-[1.5px] border-[#e2d7c2] bg-white px-5 pt-2 pb-6 sm:px-7">
          <dl>
            <div className="flex items-center justify-between gap-4 py-4">
              <dt className="text-[#5c5c5c]">Amount</dt>
              <dd className="text-2xl font-bold">{amount}</dd>
            </div>
          </dl>
          {accounts.map((account, i) => (
            <dl
              key={account.accountNumber}
              aria-label={accounts.length > 1 ? `Account ${i + 1}` : "Account"}
              className="mt-2 rounded-xl border border-[var(--yif-cream-dark)] px-4"
            >
              {accounts.length > 1 && (
                <p className="pt-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#a4722a]">
                  Option {i + 1}
                </p>
              )}
              {(
                [
                  ["Bank", account.bankName],
                  ["Account name", account.accountName],
                ] as const
              ).map(([label, value]) => (
                <div
                  key={label}
                  className="flex items-center justify-between gap-4 border-b border-[var(--yif-cream-dark)] py-3"
                >
                  <dt className="text-[#5c5c5c]">{label}</dt>
                  <dd className="text-right font-bold break-words">{value}</dd>
                </div>
              ))}
              <div className="flex items-center justify-between gap-4 py-3">
                <div>
                  <dt className="text-[#5c5c5c]">Account number</dt>
                  <dd className="text-2xl font-bold tracking-wider">{account.accountNumber}</dd>
                </div>
                <CopyButton value={account.accountNumber} label="account number" />
              </div>
            </dl>
          ))}
          <div className="mt-4 flex items-center justify-between gap-4 rounded-xl bg-[var(--yif-gold-pale)] p-4">
            <div className="flex flex-col gap-1">
              <span className="text-sm font-semibold text-[#5c4416]">Your payment reference</span>
              <strong className="font-mono text-xl tracking-wide text-[var(--yif-navy)]">
                {reference}
              </strong>
              <span className="text-sm text-[#5c4416]">
                Type it in the transfer description or narration.
              </span>
            </div>
            <CopyButton value={reference} label="reference" />
          </div>
          <p className="mt-4 text-sm text-[#5c5c5c]">
            {planName} membership for {name}, one year.
          </p>
        </section>

        <ol className="flex w-full flex-1 flex-col gap-5">
          <Step n={1} title={`Transfer ${amount}`}>
            <p className="text-[#4a4a4a]">
              From your bank app or at the bank. Use the reference so we can match it to you.
            </p>
          </Step>
          <Step n={2} title="Send the receipt on WhatsApp">
            <p className="text-[#4a4a4a]">
              We open a message with your name, plan and reference filled in. Attach a screenshot of
              your receipt and send.
            </p>
            <a href={chat} target="_blank" rel="noopener noreferrer" className={WHATSAPP}>
              Open WhatsApp
            </a>
            <span className="text-sm text-[#5c5c5c]">Sends to {settings.whatsappNumber}</span>
            <WhatsAppQr link={chat} />
          </Step>
          <Step n={3} title="Tell us you've sent it">
            <p className="text-[#4a4a4a]">This puts your payment in the approval queue.</p>
            <form action={confirmReceiptSent}>
              <input type="hidden" name="reference" value={reference} />
              <SubmitButton className={PRIMARY}>I&apos;ve sent my receipt</SubmitButton>
            </form>
          </Step>
          <li>
            <CancelForm reference={reference} label="Cancel this transfer or change plan" />
          </li>
        </ol>
      </div>
    </Shell>
  );
}
