import type { Metadata } from "next";
import { NOINDEX } from "@/lib/seo";

// Invitation pages are personal and never indexed.
export const metadata: Metadata = NOINDEX;

export default function JoinLayout({ children }: { children: React.ReactNode }) {
  return children;
}
