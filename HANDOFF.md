## Status

Item #04 code is written and committed on `roadmap/dec-2026` (not pushed). It is **not yet built or checked in a browser**. Item #03 is merged and live. **This folder is lane A (website).**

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
  - **Not run yet:** `pnpm build`, curl checks of /faq, /llms.txt, /llms-full.txt and the about/programs HTML, Lighthouse mobile on `/`, `/about`, `/events/yoruba-world-day-2026`, validator check of the `FAQPage` JSON-LD.
  - **Site figures disagree** (owner to decide one set, then put it in `lib/org-facts.ts`): countries 15 (home), 19+ (About hero), 20+ (join page), 30+ (donate), 32 (membership); members 2,500+ (home) vs 1,200+ (membership); years 15+ (donate) vs 20+ (home). No count is used in the new copy.
  - Footer links `/volunteer` and `/press`, which do not exist.
  - `pnpm lint` fails on older files outside this item.

## Next steps

- Finish the unrun checks above, tick the boxes in `plans/04-website-aeo-geo.md`, set ROADMAP row 04 to done. Remaining plan steps: 7 (UN NGO database link, TODO in `lib/org-facts.ts`), 8 (performance pass).
- Owner: UN ECOSOC NGO database URL; confirm "open to every faith" and the "annual financial reports" claim on /donate; Wikidata item, consistent social bios, Google Business Profile, partner links; set Search Console and Bing values; test "What is the Yoruba Indigenes' Foundation?" in ChatGPT, Perplexity and Google 4 to 6 weeks after release.

## Do NOT

- Do not start items 06 to 15 or 17 here; they belong to lanes B and C.
- Never push, merge into `main` or deploy without the owner's OK in the current chat.
- Never run `prisma migrate` or tests against the database in `.env.local` (production).
- Never modify `c:\Users\rexed\codes\singletree`. No secrets in the repo, chat or this file.
- Do not invent facts or numbers; do not add a single named founder or the current Alaafin as a patron.
