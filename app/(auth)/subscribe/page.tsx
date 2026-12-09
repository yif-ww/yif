import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { latestTransfer } from "@/lib/bank-transfer";
import { paymentMethodsFor } from "@/lib/bank-transfer-rules";
import { getActiveTiers } from "@/lib/membership";
import { currenciesFor, type CheckoutCurrency } from "@/lib/membership-checkout";
import { getPaymentSettings } from "@/lib/payment-settings";
import { prisma } from "@/lib/prisma";
import { getViewer } from "@/lib/require-member-access";
import { SubscribeForm } from "./_SubscribeForm";
import { SubscribeNotice, SubscribeShell } from "./_SubscribeShell";

export const metadata: Metadata = {
  title: "Subscribe to become a member | YIF",
};

export default async function SubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ tier?: string; change?: string; currency?: string }>;
}) {
  const params = await searchParams;
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  if (viewer.access === "admin") redirect("/admin/dashboard");

  // Paid members come here only to renew or upgrade.
  const changing = viewer.access === "member";
  if (changing && !params.change) redirect("/dashboard");

  const user = await prisma.user.findUniqueOrThrow({
    where: { id: viewer.session.user.id },
    select: { name: true, country: true },
  });
  const firstName = user.name.split(" ")[0] || "there";

  if (viewer.access === "suspended") {
    return (
      <SubscribeShell
        eyebrow={`Welcome, ${firstName}`}
        title="Your membership is suspended"
        intro="The member portal is closed on this account for now."
      >
        <SubscribeNotice title="Please talk to us">
          <p>We can tell you why it was suspended and what happens next.</p>
        </SubscribeNotice>
      </SubscribeShell>
    );
  }

  const currencies = currenciesFor(user.country);
  const currentOrder = viewer.member?.tier.sortOrder ?? 0;
  const plans = (await getActiveTiers()).filter(
    (t) =>
      (!changing || t.sortOrder >= currentOrder) &&
      t.prices.some((p) => (currencies as string[]).includes(p.currency) && p.amount > 0),
  );

  const header = changing
    ? {
        eyebrow: `Welcome back, ${firstName}`,
        title: "Renew or upgrade your membership",
        intro: "Choose your plan and pay for one year.",
        backToPortal: true,
      }
    : {
        eyebrow: `Welcome, ${firstName} · one step left`,
        title: "Subscribe to become a member",
        intro: viewer.member?.expiresAt
          ? "Your membership has ended. The member portal opens again as soon as your yearly membership is paid."
          : "Your account is created. The member portal opens as soon as your yearly membership is paid.",
      };

  // One transfer at a time: finish it, or cancel it, before choosing again.
  const transfer = await latestTransfer(viewer.session.user.id);
  if (transfer?.status === "PENDING") {
    const sent = Boolean(transfer.receiptSentAt);
    return (
      <SubscribeShell {...header}>
        <SubscribeNotice
          title={sent ? "We're checking your payment" : "Finish your bank transfer"}
        >
          <p>
            {sent
              ? "We'll email you as soon as your membership is switched on."
              : "Your payment details are waiting for you."}{" "}
            Reference <strong>{transfer.reference}</strong>.
          </p>
          <Link
            href={`/subscribe/transfer/${transfer.reference}`}
            className="rounded-xl bg-[var(--yif-navy)] px-4 py-3 text-center font-semibold text-white"
          >
            {sent ? "See its progress" : "Open payment details"} →
          </Link>
        </SubscribeNotice>
      </SubscribeShell>
    );
  }

  if (plans.length === 0) {
    return (
      <SubscribeShell {...header}>
        <SubscribeNotice title="Membership plans are being set up">
          <p>There is nothing to pay yet. Please check back soon.</p>
        </SubscribeNotice>
      </SubscribeShell>
    );
  }

  const methods = paymentMethodsFor(user.country, await getPaymentSettings());
  if (methods.length === 0) {
    return (
      <SubscribeShell {...header}>
        <SubscribeNotice title="Payment details are being set up">
          <p>You can&apos;t pay online just yet. Please check back soon.</p>
        </SubscribeNotice>
      </SubscribeShell>
    );
  }

  const wanted = params.change ?? params.tier ?? viewer.member?.tier.slug;
  const initialSlug = plans.find((p) => p.slug === wanted)?.slug ?? plans[0].slug;
  const initialCurrency = currencies.includes(params.currency as CheckoutCurrency)
    ? (params.currency as CheckoutCurrency)
    : currencies[0];

  return (
    <SubscribeShell {...header}>
      {transfer && (
        <p className="max-w-2xl rounded-xl border-[1.5px] border-[#e9c3b8] bg-white px-5 py-4 text-sm">
          <strong className="text-[#8a3b28]">Your last transfer was not confirmed.</strong>{" "}
          {transfer.reviewNote}{" "}
          <Link href={`/subscribe/transfer/${transfer.reference}`} className="underline">
            Details
          </Link>
        </p>
      )}
      <SubscribeForm
        plans={plans.map(({ slug, name, description, badge, prices }) => ({
          slug,
          name,
          description,
          badge,
          prices,
        }))}
        currencies={currencies}
        initialSlug={initialSlug}
        initialCurrency={initialCurrency}
        country={user.country}
        methods={methods}
      />
    </SubscribeShell>
  );
}
