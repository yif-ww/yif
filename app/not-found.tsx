import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ORG } from "@/lib/org-facts";

export const metadata: Metadata = {
  title: "Page not found",
  description: "The page you were looking for is not on the Yoruba Indigenes' Foundation website.",
};

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/events", label: "Events" },
  { href: "/membership", label: "Membership" },
  { href: "/contact", label: "Contact" },
];

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen flex-1 items-center justify-center overflow-hidden bg-[var(--yif-navy)] px-6 py-24 text-white">
      <div className="relative mx-auto max-w-xl text-center">
        <Image
          src="/android-chrome-192x192.png"
          alt={`${ORG.name} logo`}
          width={72}
          height={72}
          className="mx-auto mb-8 rounded-full"
        />
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[var(--yif-gold)]">
          Error 404
        </p>
        <h1 className="mt-3 font-display text-5xl font-semibold sm:text-6xl">
          This page is not here
        </h1>
        <p className="mt-5 text-white/75">
          The link may be old or mistyped. These pages will get you back on the
          road.
        </p>
        <nav aria-label="Helpful links" className="mt-8 flex flex-wrap justify-center gap-3">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-full border border-[var(--yif-gold)]/60 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[var(--yif-gold)] hover:text-[var(--yif-navy)]"
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <p className="mt-10 text-xs text-white/50">
          {ORG.name} · Reg. {ORG.registrationNumber}
        </p>
      </div>
    </main>
  );
}
