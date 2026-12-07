## Status

Item #03 code is done and committed on `roadmap/dec-2026` (not pushed). Lighthouse SEO, the JSON-LD validator and the owner tasks are still open. **This folder is lane A (website).**

## Active roadmap item

#03 — website-seo-foundation — in-progress

## Done this session

- `lib/org-facts.ts` is the one source of facts; footer and contact page read it.
- `app/robots.ts` (named AI crawlers allowed; `/admin /dashboard /api/ /payment/ /join/` blocked) and `app/sitemap.ts` (static routes plus published posts and events from Prisma, `revalidate = 3600`).
- Every public page: short unique title, 120-160 char description, canonical, Open Graph and Twitter via `lib/seo.ts` `pageMetadata()`. Blog and event pages 404 on unknown or unpublished slugs.
- noindex on `(auth)`, `admin`, `payment`, `join`. Branded OG images (`app/opengraph-image.tsx`, plus blog and event).
- JSON-LD: NGO + WebSite (root), BreadcrumbList, Event (event pages and Yoruba World Day), NewsArticle. `app/not-found.tsx`. Nested `<main>` removed; footer headings now `<h2>`.
- `tests/unit/seo.test.ts`; `pnpm test` passes (33).

## Current state

- Files touched: see `git show --stat HEAD`.
- Conflicts with PRD/spec: none. Deviations from the plan: `revalidate` export instead of `"use cache"` (`cacheComponents` is off); OG image uses the default font, not Cormorant Garamond.
- Known issues:
  - Not yet run: Lighthouse SEO on `/`, `/about`, `/events/yoruba-world-day-2026`, a blog post; validator.schema.org check; a final `pnpm build` after the last small edits (an earlier build passed and the page audit was done on it).
  - `/membership/apply` has no `<h1>` in server HTML (client form behind Suspense).
  - `pnpm lint` fails on pre-existing errors elsewhere; files changed here lint clean.
  - Item #01 owner decisions remain open (photo rights, Ogun governor, Alaafin photo).

## Next steps

- Run `pnpm build`, `pnpm start`, then Lighthouse SEO on the four pages; paste a page's HTML into validator.schema.org; tick the remaining boxes in `plans/03-website-seo-foundation.md`; set ROADMAP row 03 to done.
- Owner tasks: set `GOOGLE_SITE_VERIFICATION` and `BING_SITE_VERIFICATION` in Vercel; submit `https://www.yifww.org/sitemap.xml` in Search Console and Bing; check the apex-to-www redirect in Vercel; answer ROADMAP open question 2 (social profiles, Wikidata).
- Then /execute item #04 (its plan exists).

## Do NOT

- Do not start items 06 to 15 or 17 here; they belong to lanes B and C.
- Never push, merge into `main` or deploy without the owner's OK in the current chat.
- Never run `prisma migrate` or tests against the database in `.env.local` (production).
- Never modify `c:\Users\rexed\codes\singletree`. No secrets in the repo, chat or this file.
- Do not add a single named founder, or the current Alaafin as a patron, on any page.
