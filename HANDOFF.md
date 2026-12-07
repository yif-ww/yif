## Status

Items #03 and #04 are merged into `main` (PRs #3, #4) and live. Item #04 stays open for a performance check and owner tasks. **This folder is lane A (website).**

## Active roadmap item

#04 — website-aeo-geo — in-progress

## Done this session

- Item #04 shipped and checked on production: `/faq`, `/llms.txt`, `/llms-full.txt` and the sitemap (23 URLs) return 200.
- Investigated homepage Total Blocking Time (TBT). No code change kept; working tree clean.

## Current state

- PRD conflicts: the plan's "19+ countries" and "open to every faith" are left out (unbacked).
- **TBT findings (2026-12-07):**
  - Live `/`: Lighthouse mobile perf 80, LCP 1.6 s, TBT 710 ms. Local runs of identical code ranged 270 to 1,450 ms, so earlier 1.3 to 1.8 s readings were noise and local numbers cannot show a small gain.
  - Fixed costs on this machine: first layout about 90 ms even on `/terms`; React start about 70 ms. `/terms` and `/faq` score 123 and 83 ms; the homepage's extra ~200 ms is most likely hydrating about 1,600 DOM nodes.
  - Tried Suspense plus `content-visibility` around each below-fold band in `app/(public)/page.tsx`: median about 645 ms against 450 ms for the original. Reverted. Do not retry.
- Still open: validator.schema.org on the `FAQPage` JSON-LD; INP not measured.
- Production has zero membership tiers (create them in `/admin/settings/tiers`).
- Site figures disagree (countries 15 to 32, members, years); owner picks one set for `lib/org-facts.ts`.
- ROADMAP rows 03 and 04 still say in-progress; row 03 is merged. `pnpm lint` fails on older files.

## Next steps

- Run Google PageSpeed Insights on the live homepage. If TBT is above 300 ms, profile hydration in Chrome DevTools and cut the biggest client work. Then validate the FAQ JSON-LD, tick the last boxes in `plans/04-website-aeo-geo.md`, set rows 03 and 04 to done.
- Owner: UN NGO database URL (TODO in `lib/org-facts.ts`); the "annual financial reports" claim on /donate; Search Console and Bing values; apex redirect 307 to 301.
- Item #05 needs the owner; `/api/mobile/v1/keys` returns 503 until the QR signing key is set.

## Do NOT

- Do not start items 06 to 15 or 17 here; they belong to lanes B and C.
- Never push, merge into `main` or deploy without the owner's OK in the current chat.
- Never run `prisma migrate` or tests against the database in `.env.local` (production).
- Never modify `c:\Users\rexed\codes\singletree`. No secrets in the repo, chat or this file.
- Do not invent facts or numbers.
