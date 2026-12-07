/**
 * schema.org builders (docs/SEO AEO GEO Standard.md §4). Every value that is a
 * fact about YIF comes from `lib/org-facts.ts`. Render the result with
 * `components/seo/JsonLd.tsx`.
 */
import { IDS, ORG, SITE_URL, absoluteUrl, telephone } from "@/lib/org-facts";

export type JsonObject = Record<string, unknown>;

const CONTEXT = "https://schema.org";

/** `NGO` and `WebSite` for the root layout (one entity, stable `@id`s). */
export function siteGraph(): JsonObject {
  const organization: JsonObject = {
    "@type": "NGO",
    "@id": IDS.organization,
    name: ORG.name,
    alternateName: [...ORG.alternateNames],
    url: SITE_URL,
    logo: { "@type": "ImageObject", url: ORG.logo, width: 512, height: 512 },
    description: ORG.description,
    foundingDate: ORG.foundingYear,
    identifier: {
      "@type": "PropertyValue",
      name: "Registration number",
      value: ORG.registrationNumber,
    },
    award: ORG.ecosoc.status,
    slogan: ORG.motto.yoruba,
    areaServed: "Worldwide",
    sameAs: ORG.socials.map((s) => s.href),
    address: {
      "@type": "PostalAddress",
      streetAddress: ORG.address.street,
      addressLocality: ORG.address.locality,
      addressRegion: ORG.address.region,
      addressCountry: ORG.address.countryCode,
    },
    contactPoint: ORG.phones.map((phone, i) => ({
      "@type": "ContactPoint",
      contactType: "customer service",
      telephone: telephone(phone),
      email: ORG.emails[0],
      availableLanguage: ["English", "Yoruba"],
      ...(i === 0 ? { areaServed: "Worldwide" } : {}),
    })),
    potentialAction: [
      {
        "@type": "DonateAction",
        target: absoluteUrl("/donate"),
        recipient: { "@id": IDS.organization },
      },
      { "@type": "JoinAction", target: absoluteUrl("/membership") },
    ],
  };

  const website: JsonObject = {
    "@type": "WebSite",
    "@id": IDS.website,
    url: SITE_URL,
    name: ORG.name,
    inLanguage: "en",
    publisher: { "@id": IDS.organization },
  };

  return { "@context": CONTEXT, "@graph": [organization, website] };
}

export interface Crumb {
  name: string;
  /** Site-relative path. */
  path: string;
}

/** `BreadcrumbList` for a non-home public page. Home is added first. */
export function breadcrumbSchema(trail: Crumb[]): JsonObject {
  const items = [{ name: "Home", path: "/" }, ...trail];
  return {
    "@context": CONTEXT,
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

/** Nigeria is UTC+1 all year (no daylight saving). */
export const NIGERIA_OFFSET = "+01:00";

export interface EventTier {
  name: string;
  price: number;
  currency: string;
  /** Seats left, if known. */
  remaining?: number;
}

export interface EventSchemaInput {
  name: string;
  description?: string;
  /** ISO 8601 with a time-zone offset, or a date only. */
  startDate: string;
  endDate?: string;
  path: string;
  image?: string;
  /** In-person venue. Leave out for an online-only event. */
  venue?: { name?: string; address?: string; country?: string };
  online?: boolean;
  tiers: EventTier[];
  cancelled?: boolean;
}

/** `Event` with one `Offer` per ticket tier. */
export function eventSchema(e: EventSchemaInput): JsonObject {
  const url = absoluteUrl(e.path);
  const location: JsonObject[] = [];
  if (e.venue && (e.venue.name || e.venue.address)) {
    location.push({
      "@type": "Place",
      ...(e.venue.name ? { name: e.venue.name } : {}),
      address: {
        "@type": "PostalAddress",
        ...(e.venue.address ? { streetAddress: e.venue.address } : {}),
        ...(e.venue.country ? { addressCountry: e.venue.country } : {}),
      },
    });
  }
  if (e.online) location.push({ "@type": "VirtualLocation", url });

  const mode = e.online
    ? e.venue
      ? "https://schema.org/MixedEventAttendanceMode"
      : "https://schema.org/OnlineEventAttendanceMode"
    : "https://schema.org/OfflineEventAttendanceMode";

  return {
    "@context": CONTEXT,
    "@type": "Event",
    name: e.name,
    ...(e.description ? { description: e.description } : {}),
    startDate: e.startDate,
    ...(e.endDate ? { endDate: e.endDate } : {}),
    eventStatus: e.cancelled
      ? "https://schema.org/EventCancelled"
      : "https://schema.org/EventScheduled",
    eventAttendanceMode: mode,
    ...(location.length ? { location: location.length === 1 ? location[0] : location } : {}),
    ...(e.image ? { image: [e.image] } : {}),
    organizer: { "@id": IDS.organization },
    url,
    ...(e.tiers.length
      ? {
          offers: e.tiers.map((t) => ({
            "@type": "Offer",
            name: t.name,
            price: t.price.toFixed(2),
            priceCurrency: t.currency,
            availability:
              t.remaining !== undefined && t.remaining <= 0
                ? "https://schema.org/SoldOut"
                : "https://schema.org/InStock",
            url,
          })),
        }
      : {}),
  };
}

export interface ArticleSchemaInput {
  headline: string;
  description: string;
  path: string;
  image?: string;
  datePublished: string;
  dateModified: string;
  authorName: string;
  authorRole?: string;
}

/** `NewsArticle` for a blog post. */
export function articleSchema(a: ArticleSchemaInput): JsonObject {
  return {
    "@context": CONTEXT,
    "@type": "NewsArticle",
    headline: a.headline,
    description: a.description,
    mainEntityOfPage: absoluteUrl(a.path),
    ...(a.image ? { image: [a.image] } : {}),
    datePublished: a.datePublished,
    dateModified: a.dateModified,
    author: {
      "@type": "Person",
      name: a.authorName,
      ...(a.authorRole ? { jobTitle: a.authorRole } : {}),
    },
    publisher: { "@id": IDS.organization },
  };
}

/**
 * Start or end date for `Event`. Events store a date and a free-text time of day
 * with no time zone. For events in Nigeria (or with no country) the time is read
 * as Nigerian time (+01:00), as the member app does. For any other country only
 * the date is trusted, so only the date is returned.
 */
export function eventDateTime(date: Date, time: string | null | undefined, country: string | null | undefined): string {
  const day = date.toISOString().slice(0, 10);
  const inNigeria = !country || /^(nigeria|ng)$/i.test(country.trim());
  const m = inNigeria && time ? /(\d{1,2}):(\d{2})\s*(AM|PM)?/i.exec(time) : null;
  if (!m) return day;
  let hour = Number(m[1]);
  const meridiem = m[3]?.toUpperCase();
  if (meridiem === "PM" && hour < 12) hour += 12;
  if (meridiem === "AM" && hour === 12) hour = 0;
  if (hour > 23 || Number(m[2]) > 59) return day;
  return `${day}T${String(hour).padStart(2, "0")}:${m[2]}:00${NIGERIA_OFFSET}`;
}
