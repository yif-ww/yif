import type { Metadata } from "next";
import { requireMemberAccess } from "@/lib/require-member-access";
import { ScholarshipForm } from "./_ScholarshipForm";

export const metadata: Metadata = {
  title: "Scholarship | YIF Member Portal",
};

export default async function ScholarshipPage() {
  await requireMemberAccess();
  return <ScholarshipForm />;
}
