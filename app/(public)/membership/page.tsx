import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { AnswerSummary } from "@/components/seo/AnswerSummary";
import { formatCurrency } from "@/lib/currency";
import { nairaRange } from "@/lib/faq";
import Link from "next/link";
import { getActiveTiers } from "@/lib/membership";
import { TierCards } from "./TierCards";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: "Become a Member",
  description:
    "Join the Yoruba Indigenes' Foundation as a member. Compare membership tiers and become part of a global community committed to Yoruba unity and progress.",
  path: "/membership",
});

const STEPS = [
  {
    num: "01",
    title: "Create Your Account",
    desc: "It is free and takes a minute: your name, contact details and where you live.",
  },
  {
    num: "02",
    title: "Choose a Tier",
    desc: "Select the membership level that fits your goals and commitment.",
  },
  {
    num: "03",
    title: "Make Payment",
    desc: "Pay in naira from Nigeria, or by card in USD, GBP or EUR from elsewhere.",
  },
  {
    num: "04",
    title: "Get Activated",
    desc: "Once your payment is confirmed, you get your membership number and the member portal opens.",
  },
];

const BENEFITS = [
  {
    title: "Career Opportunities",
    items: ["Job placement support, at home and in the diaspora"],
  },
  {
    title: "United Nations Access",
    items: [
      "Take part in UN programmes anywhere in the world",
      "Support to attend UN and ECOSOC seminars and conferences",
      "Guidance towards UN programme and job opportunities",
    ],
  },
  { title: "Education", items: ["Educational and bursary support"] },
  {
    title: "Culture and Heritage",
    items: ["A living home to practise, celebrate and pass on Yoruba culture"],
  },
  { title: "Welfare", items: ["Health and food support"] },
  {
    title: "Networking",
    items: ["Meet Yoruba sons and daughters across the world"],
  },
];

