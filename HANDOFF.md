## Status

Item #04 is built and checked locally, committed on `roadmap/dec-2026` (not pushed). Item #03 is merged and live. **This folder is lane A (website).**

## Active roadmap item

#04 — website-aeo-geo — in-progress

## Done this session

- `/faq` (14 questions, 40 to 60-word direct answers, live membership prices, `FAQPage` JSON-LD), from `lib/faq.ts`; linked from the footer and the About "at a glance" box; in the sitemap.
- Answer-first `AnswerSummary` under the hero on /about, /programs, /programs/scholarship, /programs/youth, /membership, /donate and the Yoruba World Day page.
- "YIF at a glance" `<dl>` with "Last updated" on /about (`components/about/AtAGlance.tsx`).
- `/llms.txt` and `/llms-full.txt` route handlers (`lib/llms.ts`), hourly revalidate.
- Stats counters render their final numbers in the server HTML (`StatsSection.tsx`); blog posts show Published and Updated dates.
- `tests/unit/faq.test.ts` (answer length, unique ids). `pnpm test` passed (38) before the last edits; changed files lint clean.

## Current state

- Files touched: see `git show --stat HEAD`.
- Conflicts with PRD/spec: the plan's "19+ countries" and "open to every faith" are left out because the repo does not back them (see below).
- Known issues:
  - **Checked on the final build:** `pnpm build` and `pnpm test` pass; `/faq` (FAQPage JSON-LD, 14 entries), `/llms.txt` and `/llms-full.txt` return 200 as `text/plain`; the about, programs and home HTML contain the summaries, the at-a-glance box, the founding story and the stat figures. Lighthouse mobile: `/` perf 64, `/about` 72, `/events/yoruba-world-day-2026` 79, `/faq` 83; SEO 100, accessibility 96, CLS 0 on all; LCP 2.4, 1.7, 1.3 and 1.2 s.
  - **Still open:** Total Blocking Time is high (1.8 s home, 1.3 s about; INP not measured), so step 8 is only partly met. Not run: validator.schema.org on the `FAQPage` JSON-LD.
  - **Production has zero membership tiers** (checked read-only): `/membership` shows no tier cards and the FAQ and llms files fall back to generic membership text. Owner: create tiers in `/admin/settings/tiers`.
  - **Site figures disagree** (owner to decide one set, then put it in `lib/org-facts.ts`): countries 15 (home), 19+ (About hero), 20+ (join page), 30+ (donate), 32 (membership); members 2,500+ (home) vs 1,200+ (membership); years 15+ (donate) vs 20+ (home). No count is used in the new copy.
  - Footer links `/volunteer` and `/press`, which do not exist.
  - `pnpm lint` fails on older files outside this item.

## Next steps

- Find what drives the Total Blocking Time on `/` and `/about` (Lighthouse trace), fix it, validate the FAQ JSON-LD, tick the last boxes in `plans/04-website-aeo-geo.md`, set ROADMAP row 04 to done. Step 7 waits for the UN NGO database URL (TODO in `lib/org-facts.ts`).
- Owner: UN ECOSOC NGO database URL; confirm "open to every faith" and the "annual financial reports" claim on /donate; Wikidata item, consistent social bios, Google Business Profile, partner links; set Search Console and Bing values; test "What is the Yoruba Indigenes' Foundation?" in ChatGPT, Perplexity and Google 4 to 6 weeks after release.

## Do NOT

- Do not start items 06 to 15 or 17 here; they belong to lanes B and C.
- Never push, merge into `main` or deploy without the owner's OK in the current chat.
- Never run `prisma migrate` or tests against the database in `.env.local` (production).
- Never modify `c:\Users\rexed\codes\singletree`. No secrets in the repo, chat or this file.
- Do not invent facts or numbers; do not add a single named founder or the current Alaafin as a patron.
