/**
 * The single source of organisation facts (docs/SEO AEO GEO Standard.md §1).
 *
 * Name, registration number, founding date, UN status, address and contacts
 * are written here once. The footer, contact page, JSON-LD, FAQ and llms.txt
 * read them from here, so the facts never disagree across pages.
 *
 * Do not add a fact the repo does not have. If a page needs one, show a
 * visible `[TODO: …]` and list it in HANDOFF.md.
 */

export const SITE_URL = "https://www.yifww.org";

export const ORG = {
  name: "Yoruba Indigenes' Foundation",
  alternateNames: ["YIF", "YIF Worldwide"],
  // TODO(owner): add `unNgoDatabaseUrl` (YIF's entry in the UN ECOSOC NGO database) and
  // link it from /about and the FAQ. Also confirm any Wikidata item and extra social profiles.
  /** Legal registration number. */
  registrationNumber: "IT 28744",
  foundingYear: "2005",
  /** How the founding date is written on the site. */
  established: "2005/06",
  /** Plain-language founding line; the owner chose "brainchild" (no single founder). */
  founding:
    "the brainchild of Yoruba indigenes at home and in the diaspora, founded in 2005/06",
  description:
    "The Yoruba Indigenes' Foundation (YIF) is a non-governmental organisation with Special Consultative Status at the United Nations Economic and Social Council (ECOSOC), the brainchild of Yoruba indigenes at home and in the diaspora. It works for the unity, education, economic empowerment and cultural preservation of Yoruba people worldwide.",
  ecosoc: {
    year: "2019",
    status:
      "Special Consultative Status with the United Nations Economic and Social Council (ECOSOC), 2019",
  },
  motto: {
    yoruba: "Fun Isokan, Idagbasoke ati Ilosiwaju Omo Yoruba Lapapo",
    english: "Yoruba Unity, Progress, and Advancement Together",
  },
  /** Head office. */
  address: {
    street: "33A Bode Thomas Street",
    locality: "Surulere",
    region: "Lagos State",
    country: "Nigeria",
    countryCode: "NG",
  },
  phones: ["+234 816 919 9745", "+1 (917) 703-0107", "+234 802 288 9403"],
  emails: ["info@yifworldwide.org", "yorubaindigenesngo@gmail.com"],
  whatsapp: "https://wa.me/2348169199745",
  socials: [
    { label: "Facebook", href: "https://facebook.com/yifworldwide" },
    { label: "Twitter / X", href: "https://twitter.com/yifworldwide" },
    { label: "Instagram", href: "https://instagram.com/yifworldwide" },
  ],
  /**
   * Date the facts on this page were last reviewed. Change it whenever a fact
   * above changes: it is shown as "Last updated" on About and the FAQ.
   */
  updated: { iso: "2026-12-07", label: "7 December 2026" },
  /** 512 x 512 mark for structured data. */
  logo: `${SITE_URL}/android-chrome-512x512.png`,
} as const;

/** `+234 816 919 9745` becomes `+2348169199745` (for `tel:` links and schema.org). */
export function telephone(display: string): string {
  return display.replace(/[^+\d]/g, "");
}

/** `https://www.yifww.org` + `/about` (always absolute, no trailing slash except the home page). */
export function absoluteUrl(path: string): string {
  return path === "/" || path === "" ? SITE_URL : `${SITE_URL}${path}`;
}

/** Stable `@id`s so the website and the community describe one entity. */
export const IDS = {
  organization: `${SITE_URL}/#organization`,
  website: `${SITE_URL}/#website`,
} as const;
