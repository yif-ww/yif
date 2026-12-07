"use client";

import { preload } from "react-dom";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import {
  HERO_IMAGE_SIZES,
  heroSrcSet,
  type HeroIcon,
} from "@/lib/hero-icons";

/**
 * Homepage hero: a slideshow of iconic Yoruba figures (concept B,
 * full-bleed portrait).
 *
 * The slideshow state lives in `HeroIconsRoot`, which renders the hero
 * `<section>`. `HeroIconsStage` (portraits), `HeroIconsCaption` and
 * `HeroIconsControls` read it, so the hero can place each piece where the
 * design needs it on desktop and on phones. Every caption is in the server
 * HTML; only the active one is visible.
 */

const SLIDE_MS = 5800;
const FADE_MS = 1600;

type Ctx = {
  icons: readonly HeroIcon[];
  active: number;
  /** Indexes whose portrait is mounted: the active slide and the next one. */
  shown: ReadonlySet<number>;
  /** True once the page has hydrated (the zoom starts only then). */
  ready: boolean;
  reduced: boolean;
  /** Auto-advance is currently running. */
  running: boolean;
  /** The user has not pressed pause. */
  playing: boolean;
  go: (index: number) => void;
  next: () => void;
  prev: () => void;
  toggle: () => void;
};

const HeroIconsContext = createContext<Ctx | null>(null);

function useHeroIcons(): Ctx {
  const ctx = useContext(HeroIconsContext);
  if (!ctx) throw new Error("Hero icon parts must be inside <HeroIconsRoot>");
  return ctx;
}

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
function subscribeReduced(cb: () => void) {
  const mq = window.matchMedia(REDUCED_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
const getReduced = () => window.matchMedia(REDUCED_QUERY).matches;
const getReducedServer = () => false;

export function HeroIconsRoot({
  icons,
  className,
  children,
}: {
  icons: readonly HeroIcon[];
  className?: string;
  children: ReactNode;
}) {
  const count = icons.length;
  const [active, setActive] = useState(0);
  const [mounted, setMounted] = useState<ReadonlySet<number>>(() => new Set([0]));
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [hovering, setHovering] = useState(false);
  const [focused, setFocused] = useState(false);
  const reduced = useSyncExternalStore(
    subscribeReduced,
    getReduced,
    getReducedServer,
  );

  const running =
    ready && playing && !hovering && !focused && !reduced && count > 1;

  // Start the show only after the page has fully loaded, so later slides never
  // compete with the first portrait (the LCP element) for bandwidth.
  useEffect(() => {
    if (document.readyState === "complete") {
      const frame = window.requestAnimationFrame(() => setReady(true));
      return () => window.cancelAnimationFrame(frame);
    }
    const onLoad = () => setReady(true);
    window.addEventListener("load", onLoad, { once: true });
    return () => window.removeEventListener("load", onLoad);
  }, []);

  // Auto-advance
  useEffect(() => {
    if (!running) return;
    const id = window.setTimeout(
      () => setActive((i) => (i + 1) % count),
      SLIDE_MS,
    );
    return () => window.clearTimeout(id);
  }, [running, active, count]);

  // Mount slide n+1 only once slide n is showing (and the page is ready).
  useEffect(() => {
    if (!ready) return;
    const id = window.setTimeout(
      () => setMounted((m) => new Set(m).add((active + 1) % count)),
      600,
    );
    return () => window.clearTimeout(id);
  }, [active, ready, count]);

  const shown = useMemo(() => new Set(mounted).add(active), [mounted, active]);

  const go = useCallback(
    (index: number) => setActive(((index % count) + count) % count),
    [count],
  );
  const next = useCallback(() => setActive((i) => (i + 1) % count), [count]);
  const prev = useCallback(
    () => setActive((i) => (i - 1 + count) % count),
    [count],
  );
  const toggle = useCallback(() => setPlaying((p) => !p), []);

  const value = useMemo<Ctx>(
    () => ({
      icons,
      active,
      shown,
      ready,
      reduced,
      running,
      playing,
      go,
      next,
      prev,
      toggle,
    }),
    [icons, active, shown, ready, reduced, running, playing, go, next, prev, toggle],
  );

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;
    // Do not steal arrows from form fields or the page's own widgets.
    if (target.closest("input, textarea, select, [contenteditable]")) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      next();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      prev();
    }
  };

  return (
    <HeroIconsContext.Provider value={value}>
      <section
        aria-roledescription="carousel"
        aria-label="Iconic Yoruba figures"
        className={className}
        onKeyDown={onKeyDown}
        onPointerEnter={(e) => e.pointerType === "mouse" && setHovering(true)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setHovering(false)}
        onFocusCapture={(e: FocusEvent<HTMLElement>) =>
          setFocused((e.target as HTMLElement).matches(":focus-visible"))
        }
        onBlurCapture={() => setFocused(false)}
      >
        {children}
      </section>
    </HeroIconsContext.Provider>
  );
}

