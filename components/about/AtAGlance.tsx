import type { ReactNode } from "react";
import Link from "next/link";
import { ORG } from "@/lib/org-facts";

const LINK = "underline decoration-[var(--yif-gold)] underline-offset-4";

/** "YIF at a glance": the key facts as a definition list, all from `lib/org-facts.ts`. */
export function AtAGlance() {
  const a = ORG.address;
  const rows: Array<[string, ReactNode]> = [
    ["Full name", ORG.name],
    ["Also known as", ORG.alternateNames.join(", ")],
    ["Registration number", ORG.registrationNumber],
    ["Established", ORG.established],
    ["United Nations status", ORG.ecosoc.status],
    ["Head office", `${a.street}, ${a.locality}, ${a.region}, ${a.country}`],
    ["Motto", `“${ORG.motto.yoruba}” (${ORG.motto.english})`],
    [
      "Contact",
      <Link key="contact" href="/contact" className={LINK}>
        Contact page
      </Link>,
    ],
    [
      "Questions",
      <Link key="faq" href="/faq" className={LINK}>
        Read the FAQ
      </Link>,
    ],
  ];
  return (
    <section aria-labelledby="at-a-glance" className="bg-[var(--yif-cream)] py-16 sm:py-20">
      <div className="mx-auto max-w-4xl px-6 sm:px-10">
        <h2 id="at-a-glance" className="font-display text-3xl font-semibold text-[var(--yif-navy)] sm:text-4xl">
          YIF at a glance
        </h2>
        <dl className="mt-8 divide-y divide-[var(--yif-navy)]/10 rounded-2xl border border-[var(--yif-navy)]/10 bg-white">
          {rows.map(([term, value]) => (
            <div key={term} className="grid gap-1 px-5 py-4 sm:grid-cols-[14rem_1fr] sm:gap-6">
              <dt className="text-xs font-semibold uppercase tracking-widest text-[var(--yif-gold)]">{term}</dt>
              <dd className="text-sm text-[var(--yif-navy)]">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-xs text-[var(--yif-navy)]/60">
          Last updated <time dateTime={ORG.updated.iso}>{ORG.updated.label}</time>.
        </p>
      </div>
    </section>
  );
}
