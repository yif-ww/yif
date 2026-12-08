"use client";

import { useState } from "react";

export function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      aria-label={`Copy ${label}`}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          // Copying is blocked: the value is on screen to type.
        }
      }}
      className="min-h-11 flex-none rounded-lg border border-[#d6c9b0] bg-[var(--yif-cream)] px-4 text-sm font-semibold text-[var(--yif-navy)]"
    >
      <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
    </button>
  );
}
