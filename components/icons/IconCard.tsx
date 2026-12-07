import Image from "next/image";
import type { CSSProperties } from "react";
import { OpenProfileButton } from "@/components/icons/OpenProfileButton";
import {
  CATEGORY_STYLES,
  IMPACT_STYLES,
  type YorubaIcon,
} from "@/lib/yoruba-icons";

interface IconCardProps {
  icon: YorubaIcon;
  /** Visual size of the card. */
  size?: "sm" | "md" | "lg";
  /** Stagger animation delay (ms). */
  delayMs?: number;
}

const SIZE_CLASSES = {
  sm: "h-64",
  md: "h-80",
  lg: "h-96",
} as const;

/**
 * Multi-layer Yoruba Icon card:
 *  - Resting:  portrait + name + category badge
 *  - Hover/focus: quick-bio overlay with title and lifespan
 *  - Click "Learn More": full modal profile with achievements,
 *    legacy, YIF relevance, related icons
 */
export function IconCard({ icon, size = "md", delayMs = 0 }: IconCardProps) {
  const cat = CATEGORY_STYLES[icon.category];
  const impact = IMPACT_STYLES[icon.impact];

  return (
    <article
        id={`icon-${icon.id}`}
        className={`group relative ${SIZE_CLASSES[size]} animate-fade-up overflow-hidden rounded-2xl bg-yif-navy ring-1 ring-yif-navy/10 shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-2xl focus-within:-translate-y-1 [animation-delay:var(--icon-card-delay)]`}
        style={{ "--icon-card-delay": `${delayMs}ms` } as CSSProperties}
      >
        {/* Portrait */}
        <Image
          src={icon.imageUrl}
          alt={icon.imageAlt}
          fill
          sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 30vw"
          className="object-cover object-top opacity-90 transition-all duration-700 group-hover:scale-105 group-hover:opacity-100"
        />

        {/* Soft cultural pattern wash */}
        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-yif-navy via-yif-navy/40 to-transparent" />
        <div className="pointer-events-none absolute inset-0 mix-blend-overlay opacity-30 pattern-adinkra" />

        {/* Top badges */}
        <div className="absolute left-4 right-4 top-4 flex items-start justify-between gap-2">
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] ring-1 ${cat.bg} ${cat.text} ${cat.ring} backdrop-blur-md`}
          >
            {cat.label}
          </span>
          <ImpactDots count={impact.dots} label={impact.label} />
        </div>

        {/* Bottom info */}
        <div className="absolute inset-x-0 bottom-0 p-5 text-yif-cream">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-yif-gold-light">
            {icon.era} · {icon.lifespan}
          </p>
          <h3 className="mt-1 font-display text-2xl leading-tight">
            {icon.name}
          </h3>
          {icon.yorubaTitle && (
            <p className="mt-0.5 text-xs italic text-yif-cream/75">
              {icon.yorubaTitle}
            </p>
          )}

          {/* Hover quick-bio overlay */}
          <div className="grid grid-rows-[0fr] opacity-0 transition-all duration-500 group-hover:grid-rows-[1fr] group-hover:opacity-100 group-focus-within:grid-rows-[1fr] group-focus-within:opacity-100">
            <div className="overflow-hidden">
              <p className="mt-3 text-sm leading-relaxed text-yif-cream/90">
                {icon.shortBio}
              </p>
              <OpenProfileButton iconId={icon.id} />
            </div>
          </div>
        </div>
    </article>
  );
}

function ImpactDots({ count, label }: { count: number; label: string }) {
  return (
    <div
      role="img"
      className="flex items-center gap-1 rounded-full bg-black/30 px-2 py-1 backdrop-blur-md"
      aria-label={label}
      title={label}
    >
      {Array.from({ length: 3 }).map((_, i) => (
        <span
          key={i}
          className={`h-1.5 w-1.5 rounded-full ${
            i < count ? "bg-yif-gold-light" : "bg-yif-cream/30"
          }`}
        />
      ))}
    </div>
  );
}

