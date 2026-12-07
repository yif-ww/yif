"use client";

/** Name of the window event that asks `IconProfileHost` to open a profile. */
export const OPEN_ICON_EVENT = "yif:open-icon";

/** The "Learn more" button on an icon card. The card itself renders on the server. */
export function OpenProfileButton({ iconId }: { iconId: string }) {
  return (
    <button
      type="button"
      onClick={() =>
        window.dispatchEvent(new CustomEvent(OPEN_ICON_EVENT, { detail: iconId }))
      }
      className="mt-4 inline-flex items-center gap-2 rounded-full bg-yif-gold px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-yif-navy transition-colors hover:bg-yif-gold-light focus:outline-none focus:ring-2 focus:ring-yif-gold-light focus:ring-offset-2 focus:ring-offset-yif-navy"
      aria-haspopup="dialog"
    >
      Learn more
      <svg width="12" height="9" viewBox="0 0 12 9" fill="none" aria-hidden>
        <path
          d="M1 4.5h10M7 1l3.5 3.5L7 8"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
