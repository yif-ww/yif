import type { Metadata } from "next";
import { NOINDEX } from "@/lib/seo";

// Payment status pages are personal and never indexed.
export const metadata: Metadata = NOINDEX;

export default function PaymentLayout({ children }: { children: React.ReactNode }) {
  return children;
}
