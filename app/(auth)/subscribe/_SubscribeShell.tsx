// The split screen of the approved design (option B): the banner on the left (or
// on top on a phone), whatever the member has to do next on the right.

import Link from "next/link";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { ORG } from "@/lib/org-facts";

const OPENS = [
  "Your digital membership card and number",
  "The member directory",
  "Scholarship applications",
  "Your tickets and member events",
];

export function SubscribeShell({
  eyebrow,
  title,
  intro,
  backToPortal = false,
  children,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  /** Paid members renewing or upgrading can still leave. */
  backToPortal?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <aside className="flex flex-col gap-7 border-b-4 border-[var(--yif-gold)] bg-[var(--yif-navy)] px-5 pt-4 pb-7 text-white lg:w-2/5 lg:border-r-4 lg:border-b-0 lg:p-14 xl:p-16">
        <div className="flex items-center justify-between gap-3">
          <Link href="/" className="font-display text-3xl font-bold text-[var(--yif-gold-light)]">
            YIF
          </Link>
          <SignOutButton />
        </div>

        <div className="flex flex-col gap-4 lg:mt-6">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--yif-gold-light)]">
            {eyebrow}
          </p>
          <h1 className="font-display text-4xl leading-none font-semibold sm:text-5xl xl:text-6xl">
            {title}
          </h1>
          <p className="text-base leading-relaxed text-white/85 lg:text-lg">{intro}</p>
          {backToPortal && (
            <Link href="/dashboard" className="self-start py-2 text-sm text-white underline">
              ← Back to the member portal
            </Link>
          )}
        </div>

        <div className="hidden flex-col gap-3 rounded-2xl border border-white/20 p-6 lg:flex">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/70">
            Membership opens
          </p>
          <ul className="flex flex-col gap-3">
            {OPENS.map((item) => (
              <li key={item} className="flex items-baseline gap-3">
                <span aria-hidden className="text-[var(--yif-gold-light)]">
                  ◆
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="mt-auto hidden text-xs text-white/70 lg:block">
          Registration No. {ORG.registrationNumber} · UN/ECOSOC Special Consultative Status (
          {ORG.ecosoc.year})
        </p>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col gap-8 bg-[var(--yif-cream)] px-4 py-6 text-[var(--yif-charcoal)] lg:p-14 xl:p-16">
        {children}
        <p className="mt-auto text-center text-xs text-[#5c5c5c] lg:hidden">
          Reg. No. {ORG.registrationNumber} · UN/ECOSOC ({ORG.ecosoc.year})
        </p>
      </main>
    </div>
  );
}

/** A plain card for the states with nothing to pay. */
export function SubscribeNotice({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex max-w-xl flex-col gap-4 rounded-2xl border border-[#e2d7c2] bg-white p-6">
      <h2 className="font-display text-3xl font-semibold text-[var(--yif-navy)]">{title}</h2>
      {children}
      <p className="text-sm">
        <Link href="/contact" className="font-semibold text-[var(--yif-navy)] underline">
          Contact us
        </Link>{" "}
        or call {ORG.phones[0]}.
      </p>
    </section>
  );
}
