import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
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
  ...pageMetadata({
    title: "Yoruba Indigenes' Foundation | Uniting the Global Yoruba",
    description:
      "YIF is a UN ECOSOC consultative status NGO working for the unity, education and economic empowerment of Yoruba people at home and abroad. Reg. IT 28744.",
    path: "/",
  }),
  title: { absolute: "Yoruba Indigenes' Foundation | Uniting the Global Yoruba" },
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
