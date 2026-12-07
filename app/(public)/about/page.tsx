import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { AnswerSummary } from "@/components/seo/AnswerSummary";
import { AtAGlance } from "@/components/about/AtAGlance";
import { ORG } from "@/lib/org-facts";
import { AboutHero } from "@/components/about/AboutHero";
import { MissionVisionSection } from "@/components/about/MissionVisionSection";
import { FoundingStory } from "@/components/about/FoundingStory";
import { LeadershipSection } from "@/components/about/LeadershipSection";
import { DiasporaSection } from "@/components/about/DiasporaSection";
import { IconsTimeline } from "@/components/icons/IconsTimeline";

export const metadata: Metadata = pageMetadata({
  title: "About Us",
  description:
    "How the Yoruba Indigenes' Foundation began in 2005, who leads it and how its worldwide network works. UN ECOSOC consultative status, Reg. IT 28744.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      <AboutHero />
      <AnswerSummary>
        {ORG.name} (YIF) is a non-governmental organisation with Special
        Consultative Status at the United Nations Economic and Social Council
        since {ORG.ecosoc.year}, registration number {ORG.registrationNumber}.
        Established in {ORG.established} as the brainchild of Yoruba indigenes at
        home and in the diaspora, it works for Yoruba unity, education, economic
        empowerment and culture from its head office in Lagos, Nigeria.
      </AnswerSummary>
      <AtAGlance />
      <MissionVisionSection />
      <FoundingStory />
      <IconsTimeline />
      <LeadershipSection />
      <DiasporaSection />
    </>
  );
}
