## Status

Planning complete on 2026-12-06 (Opus). Hero concept B chosen. Nothing is built yet.

## Active roadmap item

#01 — website-hero-icons — planned (concept B)

## Done this session

- Wrote `ROADMAP.md`, `plans/01` to `plans/17`, `docs/SEO AEO GEO Standard.md`, `docs/community/YIF Community PRD.md` and `docs/community/YIF Community Architecture.md`.
- Hero concepts on the design canvas (B chosen): https://claude.ai/artifact/NNrMNeovj39Tf3PVbguPas
- Committed the planning documents on branch `roadmap/dec-2026`.

## Current state

- Files touched: documents only.
- Known issues:
  - Production lacks `QR_SIGNING_PRIVATE_KEY`: `GET https://www.yifww.org/api/mobile/v1/keys` answers 503 `QR_SIGNING_UNAVAILABLE` (item 05).
  - `lib/yoruba-icons.ts` uses `Femi_Kuti.jpg` (Fela's son) as Fela's photo (items 01 and 02).
  - The late Alaafin Lamidi Adeyemi (died 22 April 2022) is listed as a Grand Patron without "Late" (item 02).
  - `yif-mobile/README.md` still says "Milestone M1 is complete" (item 05).

## Next steps

- Run `/execute`. It picks #01.

## Commits

The owner approved committing each item (2026-12-06).

- **yif**: work on branch `roadmap/dec-2026`. If you are on `main`, switch to it first: `git switch roadmap/dec-2026`.
- **yif-mobile**: branch `roadmap/dec-2026` (create it from `main` the first time).
- **yif-community**: `main` (a new repo, with no remote).
- When an item's definition of done passes, commit in every repo the item touched, with the message `item NN: <item name>` plus a short body listing the main changes. Commit after updating this file, so it is included.
- If an item ends unfinished, commit the work so far as `item NN (in progress): <what is done>`, but only if lint and build pass; otherwise leave it uncommitted and say why here.
- Never commit `.env*` files, secrets, `node_modules`, build output or downloaded raw datasets.

## Do NOT

- Never push, merge into `main` or deploy without the owner's OK in the current chat. `main` on the website deploys to production.
- Never run `prisma migrate` or tests against the database in `.env.local`. It is the real production database. Use a throwaway database from `node scripts/start-test-db.mjs`, and pass `DATABASE_URL` explicitly.
- Never modify `c:\Users\rexed\codes\singletree`.
- Never put secrets (keys, passwords, database URLs) in the repo, in chat, or in this file.
- On Windows, long Bash heredocs fail. Write files with the Write tool.
- `flutter analyze` and Gradle builds take 10 minutes or more. Run them in the background.
- Do not re-ask decisions recorded in `ROADMAP.md`.
