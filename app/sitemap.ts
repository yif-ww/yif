import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { absoluteUrl } from "@/lib/org-facts";

// Rebuilt at most once an hour (docs/SEO AEO GEO Standard.md §2).
export const revalidate = 3600;

/** Public pages with no database record. */
const STATIC_ROUTES: {
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}[] = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/about", changeFrequency: "monthly", priority: 0.9 },
  { path: "/programs", changeFrequency: "monthly", priority: 0.8 },
  { path: "/programs/scholarship", changeFrequency: "monthly", priority: 0.8 },
  { path: "/programs/youth", changeFrequency: "monthly", priority: 0.7 },
  { path: "/events", changeFrequency: "weekly", priority: 0.8 },
  { path: "/events/yoruba-world-day-2026", changeFrequency: "weekly", priority: 0.8 },
  { path: "/events/yoruba-world-day-2026/tickets", changeFrequency: "weekly", priority: 0.6 },
  { path: "/events/yoruba-world-day-2026/sponsor", changeFrequency: "monthly", priority: 0.5 },
  { path: "/events/yoruba-world-day-2026/exhibit", changeFrequency: "monthly", priority: 0.5 },
  { path: "/membership", changeFrequency: "monthly", priority: 0.8 },
  { path: "/membership/apply", changeFrequency: "monthly", priority: 0.5 },
  { path: "/donate", changeFrequency: "monthly", priority: 0.8 },
  { path: "/gallery", changeFrequency: "monthly", priority: 0.5 },
  { path: "/blog", changeFrequency: "weekly", priority: 0.7 },
  { path: "/contact", changeFrequency: "yearly", priority: 0.6 },
  { path: "/faq", changeFrequency: "monthly", priority: 0.7 },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.2 },
  { path: "/terms", changeFrequency: "yearly", priority: 0.2 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries = new Map<string, MetadataRoute.Sitemap[number]>();

  for (const { path, changeFrequency, priority } of STATIC_ROUTES) {
    entries.set(absoluteUrl(path), {
      url: absoluteUrl(path),
      changeFrequency,
      priority,
    });
  }

  // The database can be unreachable at build time; the static routes still ship.
  try {
    const [posts, events] = await Promise.all([
      prisma.blogPost.findMany({
        where: { isPublished: true },
        select: { slug: true, updatedAt: true },
      }),
      prisma.event.findMany({
        where: { isPublished: true },
        select: { slug: true, updatedAt: true },
      }),
    ]);
    for (const post of posts) {
      const url = absoluteUrl(`/blog/${post.slug}`);
      entries.set(url, {
        url,
        lastModified: post.updatedAt,
        changeFrequency: "monthly",
        priority: 0.6,
      });
    }
    for (const event of events) {
      const url = absoluteUrl(`/events/${event.slug}`);
      // Keep the static entry (and its priority) when a database event shares a static route.
      const existing = entries.get(url);
      entries.set(url, {
        url,
        lastModified: event.updatedAt,
        changeFrequency: existing?.changeFrequency ?? "weekly",
        priority: existing?.priority ?? 0.7,
      });
    }
  } catch (error) {
    console.error("sitemap: could not read blog posts and events", error);
  }

  return [...entries.values()];
}
