import Link from "next/link";
import { TrustBadge } from "@/components/layout/TrustBadge";
import { AnkaraBorder } from "@/components/shared/AnkaraBorder";
import {
  HeroIconsCaption,
  HeroIconsControls,
  HeroIconsRoot,
  HeroIconsStage,
} from "@/components/home/HeroIcons";
import { HERO_ICONS } from "@/lib/hero-icons";

export function HeroSection() {
  return (
    <HeroIconsRoot
      icons={HERO_ICONS}
      className="relative flex min-h-[calc(100svh-7rem)] flex-col justify-end overflow-hidden bg-[var(--yif-navy)] lg:justify-center"
    >
      {/* Slideshow of iconic Yoruba figures (full-bleed portrait) */}
      <HeroIconsStage />

      {/* Adinkra pattern overlay, kept to the text side so it never muddies a face */}
      <div
        aria-hidden
        className="absolute inset-0 pattern-adinkra opacity-10 [mask-image:linear-gradient(to_top,black,transparent_55%)] lg:opacity-20 lg:[mask-image:linear-gradient(90deg,black_20%,transparent_62%)]"
      />

      {/* Caption: stacked above the headline on phones, bottom right on desktop */}
      <HeroIconsCaption className="relative z-10 px-6 pb-5 sm:px-10 lg:absolute lg:bottom-44 lg:right-14 lg:w-[24rem] lg:p-0" />

      {/* Main content */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-6 pb-4 sm:px-10 lg:px-14 lg:py-20 lg:pt-32">
        <div className="max-w-3xl">
          {/* UN/ECOSOC badge */}
          <div
            className="mb-5 hidden animate-fade-up sm:block lg:mb-8"
            style={{ animationDelay: "0ms" }}
          >
            <TrustBadge variant="pill" />
          </div>

          {/* Reg. eyebrow */}
          <p
            className="mb-7 hidden w-fit animate-fade-up text-xs font-semibold uppercase tracking-[0.3em] text-[var(--yif-gold-light)] sm:block"
            style={{ animationDelay: "100ms" }}
          >
            Reg. IT 28744 &nbsp;·&nbsp; Established 2005
          </p>

          {/* Hero headline */}
          <h1
            className="mb-4 animate-fade-up font-display font-semibold leading-[0.92] text-white [text-shadow:0_2px_28px_rgba(17,27,51,0.65)] lg:mb-6"
            style={{
              fontSize: "clamp(2.35rem, 8vw, 5.75rem)",
              animationDelay: "180ms",
            }}
          >
            Uniting the{" "}
            <em className="not-italic text-[var(--yif-gold-light)]">Global</em>
            <br />
            Yoruba In{" "}
            <span className="relative inline-block">
              Diaspora
              <span
                aria-hidden
                className="absolute -bottom-1 left-0 h-px w-full bg-gradient-to-r from-[var(--yif-gold)]/60 to-transparent"
              />
            </span>
          </h1>

          {/* Yoruba tagline */}
          <p
            className="mb-5 animate-fade-up font-display text-base italic text-white/90 sm:text-xl"
            style={{ animationDelay: "260ms" }}
          >
            Fun Isokan, Idagbasoke ati Ilosiwaju Omo Yoruba Lapapo
          </p>

          {/* Mission blurb */}
          <p
            className="mb-12 hidden max-w-xl animate-fade-up text-base leading-relaxed text-white/75 sm:block sm:text-lg"
            style={{ animationDelay: "340ms" }}
          >
            A UN/ECOSOC Special Consultative Status NGO championing unity,
            economic empowerment, and cultural preservation for Yoruba people
            across every continent.
          </p>

          {/* CTA buttons */}
          <div
            className="flex animate-fade-up flex-wrap items-center gap-3 sm:gap-4"
            style={{ animationDelay: "420ms" }}
          >
            <Link
              href="/membership"
              className="inline-flex items-center rounded-full bg-[var(--yif-gold)] px-6 py-3 text-sm font-semibold uppercase tracking-widest text-[var(--yif-navy)] transition-colors duration-200 hover:bg-[var(--yif-gold-light)] sm:px-9 sm:py-4"
            >
              Become a Member
            </Link>
            <Link
              href="/donate"
              className="inline-flex items-center rounded-full border border-white/30 px-6 py-3 text-sm font-semibold uppercase tracking-widest text-white/90 transition-colors duration-200 hover:border-white/60 hover:text-white sm:px-9 sm:py-4"
            >
              Donate
            </Link>
            <Link
              href="/programs"
              className="group hidden items-center gap-2 px-4 py-4 text-sm font-semibold uppercase tracking-widest text-[var(--yif-gold-light)] transition-colors duration-200 hover:text-white sm:inline-flex"
            >
              Explore Programs
              <svg
                width="14"
                height="10"
                viewBox="0 0 14 10"
                fill="none"
                aria-hidden
                className="transition-transform duration-200 group-hover:translate-x-1"
              >
                <path
                  d="M1 5h12M8 1l4 4-4 4"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>
          </div>
        </div>
      </div>

      {/* Slide controls: under the buttons on phones, bottom right on desktop */}
      <HeroIconsControls className="relative z-20 px-6 pb-16 pt-3 sm:px-10 sm:pb-20 lg:absolute lg:bottom-24 lg:right-14 lg:justify-end lg:p-0" />

      {/* Scroll cue */}
      <div
        aria-hidden
        className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 animate-fade-up flex-col items-center gap-2 text-white/40 lg:flex"
        style={{ animationDelay: "600ms" }}
      >
        <span className="text-[10px] uppercase tracking-[0.3em]">Scroll</span>
        <div className="h-7 w-px bg-gradient-to-b from-white/40 to-transparent" />
      </div>

      {/* Ankara textile seam — decorative bottom border */}
      <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-10">
        <AnkaraBorder variant="bottom" heightClass="h-14 sm:h-18 md:h-22" />
      </div>
    </HeroIconsRoot>
  );
}
