import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/org-facts";

/**
 * docs/SEO AEO GEO Standard.md §2. AI crawlers are allowed by name (owner
 * decision) so the intent is explicit. Private areas are closed to everyone.
 * To stay out of AI training but remain in AI search later, disallow only
 * GPTBot, ClaudeBot, Google-Extended, Applebot-Extended and CCBot.
 */
const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "Bingbot",
  "CCBot",
  "meta-externalagent",
];

const PRIVATE = ["/admin", "/dashboard", "/api/", "/payment/", "/join/"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE },
      // A named group replaces "*" for that crawler, so repeat the private paths.
      ...AI_CRAWLERS.map((userAgent) => ({
        userAgent,
        allow: "/",
        disallow: PRIVATE,
      })),
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
