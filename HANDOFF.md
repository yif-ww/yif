## Status

Planning complete on 2026-12-06 (Opus). Hero concept B chosen. Nothing is built yet. Work runs in up to three parallel lanes (`ROADMAP.md`, "Parallel lanes"). **This folder is lane A (website).**

## Active roadmap item

#01 — website-hero-icons — planned (concept B)

## Done this session

- Wrote `ROADMAP.md`, `plans/01` to `plans/17`, `docs/SEO AEO GEO Standard.md`, `docs/community/YIF Community PRD.md` and `docs/community/YIF Community Architecture.md`.
- Hero concepts on the design canvas (B chosen): https://claude.ai/artifact/NNrMNeovj39Tf3PVbguPas
- Set up lane B (`c:\Users\rexed\codes\yif-wt-sso`, item 06) and lane C (`c:\Users\rexed\codes\yif-wt-community`, items 07 onward) as git worktrees with their own `HANDOFF.md`.

## Current state

- Files touched: documents only.
- Known issues:
  - Production lacks `QR_SIGNING_PRIVATE_KEY`: `GET https://www.yifww.org/api/mobile/v1/keys` answers 503 `QR_SIGNING_UNAVAILABLE` (item 05).
  - `lib/yoruba-icons.ts` uses `Femi_Kuti.jpg` (Fela's son) as Fela's photo (items 01 and 02).
  - The late Alaafin Lamidi Adeyemi (died 22 April 2022) is listed as a Grand Patron without "Late" (item 02).
  - `yif-mobile/README.md` still says "Milestone M1 is complete" (item 05).

## Next steps

- Run `/execute` here. It picks #01; later chats take 02, 03, 04 and 05 (lane A's items only).
- Between items (clean working tree), merge finished lane branches as in `ROADMAP.md` lane rule 6.

## Do NOT

- Do not start items 06 to 15 or 17 here. They belong to lanes B and C.
- Follow `ROADMAP.md` "Working rules" (commits, branches, safety) and the lane rules. `/execute` rewrites this file, so they live there.
- Never push, merge into `main` or deploy without the owner's OK in the current chat. `main` on the website deploys to production.
- Never run `prisma migrate` or tests against the database in `.env.local`. It is the real production database.
- Never modify `c:\Users\rexed\codes\singletree`.
- Never put secrets (keys, passwords, database URLs) in the repo, in chat, or in this file.
- Do not re-ask decisions recorded in `ROADMAP.md`.