export default async function MembershipPage() {
  const tiers = await getActiveTiers();
  const range = nairaRange(tiers);

  return (
    <>
      {/* Hero */}
      <section
        className="relative py-24 px-4 sm:px-6 lg:px-8 overflow-hidden"
        style={{
          background:
            "linear-gradient(160deg, var(--yif-navy) 0%, var(--yif-navy-dark) 60%, #0d1526 100%)",
        }}
      >
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `repeating-linear-gradient(45deg, var(--yif-gold) 0px, var(--yif-gold) 1px, transparent 1px, transparent 40px)`,
          }}
          aria-hidden
        />
        <div className="relative mx-auto max-w-4xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[var(--yif-gold)] mb-4">
            Join the Foundation
          </p>
          <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-tight">
            Become a
            <br />
            <span className="text-[var(--yif-gold)]">YIF Member</span>
          </h1>
          <p className="mt-6 text-lg text-white/60 max-w-2xl mx-auto leading-relaxed">
            Be part of a global community of Yoruba professionals, scholars, and
            advocates dedicated to preserving our heritage, uplifting our
            communities, and amplifying our collective voice.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <a
              href="#tiers"
              className="rounded-full bg-[var(--yif-gold)] text-[var(--yif-navy-dark)] px-8 py-3.5 font-semibold text-sm hover:bg-[var(--yif-gold-light)] transition-colors"
            >
              View Membership Tiers
            </a>
            <Link
              href="/login"
              className="rounded-full border border-white/20 text-white px-8 py-3.5 font-semibold text-sm hover:bg-white/10 transition-colors"
            >
              Sign In
            </Link>
          </div>
          <div className="mt-12 grid grid-cols-3 gap-4 max-w-sm mx-auto">
            {[
              { n: "1,200+", l: "Members" },
              { n: "32", l: "Countries" },
              { n: "UN/ECOSOC", l: "Consultative Status" },
            ].map((s) => (
              <div key={s.l} className="text-center">
                <p className="font-display text-xl font-bold text-[var(--yif-gold)]">
                  {s.n}
                </p>
                <p className="text-xs text-white/40 mt-0.5">{s.l}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <AnswerSummary>
        {tiers.length > 0
          ? `Membership of YIF is renewed every year and has ${tiers.length} ${tiers.length === 1 ? "tier" : "tiers"}${range ? `, from ${formatCurrency(range.low, "NGN")} to ${formatCurrency(range.high, "NGN")} a year in naira` : ""}.`
          : "Membership of YIF is renewed every year."}{" "}
        You can pay in naira, US dollars, pounds or euros, and you receive a
        membership number and member-portal access once your payment is confirmed.
      </AnswerSummary>

      {/* Benefits */}
      <section id="benefits" className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="mx-auto max-w-5xl">
          <div className="text-center mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[var(--yif-gold)] mb-2">
              Why Join
            </p>
            <h2 className="font-display text-4xl font-semibold text-[var(--yif-navy)]">
              Your Heritage Is Your Strength
            </h2>
            <p className="mt-3 text-[var(--muted)] max-w-xl mx-auto text-sm">
              Whether you live at home or abroad, membership connects you to
              opportunity, culture and support.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {BENEFITS.map((benefit) => (
              <div
                key={benefit.title}
                className="rounded-2xl border border-[var(--yif-cream-dark)] border-t-4 border-t-[var(--yif-gold)] bg-[var(--yif-cream)] p-6"
              >
                <h3 className="font-display text-lg font-semibold text-[var(--yif-navy)] mb-3">
                  {benefit.title}
                </h3>
                <ul className="space-y-2 text-sm text-[var(--muted)] leading-relaxed">
                  {benefit.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tiers */}
      <section id="tiers" className="py-20 px-4 sm:px-6 lg:px-8 bg-[var(--yif-cream)]">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[var(--yif-gold)] mb-2">
              Membership Tiers
            </p>
            <h2 className="font-display text-4xl font-semibold text-[var(--yif-navy)]">
              Choose Your Level
            </h2>
            <p className="mt-3 text-[var(--muted)] max-w-xl mx-auto text-sm">
              All memberships are renewed annually and include access to the YIF
              Member Portal. Toggle the currency to pay in your preferred denomination.
            </p>
          </div>
          <TierCards tiers={tiers} />
        </div>
      </section>

      {/* How to join */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[var(--yif-cream-dark)]">
        <div className="mx-auto max-w-4xl">
          <div className="text-center mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[var(--yif-gold)] mb-2">
              How It Works
            </p>
            <h2 className="font-display text-4xl font-semibold text-[var(--yif-navy)]">
              Join in 4 Steps
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step) => (
              <div key={step.num} className="text-center">
                <div className="w-14 h-14 rounded-full border-2 border-[var(--yif-gold)]/30 bg-[var(--yif-gold)]/8 flex items-center justify-center mx-auto mb-4">
                  <span className="font-display text-[var(--yif-gold)] font-bold text-lg">
                    {step.num}
                  </span>
                </div>
                <p className="font-display text-lg font-semibold text-[var(--yif-navy)] mb-2">
                  {step.title}
                </p>
                <p className="text-sm text-[var(--muted)] leading-relaxed">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section
        className="py-20 px-4 sm:px-6 lg:px-8"
        style={{
          background: "linear-gradient(135deg, var(--yif-navy) 0%, var(--yif-navy-dark) 100%)",
        }}
      >
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[var(--yif-gold)] mb-3">
            Ready to Join?
          </p>
          <h2 className="font-display text-4xl font-bold text-white mb-4">
            Àgbájọ owó la ń gberu dori
          </h2>
          <p className="text-white/50 text-sm mb-2 italic">
            &ldquo;We carry the load on our heads collectively.&rdquo;
          </p>
          <p className="text-white/50 text-sm mt-4 mb-8">
            Your membership directly funds scholarships, cultural programmes, and
            community advocacy. Join over 1,200 members worldwide.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <a
              href="#tiers"
              className="rounded-full bg-[var(--yif-gold)] text-[var(--yif-navy-dark)] px-8 py-3.5 font-bold text-sm hover:bg-[var(--yif-gold-light)] transition-colors"
            >
              Apply for Membership
            </a>
            <Link
              href="/contact"
              className="rounded-full border border-white/30 text-white px-8 py-3.5 font-semibold text-sm hover:bg-white/10 transition-colors"
            >
              Ask a Question
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
