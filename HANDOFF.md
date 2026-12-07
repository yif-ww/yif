## Status

Item #02 is done and committed on `roadmap/dec-2026` (not pushed). Item #01 stays in-progress, waiting on the owner. **This folder is lane A (website).**

## Active roadmap item

#02 — website-founding-story — done

## Done this session

- `/about` now calls YIF "the brainchild of Yoruba indigenes" and names no single founder (timeline card "A Shared Vision Takes Shape").
- "Our Founding Members": all 14 names, A to Z by a `sortKey`, with Founding Chairman and Founding President/CEO kept and the rest "Founding Member".
- Spellings fixed everywhere: Frederick Fasehun, Mobolaji Osomo, Okunade Sijuwade.
- Leadership: "Vice President · Founding Member"; late Alaafin Adeyemi marked "(Late)". The current Alaafin is not added as a patron (owner decision).
- Content Inventory §1.1 records the decision. Checked at 1440 px and 390 px; `pnpm build` passes.

## Current state

- Files touched: `components/about/FoundingStory.tsx`, `components/about/LeadershipSection.tsx`, `docs/YIF Website Content Inventory.md`, `plans/02-website-founding-story.md`, `ROADMAP.md`.
- Conflicts with PRD/spec: none (`docs/Product Requirements Document (PRD).md` only asks for a founding timeline).
- Known issues:
  - `pnpm lint` fails on errors in files outside this item (for example `AboutHero.tsx`, `MissionVisionSection.tsx`); files changed here lint clean.
  - Item #01 open points, all owner decisions: rights for the supplied hero photos (Alaafin's is 358 px with a watermark), an Ogun governor photo, and the Adeleke campaign-branded photo. See `plans/01-website-hero-icons.md`.
  - `main` already has item 01 (PR #1, merged). Items 02 onward are not on `main` yet; `main` deploys to production.

## Next steps

- Run /plan for item #03, then /execute. Plan 03 already exists (`plans/03-website-seo-foundation.md`), and `ROADMAP.md` says not to re-plan, so just run /execute with item 03.

## Do NOT

- Do not start items 06 to 15 or 17 here; they belong to lanes B and C.
- Follow `ROADMAP.md` "Working rules". `/execute` rewrites this file.
- Never push, merge into `main` or deploy without the owner's OK in the current chat.
- Never run `prisma migrate` or tests against the database in `.env.local` (production).
- Never modify `c:\Users\rexed\codes\singletree`. No secrets in the repo, chat or this file.
- Do not add a single named founder, or the current Alaafin as a patron, on any page.
