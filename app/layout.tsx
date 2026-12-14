import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import "./globals.css";
import { SiteAnalytics } from "@/components/analytics/SiteAnalytics";
import { JsonLd } from "@/components/seo/JsonLd";
import { ORG, SITE_URL } from "@/lib/org-facts";
import { siteGraph } from "@/lib/schema";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    template: "%s | Yoruba Indigenes' Foundation",
    default:
      "Yoruba Indigenes' Foundation — Uniting the global Yoruba in diaspora",
  },
  description:
    "The Yoruba Indigenes' Foundation (YIF) is a UN ECOSOC consultative status NGO uniting Yoruba people worldwide through culture, education, economic empowerment and community. Reg. IT 28744.",
  // One canonical host. Previews and local builds must not rewrite canonical URLs.
  metadataBase: new URL(SITE_URL),
  applicationName: ORG.name,
  // The share image comes from app/opengraph-image.tsx (file convention).
  openGraph: {
    siteName: ORG.name,
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
  },
  // Search Console and Bing Webmaster tokens: set in Vercel, never committed.
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
    other: process.env.BING_SITE_VERIFICATION
      ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION }
      : undefined,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${dmSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[var(--background)] text-[var(--foreground)]">
        <JsonLd data={siteGraph()} />
        {children}
        <SiteAnalytics />
      </body>
    </html>
  );
}
