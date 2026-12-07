import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { AnswerSummary } from "@/components/seo/AnswerSummary";
import { ProgramsHero } from "@/components/programs/ProgramsHero";
import { KaroOjireSection } from "@/components/programs/KaroOjireSection";
import { ScholarshipSection } from "@/components/programs/ScholarshipSection";
import {
  AwardsSection,
  YouthSection,
} from "@/components/programs/AwardsYouthSections";
import { ProgramIcons } from "@/components/icons/ProgramIcons";

export const metadata: Metadata = pageMetadata({
  title: "Programs and Initiatives",
  description:
    "YIF's four core programs: Karo-Ojire economic empowerment, scholarships, annual events and awards (Order of Odua), and youth development.",
  path: "/programs",
});

export default function ProgramsPage() {
  return (
    <>
      <ProgramsHero />
      <AnswerSummary>
        YIF runs four core programs: Karo-Ojire economic empowerment, a
        scholarship for Yoruba students (2024–2025 batch), annual events and
        awards including the Order of Odua, and youth development.
      </AnswerSummary>
      <KaroOjireSection />
      <ProgramIcons program="economic" />
      <ScholarshipSection />
      <ProgramIcons program="education" />
      <AwardsSection />
      <ProgramIcons program="recognition" />
      <YouthSection />
      <ProgramIcons program="youth" />
    </>
  );
}
