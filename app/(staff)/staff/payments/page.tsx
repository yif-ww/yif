import type { Metadata } from "next";
import Link from "next/link";
import type { Prisma } from "@/generated/prisma/client";
import { BANK_TRANSFER } from "@/lib/bank-transfer-rules";
import { formatCurrency } from "@/lib/currency";
import { prisma } from "@/lib/prisma";
import { requireApprover } from "@/lib/require-member-access";
import { ReviewActions } from "./_ReviewActions";

export const metadata: Metadata = { title: "Bank transfers | YIF" };

const TABS = {
  waiting: {
    label: "Waiting",
    empty: "No transfers are waiting.",
    status: "PENDING",
    // Receipts already sent come first, the longest waiting at the top.
    orderBy: [{ receiptSentAt: { sort: "asc", nulls: "last" } }, { createdAt: "desc" }],
  },
  approved: {
    label: "Approved",
    empty: "Nothing has been approved yet.",
    status: "SUCCESS",
    orderBy: [{ reviewedAt: "desc" }],
  },
  "not-confirmed": {
    label: "Not confirmed",
    empty: "Nothing here.",
    status: "FAILED",
    orderBy: [{ reviewedAt: "desc" }],
  },
} satisfies Record<
  string,
  {
    label: string;
    empty: string;
    status: "PENDING" | "SUCCESS" | "FAILED";
    orderBy: Prisma.TransactionOrderByWithRelationInput[];
  }
>;

type Tab = keyof typeof TABS;

const KINDS: Record<string, string> = {
  membership: "Joining",
  membership_renewal: "Renewal",
  membership_upgrade: "Upgrade",
};

const COLUMNS = "lg:grid-cols-[9.5rem_minmax(0,2fr)_minmax(0,1fr)_7rem_9rem_minmax(0,16rem)]";

function when(date: Date) {
  return date.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Lagos",
  });
}

export default async function BankTransfersPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  await requireApprover();
  const { tab: wanted } = await searchParams;
  const tab: Tab = wanted && wanted in TABS ? (wanted as Tab) : "waiting";
  const { status, orderBy, empty } = TABS[tab];

  const [rows, waiting] = await Promise.all([
    prisma.transaction.findMany({
      where: { provider: BANK_TRANSFER, status },
      orderBy,
      take: 200,
    }),
    prisma.transaction.count({ where: { provider: BANK_TRANSFER, status: "PENDING" } }),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-semibold">Bank transfers</h1>
          <p className="mt-1 text-sm text-white/75">
            Match each WhatsApp receipt to your bank statement by reference and amount, then approve.
          </p>
        </div>
        <nav aria-label="Filter" className="flex flex-wrap gap-2">
          {(Object.keys(TABS) as Tab[]).map((key) => (
            <Link
              key={key}
              href={`/staff/payments?tab=${key}`}
              aria-current={key === tab ? "page" : undefined}
              className={`flex min-h-11 items-center rounded-lg border px-4 text-sm font-semibold ${
                key === tab
                  ? "border-[var(--yif-gold-light)] bg-[var(--yif-gold-light)] text-[var(--yif-navy-dark)]"
                  : "border-white/35 text-white"
              }`}
            >
              {TABS[key].label}
              {key === "waiting" && waiting > 0 ? ` · ${waiting}` : ""}
            </Link>
          ))}
        </nav>
      </div>

      {rows.length === 0 ? (
        <p className="rounded-2xl border border-white/10 bg-[var(--yif-navy)] p-8 text-center text-white/60">
          {empty}
        </p>
      ) : (
        <div className="flex flex-col gap-3 lg:gap-0 lg:overflow-hidden lg:rounded-2xl lg:border lg:border-white/10 lg:bg-[var(--yif-navy)]">
          <div
            aria-hidden
            className={`hidden gap-4 border-b border-white/10 px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-white/60 lg:grid ${COLUMNS}`}
          >
            <span>Reference</span>
            <span>Member</span>
            <span>Plan</span>
            <span>Amount</span>
            <span>{tab === "waiting" ? "Receipt" : "Reviewed"}</span>
            <span className="text-right">{tab === "waiting" ? "Action" : "Note"}</span>
          </div>
          <ul>
            {rows.map((row) => {
              const meta = row.metadata as { tierName?: string; paymentType?: string } | null;
              const amount = formatCurrency(Number(row.amount), "NGN");
              return (
                <li
                  key={row.id}
                  className={`mb-3 grid grid-cols-2 items-center gap-x-4 gap-y-3 rounded-2xl border border-white/10 bg-[var(--yif-navy)] p-4 text-sm lg:mb-0 lg:rounded-none lg:border-0 lg:border-b ${COLUMNS}`}
                >
                  <span className="font-mono font-bold tracking-wide text-[var(--yif-gold-light)]">
                    {row.reference}
                  </span>
                  <span className="order-first col-span-2 min-w-0 lg:order-none lg:col-span-1">
                    <span className="block font-semibold">{row.customerName}</span>
                    <span className="block break-words text-white/60">
                      {row.customerEmail}
                      {row.customerPhone ? ` · ${row.customerPhone}` : ""}
                    </span>
                  </span>
                  <span>
                    <span className="block">{meta?.tierName}</span>
                    <span className="block text-white/60">{KINDS[meta?.paymentType ?? ""]}</span>
                  </span>
                  <span className="text-base font-bold">{amount}</span>
                  <span>
                    {tab !== "waiting" ? (
                      row.reviewedAt && when(row.reviewedAt)
                    ) : row.receiptSentAt ? (
                      <span className="rounded-full bg-[var(--yif-gold-pale)] px-2.5 py-1 text-xs font-semibold text-[#5c4416]">
                        Sent {when(row.receiptSentAt)}
                      </span>
                    ) : (
                      <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold text-white/80">
                        Not yet
                      </span>
                    )}
                  </span>
                  <span className="col-span-2 lg:col-span-1 lg:text-right">
                    {tab === "waiting" ? (
                      <ReviewActions id={row.id} reference={row.reference} amount={amount} />
                    ) : (
                      <span className="text-white/60">{row.reviewNote}</span>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
