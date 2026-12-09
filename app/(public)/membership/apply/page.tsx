import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { HOME_FOR } from "@/lib/membership-access";
import { getViewer } from "@/lib/require-member-access";
import { pageMetadata } from "@/lib/seo";
import { RegisterForm } from "./_form";

export const metadata: Metadata = pageMetadata({
  title: "Apply for Membership",
  description:
    "Apply to join the Yoruba Indigenes' Foundation. Create your free account, then choose a yearly membership plan and become part of the global Yoruba community.",
  path: "/membership/apply",
});

export default async function MembershipApplyPage({
  searchParams,
}: {
  searchParams: Promise<{ tier?: string; currency?: string }>;
}) {
  const { tier, currency } = await searchParams;
  const viewer = await getViewer();
  if (viewer) {
    if (viewer.access === "member") redirect("/dashboard");
    if (viewer.access === "admin") redirect(HOME_FOR.admin);
    redirect(tier ? `/subscribe?tier=${encodeURIComponent(tier)}` : "/subscribe");
  }

  return <RegisterForm tier={tier} currency={currency} />;
}
