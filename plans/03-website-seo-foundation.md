## Item

03 — website-seo-foundation. Technical SEO and structured data for yifww.org.

## Source

`docs/SEO AEO GEO Standard.md` §1–4 and §9. Next.js docs in `node_modules/next/dist/docs/` (metadata files `robots.md`, `sitemap.md`; guide `json-ld.md`; the Metadata API and `opengraph-image`).

## Goal

Every public page is crawlable, canonical, uniquely titled and described, shares well, and carries valid JSON-LD. Every private page is `noindex`. Lighthouse SEO scores 100 on the key pages.

## Approach

1. **`lib/org-facts.ts`**: the single source of organisation facts (standard §1). Fill it from `docs/YIF Website Content Inventory.md`, `components/layout/Footer.tsx` and `app/(public)/contact/page.tsx`. Use it in the footer and contact page where those facts appear.
2. **`app/robots.ts`**: rules exactly as in standard §2 (AI crawlers allowed by name; disallow `/admin`, `/dashboard`, `/api/`, `/payment/`, `/join/`), plus the sitemap URL.
3. **`app/sitemap.ts`**: static public routes (home, about, programs and sub-pages, events, the Yoruba World Day 2026 pages, membership, membership/apply, donate, gallery, blog, contact, faq once item 04 adds it, privacy, terms) plus published blog posts and events from Prisma, with `lastModified`. Revalidate hourly using the Next 16 caching approach described in the docs (`"use cache"` with `cacheLife`, not the old options).
4. **Metadata.** Root `app/layout.tsx`: confirm `metadataBase` is `https://www.yifww.org`, add a title template, default description and `verification` from `GOOGLE_SITE_VERIFICATION` and `BING_SITE_VERIFICATION`. Every public page: unique title and description (standard §3), `alternates.canonical`, `openGraph`, `twitter`. Blog and event pages use `generateMetadata` (remember `params` is a Promise).
5. **noindex** in `app/(auth)/layout.tsx`, `app/admin/layout.tsx`, `app/(public)/payment/**` and `app/(public)/join/[token]` (metadata `robots: { index: false, follow: false }`).
6. **Open Graph images**: `app/opengraph-image.tsx` (brand default, 1200×630, using `next/og`), plus `opengraph-image.tsx` in `blog/[slug]` and `events/[slug]` showing the item's title, date and the YIF mark. Load Cormorant Garamond for the image text.
7. **JSON-LD** through `components/seo/JsonLd.tsx` (escape `<`):
   - Root layout: `NGO` and `WebSite` with the `@id`s in standard §4. The description includes "the brainchild of Yoruba indigenes at home and in the diaspora". `sameAs` = the Facebook, Instagram and X profiles from the footer, plus anything the owner adds (ROADMAP open question 2).
   - `BreadcrumbList` on every non-home public page (one `Breadcrumbs` component that renders both the visible trail and the JSON-LD).
   - `Event` on `events/[slug]` and the Yoruba World Day page, with offers from the ticket tiers. Nigeria times get `+01:00`; follow the time rules in `docs/YIF Member App Build Plan.md` (M2 decisions).
   - `NewsArticle` on `blog/[slug]`.
8. **Not-found**: `app/not-found.tsx` in YIF style with links to home, events, membership and contact. Blog and event pages call `notFound()` for unknown slugs; check they do.
9. **Images and headings audit** across public pages: one `<h1>`, ordered headings, meaningful `alt`, and `alt=""` for decorative images.

## Files likely touched

`app/robots.ts`, `app/sitemap.ts`, `app/opengraph-image.tsx`, `app/not-found.tsx`, `app/layout.tsx`, `app/(public)/**/page.tsx` (metadata), `app/(auth)/layout.tsx`, `app/admin/layout.tsx`, `components/seo/JsonLd.tsx`, `components/seo/Breadcrumbs.tsx`, `lib/org-facts.ts`, `components/layout/Footer.tsx`.

## Out of scope

FAQ page, answer-first copy, `llms.txt` (item 04). Community (item 14).

## Definition of done

- [x] `/robots.txt` and `/sitemap.xml` are correct locally, and the sitemap includes database posts and events.
- [x] `curl` shows canonical, Open Graph tags and JSON-LD on `/`, `/about`, one event and one blog post; private routes show `noindex`.
- [ ] JSON-LD validates at validator.schema.org (paste the HTML).
- [ ] Lighthouse SEO 100 on `/`, `/about`, `/events/yoruba-world-day-2026` and one blog post.
- [ ] `pnpm lint`, `pnpm build` and `pnpm test` pass. (build and test pass; whole-repo lint fails on older files)
- [ ] `HANDOFF.md` lists the owner's tasks: Search Console and Bing verification values, sitemap submission, apex-to-www redirect check in Vercel.
