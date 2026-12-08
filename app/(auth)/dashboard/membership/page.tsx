import type { Metadata } from "next";
import Link from "next/link";
import { latestTransfer } from "@/lib/bank-transfer";
import { formatCurrency } from "@/lib/currency";
import { getActiveTiers, type TierWithPrices } from "@/lib/membership";
import { currenciesFor, type CheckoutCurrency } from "@/lib/membership-checkout";
import { prisma } from "@/lib/prisma";
import { requireMemberAccess } from "@/lib/require-member-access";
import { CancelDowngradeButton, DowngradeButton } from "./_tier-change-forms";

export const metadata: Metadata = {
  title: "Membership | YIF Member Portal",
};

const FALLBACK_COLOR = "#c9913d";
const PAY_BUTTON =
  "block rounded-lg px-4 py-2.5 text-center text-sm font-semibold text-[var(--yif-navy-dark)] bg-[var(--yif-gold)] hover:bg-[var(--yif-gold-light)] transition-colors";

function priceLabel(tier: TierWithPrices | undefined, currency: CheckoutCurrency) {
  const amount = tier?.prices.find((p) => p.currency === currency)?.amount;
  return amount ? `${formatCurrency(amount, currency)}/year` : null;
}

export default async function MembershipPage() {
  const { session, member } = await requireMemberAccess();
  const [tiers, user, transfer] = await Promise.all([
    getActiveTiers(),
    prisma.user.findUniqueOrThrow({
      where: { id: session.user.id },
      select: { country: true },
    }),
    latestTransfer(session.user.id),
  ]);
  const currency = currenciesFor(user.country)[0];
  const current = member.tier;
  const currentColor = current.color || FALLBACK_COLOR;
  const currentPrice = priceLabel(
    tiers.find((t) => t.id === current.id),
    currency,
  );
  const expiryDate = member.expiresAt!.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="min-h-screen bg-[var(--yif-navy-dark)] px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--yif-gold)] mb-1">
          Member Portal
        </p>
        <h1 className="font-display text-3xl font-semibold text-white sm:text-4xl">
          Membership
        </h1>
        <p className="mt-1 text-white/50 text-sm">
          Manage your YIF membership, renew it, or change your plan.
        </p>
      </div>

      {transfer && (
        <div
          role="status"
          className="mb-8 flex flex-col gap-3 rounded-2xl border border-[var(--yif-gold)]/40 bg-[var(--yif-gold)]/10 p-5 sm:flex-row sm:items-center"
        >
          <p className="flex-1 text-sm text-white">
            {transfer.status === "FAILED"
              ? `Your bank transfer ${transfer.reference} was not confirmed.`
              : transfer.receiptSentAt
                ? `Your bank transfer ${transfer.reference} is waiting for approval.`
                : `Your bank transfer ${transfer.reference} is not finished yet.`}
          </p>
          <Link href={`/subscribe/transfer/${transfer.reference}`} className={PAY_BUTTON}>
            View transfer
          </Link>
        </div>
      )}

      {/* Current status card */}
      <div
        className="rounded-2xl border p-6 mb-8"
        style={{
          background: `color-mix(in srgb, ${currentColor} 8%, transparent)`,
          borderColor: `color-mix(in srgb, ${currentColor} 30%, transparent)`,
        }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex-1">
            <p className="text-xs text-white/50 uppercase tracking-wider mb-1">
              Current Membership
            </p>
            <div className="flex items-center gap-3 flex-wrap">
              <span className="font-display text-2xl font-bold" style={{ color: currentColor }}>
                {current.name} Member
              </span>
              <span className="rounded-full text-xs px-2 py-0.5 border font-medium bg-[var(--yif-green)]/20 text-emerald-300 border-[var(--yif-green)]/30">
                Active
              </span>
            </div>
            <p className="text-sm text-white/50 mt-1">
              Valid until <strong className="text-white/70">{expiryDate}</strong>
              {currentPrice && ` · ${currentPrice}`}
              {member.membershipNumber && ` · ${member.membershipNumber}`}
            </p>
          </div>
          {currentPrice && (
            <Link href={`/subscribe?change=${current.slug}`} className={`${PAY_BUTTON} shrink-0`}>
              Renew Membership
            </Link>
          )}
        </div>
        {current.description && (
          <p className="mt-5 pt-5 border-t border-white/10 text-sm text-white/70">
            {current.description}
          </p>
        )}
      </div>

      {/* Pending downgrade banner */}
      {member.pendingTier && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-5 py-4 mb-6 flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex-1">
            <p className="text-sm font-semibold text-amber-300">Tier change scheduled</p>
            <p className="text-xs text-white/50 mt-0.5">
              Your tier will change to{" "}
              <strong className="text-amber-300">{member.pendingTier.name}</strong> when your
              membership expires on <strong className="text-white/70">{expiryDate}</strong>. No
              refund is issued — your current benefits remain until then.
            </p>
          </div>
          <CancelDowngradeButton pendingTierName={member.pendingTier.name} />
        </div>
      )}

      {/* Tier comparison */}
      <section className="mb-8">
        <h2 className="font-display text-lg font-semibold text-white mb-4">
          All Membership Tiers
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {tiers.map((tier) => {
            const isCurrent = tier.id === current.id;
            const color = tier.color || FALLBACK_COLOR;
            const price = priceLabel(tier, currency);
            return (
              <div
                key={tier.id}
                className="flex flex-col rounded-xl border bg-white/[0.03] px-4 py-5"
                style={{
                  borderColor: isCurrent
                    ? `color-mix(in srgb, ${color} 55%, transparent)`
                    : "rgba(255,255,255,0.08)",
                }}
              >
                <p className="font-display text-base font-semibold mb-0.5" style={{ color }}>
                  {tier.name}
                  {isCurrent && <span className="ml-2 text-xs text-white/50">Current</span>}
                </p>
                <p className="font-display text-xl font-bold text-white">
                  {price ?? "Not available"}
                </p>
                {tier.description && (
                  <p className="mt-3 text-xs text-white/55">{tier.description}</p>
                )}
                <div className="mt-auto pt-4">
                  {tier.sortOrder < current.sortOrder ? (
                    <DowngradeButton
                      tierSlug={tier.slug}
                      tierName={tier.name}
                      currentTierName={current.name}
                      expiresAt={expiryDate}
                    />
                  ) : price ? (
                    <Link href={`/subscribe?change=${tier.slug}`} className={PAY_BUTTON}>
                      {isCurrent ? "Renew Early" : `Upgrade to ${tier.name}`}
                    </Link>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Learn more */}
      <div className="mt-8 text-center">
        <p className="text-white/40 text-sm mb-3">Learn about membership benefits</p>
        <Link
          href="/membership"
          className="inline-flex items-center gap-2 rounded-lg border border-[var(--yif-gold)]/40 px-6 py-2.5 text-sm font-semibold text-[var(--yif-gold)] hover:bg-[var(--yif-gold)]/10 transition-colors"
        >
          View Membership Details →
        </Link>
      </div>
    </div>
  );
}