/** Portraits, crossfading, with the navy gradients that keep text legible. */
export function HeroIconsStage() {
  const { icons, active, shown, ready, reduced } = useHeroIcons();

  // Start fetching the first portrait (the LCP element) from the document head.
  preload(icons[0].image.src, {
    as: "image",
    imageSrcSet: heroSrcSet(icons[0], "avif"),
    imageSizes: HERO_IMAGE_SIZES,
    fetchPriority: "high",
    type: "image/avif",
  });

  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden">
      {/* Portrait area: the top two-thirds of the hero on phones (faces stay clear of the text), the right ~68% at full height on desktop */}
      <div className="absolute inset-x-0 top-0 h-[66%] lg:inset-y-0 lg:left-[36%] lg:h-auto">
        {icons.map((icon, i) => {
          const isActive = i === active;
          return (
            <div
              key={icon.id}
              className="absolute inset-0"
              data-active={isActive}
              style={{
                opacity: isActive ? 1 : 0,
                // Hidden slides are not painted at all, so a later slide's image
                // is never mistaken for the page's largest contentful paint.
                visibility: isActive ? "visible" : "hidden",
                transition: `opacity ${reduced ? 300 : FADE_MS}ms ease-in-out, visibility 0s linear ${isActive ? 0 : reduced ? 300 : FADE_MS}ms`,
              }}
            >
              {shown.has(i) && (
                <picture>
                  <source
                    type="image/avif"
                    srcSet={heroSrcSet(icon, "avif")}
                    sizes={HERO_IMAGE_SIZES}
                  />
                  <source
                    type="image/webp"
                    srcSet={heroSrcSet(icon, "webp")}
                    sizes={HERO_IMAGE_SIZES}
                  />
                  {/* Plain <img>: pre-generated static files, no runtime optimizer on the LCP path */}
                  <img
                    src={icon.image.src}
                    alt={icon.image.alt}
                    width={icon.image.width}
                    height={icon.image.height}
                    loading={i === 0 ? "eager" : "lazy"}
                    fetchPriority={i === 0 ? "high" : "auto"}
                    decoding="async"
                    className="hero-portrait absolute inset-0 h-full w-full object-cover"
                    style={
                      {
                        "--focal": icon.image.focal,
                        "--focal-m": icon.image.focalMobile,
                        "--shift-m": icon.image.shiftMobile ?? "0px",
                        transform:
                          ready && isActive && !reduced
                            ? "translateY(var(--shift-y)) scale(1.12)"
                            : "translateY(var(--shift-y)) scale(1.02)",
                        transition:
                          ready && isActive && !reduced
                            ? "transform 16s linear"
                            : `transform 0s linear ${FADE_MS}ms`,
                      } as CSSProperties
                    }
                  />
                </picture>
              )}
            </div>
          );
        })}
      </div>

      {/* Desktop: navy from the left (solid to 28%, clear by 66%) and up from the bottom */}
      <div className="absolute inset-0 hidden bg-[linear-gradient(90deg,var(--yif-navy)_36%,rgba(26,39,68,0.82)_54%,rgba(26,39,68,0)_76%)] lg:block" />
      <div className="absolute inset-0 hidden bg-[linear-gradient(to_top,var(--yif-navy)_0%,rgba(26,39,68,0)_42%)] lg:block" />
      {/* Phone: navy rises from the bottom to about 60% */}
      <div className="absolute inset-0 bg-[linear-gradient(to_top,var(--yif-navy)_0%,rgba(26,39,68,1)_38%,rgba(26,39,68,0.84)_48%,rgba(26,39,68,0.36)_60%,rgba(26,39,68,0)_74%)] lg:hidden" />
      {/* A hint of navy at the very top so the navbar stays readable */}
      <div className="absolute inset-x-0 top-0 h-32 bg-[linear-gradient(to_bottom,rgba(17,27,51,0.6),transparent)]" />
    </div>
  );
}

