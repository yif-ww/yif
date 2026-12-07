import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildFaq, FAQ_GROUPS } from "@/lib/faq";
import { getActiveTiers } from "@/lib/membership";
import { ORG } from "@/lib/org-facts";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Frequently Asked Questions",
  description:
    "Answers about the Yoruba Indigenes' Foundation: what YIF is, its UN ECOSOC status, who founded it, membership, donations, the scholarship and how to contact us.",
  path: "/faq",
});

// Tier prices come from the database, so refresh hourly.
export const revalidate = 3600;

export default async function FaqPage() {
  const tiers = await getActiveTiers().catch(() => []);
  const items = buildFaq(tiers);

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({
      "@type": "Question",
      name: i.question,
      acceptedAnswer: { "@type": "Answer", text: [i.answer, ...(i.detail ?? [])].join(" ") },
    })),
  };

  return (
    <>
      <JsonLd data={faqSchema} />
      <section className="bg-[var(--yif-navy)] px-4 py-20 text-center">
        <div className="mx-auto max-w-3xl">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--yif-gold)]">Help</p>
          <h1 className="font-display text-4xl font-semibold text-white sm:text-5xl">Frequently Asked Questions</h1>
          <p className="mt-4 text-lg text-white/70">
            Straight answers about {ORG.name}: who we are, how to join, how to give and how to reach us.
          </p>
        </div>
      </section>

      <div className="bg-[var(--yif-cream)]">
        <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
          <nav aria-label="Questions" className="mb-12 rounded-2xl border border-[var(--yif-navy)]/10 bg-white p-6">
            <h2 className="font-display text-xl font-semibold text-[var(--yif-navy)]">On this page</h2>
            <ul className="mt-3 space-y-1.5 text-sm">
              {items.map((i) => (
                <li key={i.id}>
                  <a href={`#${i.id}`} className="text-[var(--yif-navy)]/80 underline-offset-4 hover:underline">
                    {i.question}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {FAQ_GROUPS.map((group) => (
            <section key={group} aria-labelledby={`g-${group.replace(/\s+/g, "-")}`} className="mb-14">
              <h2
                id={`g-${group.replace(/\s+/g, "-")}`}
                className="font-display text-3xl font-semibold text-[var(--yif-navy)]"
              >
                {group}
              </h2>
              <div className="mt-6 space-y-8">
                {items
                  .filter((i) => i.group === group)
                  .map((i) => (
                    <article key={i.id} id={i.id} className="scroll-mt-24">
                      <h3 className="font-display text-2xl font-semibold text-[var(--yif-navy)]">{i.question}</h3>
                      <p className="mt-3 text-base leading-relaxed text-[var(--yif-navy)]">{i.answer}</p>
                      {i.detail && i.detail.length > 0 && (
                        <div className="mt-3 space-y-2 text-sm leading-relaxed text-[var(--yif-navy)]/75">
                          {i.id === "how-to-become-a-member" ? (
                            <ul className="list-disc space-y-1 pl-5">
                              {i.detail.map((d) => (
                                <li key={d}>{d}</li>
                              ))}
                            </ul>
                          ) : (
                            i.detail.map((d) => <p key={d}>{d}</p>)
                          )}
                        </div>
                      )}
                      {i.links && (
                        <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm font-medium">
                          {i.links.map((l) => (
                            <Link key={l.href} href={l.href} className="text-[var(--yif-navy)] underline decoration-[var(--yif-gold)] underline-offset-4">
                              {l.label}
                            </Link>
                          ))}
                        </p>
                      )}
                    </article>
                  ))}
              </div>
            </section>
          ))}

          <p className="text-xs text-[var(--yif-navy)]/60">
            Last updated <time dateTime={ORG.updated.iso}>{ORG.updated.label}</time>. Can’t find your question?{" "}
            <Link href="/contact" className="underline">
              Contact us
            </Link>
            .
          </p>
        </div>
      </div>
    </>
  );
}
