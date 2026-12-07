"use client";

/** Left and right buttons that scroll the element with id `targetId`. */
export function CarouselButtons({ targetId }: { targetId: string }) {
  const scrollBy = (dir: 1 | -1) => {
    const el = document.getElementById(targetId);
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-icon-slide]");
    const step = card ? card.offsetWidth + 24 : el.clientWidth * 0.8;
    el.scrollBy({ left: step * dir, behavior: "smooth" });
  };

  return (
    <>
      <CarouselButton dir="left" onClick={() => scrollBy(-1)} />
      <CarouselButton dir="right" onClick={() => scrollBy(1)} />
    </>
  );
}

function CarouselButton({
  dir,
  onClick,
}: {
  dir: "left" | "right";
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={dir === "left" ? "Scroll left" : "Scroll right"}
      className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-yif-gold/40 text-yif-gold-light transition-colors hover:border-yif-gold-light hover:bg-yif-gold/15"
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 14 14"
        fill="none"
        aria-hidden
        className={dir === "left" ? "rotate-180" : ""}
      >
        <path
          d="M2 7h10M8 3l4 4-4 4"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
