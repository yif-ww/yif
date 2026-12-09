// The only area a payments approver can open. Admin pages stay admin-only.

import type { Metadata } from "next";
import Link from "next/link";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { requireApprover } from "@/lib/require-member-access";
import { ADMIN } from "@/lib/roles";
import { NOINDEX } from "@/lib/seo";

export const metadata: Metadata = NOINDEX;

export default async function StaffPaymentsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { role } = await requireApprover();
  const link = "rounded-lg px-3 py-2.5 text-sm text-white/70 hover:bg-white/5 hover:text-white";

  return (
    <div className="flex min-h-screen flex-col bg-[var(--yif-navy-dark)] text-white">
      <header className="flex flex-wrap items-center gap-2 border-b border-white/10 bg-[var(--yif-navy)] px-4 py-3 sm:px-8">
        <span className="font-display mr-4 text-2xl font-bold text-[var(--yif-gold-light)]">
          YIF Payments
        </span>
        <nav aria-label="Payments" className="flex flex-1 flex-wrap items-center gap-1">
          <Link
            href="/staff/payments"
            className="rounded-lg bg-[var(--yif-gold)]/15 px-3 py-2.5 text-sm font-semibold text-[var(--yif-gold-light)]"
          >
            Bank transfers
          </Link>
          {role === ADMIN && (
            <>
              <Link href="/admin/settings/payments" className={link}>
                Payment settings
              </Link>
              <Link href="/admin/dashboard" className={link}>
                Admin panel
              </Link>
            </>
          )}
        </nav>
        <SignOutButton />
      </header>
      <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-8">{children}</main>
    </div>
  );
}
