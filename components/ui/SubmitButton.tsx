"use client";

import { useFormStatus } from "react-dom";

/** A submit button that disables itself while its form's action runs. */
export function SubmitButton({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={`${className ?? ""} disabled:opacity-60`}>
      {pending ? "One moment…" : children}
    </button>
  );
}
