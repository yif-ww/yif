import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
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
