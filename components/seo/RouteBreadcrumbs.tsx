"use client";

import { usePathname } from "next/navigation";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { BREADCRUMBS } from "@/lib/breadcrumbs";

/** Breadcrumbs for the fixed public routes, chosen by URL. Renders nothing for any other route. */
export function RouteBreadcrumbs() {
  const entry = BREADCRUMBS[usePathname().replace(/\/$/, "") || "/"];
  if (!entry) return null;
  return <Breadcrumbs trail={entry.trail} visible={entry.visible} />;
}
