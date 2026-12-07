import type { Metadata } from "next";
import { HeroSection } from "@/components/home/HeroSection";
import { HeroCredits } from "@/components/home/HeroCredits";
import { HeritageSites } from "@/components/home/HeritageSites";
import { StatsSection } from "@/components/home/StatsSection";
import { MissionSection } from "@/components/home/MissionSection";
import { ProgramsSection } from "@/components/home/ProgramsSection";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { CtaBanner } from "@/components/home/CtaBanner";
import { NewsletterSection } from "@/components/home/NewsletterSection";
import { IconsWall } from "@/components/icons/IconsWall";

export const metadata: Metadata = {
  title: "Yoruba Indigenes' Foundation — Uniting the global Yoruba in diaspora",
  description:
    "YIF is a UN/ECOSOC Special Consultative Status NGO dedicated to the unity, economic empowerment, and cultural preservation of Yoruba people worldwide. Reg. IT 28744.",
  openGraph: {
    title: "Yoruba Indigenes' Foundation",
    description:
      "Uniting the global Yoruba in diaspora through culture, education, and economic empowerment.",
    type: "website",
    images: [{ url: "/logo.jpg", width: 1200, height: 630, alt: "Yoruba Indigenes' Foundation" }],
  },
  twitter: { card: "summary_large_image", images: ["/logo.jpg"] },
};

const BELOW_FOLD =
  "[content-visibility:auto] [contain-intrinsic-size:auto_700px]";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <HeroCredits />
      <StatsSection />
      <MissionSection />
      {/* Below the fold: the browser skips layout and paint until each band nears the screen */}
      <div className={BELOW_FOLD}>
        <ProgramsSection />
      </div>
      <div className={BELOW_FOLD}>
        <HeritageSites />
      </div>
      <div className={BELOW_FOLD}>
        <IconsWall />
      </div>
      <div className={BELOW_FOLD}>
        <TestimonialsSection />
      </div>
      <div className={BELOW_FOLD}>
        <CtaBanner />
      </div>
      <div className={BELOW_FOLD}>
        <NewsletterSection />
      </div>
    </>
  );
}
