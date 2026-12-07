import type { ReactNode } from "react";

/**
 * Answer-first summary (docs/SEO AEO GEO Standard.md §5): one or two plain
 * sentences under the hero that say who, what, when, where and how much.
 * Server-rendered text that answer engines can lift as it stands.
 */
export function AnswerSummary({ children, label = "In short" }: { children: ReactNode; label?: string }) {
  return (
    <section aria-label={label} className="border-b border-[var(--yif-gold)]/25 bg-[var(--yif-cream)]">
      <div className="mx-auto max-w-4xl px-6 py-8 sm:px-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[var(--yif-gold)]">{label}</p>
        <p className="mt-2 text-base leading-relaxed text-[var(--yif-navy)] sm:text-lg">{children}</p>
      </div>
    </section>
  );
}
