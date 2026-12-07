import type { Crumb } from "@/lib/schema";

const YWD = { name: "Yoruba World Day 2026", path: "/events/yoruba-world-day-2026" };
const EVENTS = { name: "Events", path: "/events" };
const PROGRAMS = { name: "Programs", path: "/programs" };
const MEMBERSHIP = { name: "Membership", path: "/membership" };

interface Entry {
  trail: Crumb[];
  /** False where the page already draws its own breadcrumb. */
  visible?: boolean;
}

/**
 * Breadcrumb trails for the fixed public routes (Home is added automatically).
 * Dynamic routes (`/blog/[slug]`, `/events/[slug]`) render their own trail.
 */
export const BREADCRUMBS: Record<string, Entry> = {
  "/about": { trail: [{ name: "About", path: "/about" }] },
  "/programs": { trail: [PROGRAMS], visible: false },
  "/programs/scholarship": { trail: [PROGRAMS, { name: "Scholarship", path: "/programs/scholarship" }] },
  "/programs/youth": { trail: [PROGRAMS, { name: "Youth", path: "/programs/youth" }] },
  "/events": { trail: [EVENTS] },
  "/events/yoruba-world-day-2026": { trail: [EVENTS, YWD] },
  "/events/yoruba-world-day-2026/tickets": { trail: [EVENTS, YWD, { name: "Tickets", path: "/events/yoruba-world-day-2026/tickets" }] },
  "/events/yoruba-world-day-2026/sponsor": { trail: [EVENTS, YWD, { name: "Sponsor", path: "/events/yoruba-world-day-2026/sponsor" }] },
  "/events/yoruba-world-day-2026/exhibit": { trail: [EVENTS, YWD, { name: "Exhibit", path: "/events/yoruba-world-day-2026/exhibit" }] },
  "/membership": { trail: [MEMBERSHIP] },
  "/membership/apply": { trail: [MEMBERSHIP, { name: "Apply", path: "/membership/apply" }] },
  "/donate": { trail: [{ name: "Donate", path: "/donate" }] },
  "/gallery": { trail: [{ name: "Gallery", path: "/gallery" }] },
  "/blog": { trail: [{ name: "Blog", path: "/blog" }] },
  "/faq": { trail: [{ name: "FAQ", path: "/faq" }] },
  "/contact": { trail: [{ name: "Contact", path: "/contact" }], visible: false },
  "/privacy": { trail: [{ name: "Privacy Policy", path: "/privacy" }] },
  "/terms": { trail: [{ name: "Terms of Use", path: "/terms" }] },
};