/** Tag, name, role and credit for the visible figure. Every caption is in the HTML. */
export function HeroIconsCaption({ className = "" }: { className?: string }) {
  const { icons, active, running } = useHeroIcons();

  return (
    <div
      className={`grid ${className}`}
      aria-live={running ? "off" : "polite"}
      aria-atomic="true"
    >
      {icons.map((icon, i) => {
        const isActive = i === active;
        const learnMoreHref = icon.iconId
          ? `#icon-${icon.iconId}`
          : icon.wikipediaUrl;
        return (
          <figure
            key={icon.id}
            aria-hidden={!isActive}
            inert={!isActive}
            className={`col-start-1 row-start-1 transition-opacity duration-700 ${
              isActive ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
          >
            <figcaption className="rounded-lg border-l-2 border-yif-gold bg-yif-navy-dark/90 py-3 pl-4 pr-3 lg:rounded-l-lg lg:rounded-r-none lg:border-l-0 lg:border-r-2 lg:bg-yif-navy-dark/85 lg:py-4 lg:pl-5 lg:pr-4 lg:text-right">
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.28em] text-yif-gold-light">
                {icon.tag}
              </p>
              <p className="mt-1 font-display text-xl leading-tight text-white sm:text-2xl">
                {icon.name}
              </p>
              <p className="mt-1 max-w-[26rem] text-sm leading-snug text-white/85 lg:ml-auto">
                {icon.role}
              </p>
              <a
                href={learnMoreHref}
                {...(icon.iconId
                  ? {}
                  : { target: "_blank", rel: "noopener noreferrer" })}
                className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-yif-gold-light underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-yif-gold-light"
              >
                Learn more
                <span className="sr-only"> about {icon.name}</span>
                <span aria-hidden>→</span>
              </a>
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}

/** Previous, next, pause/play and the slide dots. */
export function HeroIconsControls({ className = "" }: { className?: string }) {
  const { icons, active, go, next, prev, playing, toggle, reduced } =
    useHeroIcons();
  if (icons.length < 2) return null;

  const btn =
    "inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 text-white/85 transition-colors hover:border-yif-gold-light hover:text-yif-gold-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yif-gold-light";

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <button type="button" onClick={prev} className={btn} aria-label="Previous icon">
        <Arrow flip />
      </button>

      {icons.length > 8 ? (
        // Too many for dots: a counter, with the arrows to move through them.
        <p
          aria-label={`Icon ${active + 1} of ${icons.length}`}
          className="min-w-[4.5rem] text-center text-sm tabular-nums text-white/90"
        >
          <span className="font-semibold text-yif-gold-light">{active + 1}</span>
          <span aria-hidden> / {icons.length}</span>
        </p>
      ) : (
      <div role="group" aria-label="Choose an icon" className="flex items-center">
        {icons.map((icon, i) => (
          <button
            key={icon.id}
            type="button"
            onClick={() => go(i)}
            aria-label={`Show ${icon.name}`}
            aria-current={i === active ? "true" : undefined}
            className="group inline-flex h-11 w-6 items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-yif-gold-light"
          >
            <span
              className={`block h-1.5 rounded-full transition-all duration-300 ${
                i === active
                  ? "w-6 bg-yif-gold-light"
                  : "w-1.5 bg-white/50 group-hover:bg-white/80"
              }`}
            />
          </button>
        ))}
      </div>
      )}

      <button type="button" onClick={next} className={btn} aria-label="Next icon">
        <Arrow />
      </button>

      {!reduced && (
        <button
          type="button"
          onClick={toggle}
          className={btn}
          aria-label={playing ? "Pause slideshow" : "Play slideshow"}
        >
          {playing ? (
            <svg width="12" height="14" viewBox="0 0 12 14" fill="currentColor" aria-hidden>
              <rect x="1" y="1" width="3.5" height="12" rx="1" />
              <rect x="7.5" y="1" width="3.5" height="12" rx="1" />
            </svg>
          ) : (
            <svg width="12" height="14" viewBox="0 0 12 14" fill="currentColor" aria-hidden>
              <path d="M2 1.2v11.6a.6.6 0 0 0 .9.5l9-5.8a.6.6 0 0 0 0-1L2.9.7A.6.6 0 0 0 2 1.2Z" />
            </svg>
          )}
        </button>
      )}
    </div>
  );
}

function Arrow({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden
      className={flip ? "rotate-180" : ""}
    >
      <path
        d="M2 7h10M8 3l4 4-4 4"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
