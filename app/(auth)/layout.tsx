import type { Metadata } from "next";
import { NOINDEX } from "@/lib/seo";

// Sign-in, password reset and the member portal are never indexed.
export const metadata: Metadata = NOINDEX;

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--yif-navy)] text-white">
      {children}
    </div>
  );
}
