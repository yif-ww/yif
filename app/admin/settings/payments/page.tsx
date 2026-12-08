import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { auth } from "@/lib/auth";
import { bankTransferReady } from "@/lib/bank-transfer-rules";
import { getPaymentSettings } from "@/lib/payment-settings";
import { prisma } from "@/lib/prisma";
import { ADMIN, PAYMENTS_APPROVER } from "@/lib/roles";
import { AddApproverForm, SettingsForm } from "./_Forms";
import { removeApprover } from "./actions";

export const metadata: Metadata = { title: "Admin — Payment settings | YIF" };

const CARD = "rounded-2xl border border-white/10 bg-[var(--yif-navy)] p-5 sm:p-6";

export default async function PaymentSettingsPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session || session.user.role !== ADMIN) redirect("/dashboard");

  const [settings, approvers] = await Promise.all([
    getPaymentSettings(),
    prisma.user.findMany({
      where: { role: PAYMENTS_APPROVER },
      orderBy: { name: "asc" },
      select: { id: true, name: true, email: true },
    }),
  ]);

  return (
    <div className="min-h-screen bg-[var(--yif-navy-dark)] px-4 py-8 text-white sm:px-6 lg:px-8">
      <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--yif-terracotta)]">
        Settings
      </p>
      <h1 className="font-display text-3xl font-semibold sm:text-4xl">Payment settings</h1>
      <p className="mt-1 mb-2 text-sm text-white/55">
        These details show to members in Nigeria who choose bank transfer. Changes apply straight
        away.
      </p>
      <p className="mb-8 text-sm font-semibold text-[var(--yif-gold-light)]">
        {bankTransferReady(settings)
          ? "Bank transfer is on."
          : "Bank transfer is not offered yet."}
      </p>

      <div className="grid max-w-5xl items-start gap-6 lg:grid-cols-2">
        <section aria-label="Bank details" className={CARD}>
          <SettingsForm
            settings={{
              bankName: settings.bankName ?? "",
              accountName: settings.accountName ?? "",
              accountNumber: settings.accountNumber ?? "",
              secondBankName: settings.secondBankName ?? "",
              secondAccountName: settings.secondAccountName ?? "",
              secondAccountNumber: settings.secondAccountNumber ?? "",
              whatsappNumber: settings.whatsappNumber ?? "",
              bankTransferEnabled: settings.bankTransferEnabled,
              paystackMembershipEnabled: settings.paystackMembershipEnabled,
            }}
          />
        </section>

        <section aria-labelledby="approvers" className={`${CARD} flex flex-col gap-4`}>
          <div>
            <h2 id="approvers" className="font-display text-2xl font-semibold">
              Approvers
            </h2>
            <p className="mt-1 text-sm text-white/55">
              They can only see and approve bank transfers, and get an email when a member says a
              receipt is sent.
            </p>
          </div>

          {approvers.length === 0 ? (
            <p className="text-sm text-white/55">
              No approvers yet. Until you add one, admins get the emails.
            </p>
          ) : (
            <ul className="flex flex-col divide-y divide-white/10">
              {approvers.map((person) => (
                <li key={person.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold">{person.name}</span>
                    <span className="block break-words text-sm text-white/55">{person.email}</span>
                  </span>
                  <form action={removeApprover}>
                    <input type="hidden" name="userId" value={person.id} />
                    <SubmitButton
                      className="min-h-11 rounded-lg border border-white/35 px-4 text-sm font-semibold"
                    >
                      Remove
                    </SubmitButton>
                  </form>
                </li>
              ))}
            </ul>
          )}

          <AddApproverForm />
        </section>
      </div>
    </div>
  );
}
