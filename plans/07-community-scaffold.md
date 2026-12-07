## Item

07 — community-scaffold. Create the `yif-community` repo from a copy of Singletree, remove the client's identity and products, and apply the YIF brand.

## Source

`docs/community/YIF Community PRD.md` §2 and §6, `docs/community/YIF Community Architecture.md` §1 and §3. The owner confirmed the right to reuse Singletree's code.

## Goal

`c:\Users\rexed\codes\yif-community` runs on `localhost:3200` with YIF branding and none of Singletree's brand, copy, prices, people or products, on a fresh schema, ready for the YIF login (item 08).

## Approach

1. **Copy** `c:\Users\rexed\codes\singletree` to `c:\Users\rexed\codes\yif-community` (that folder may already exist, empty, for the lane C workspace: copy Singletree's *contents* into it, so you do not end up with `yif-community\singletree`), excluding `.git`, `node_modules`, `.next`, `lib/generated`, every `.env*` file, and any uploaded media. Never modify Singletree. Run `git init`. Commit only per the rule in `HANDOFF.md`.
2. **Project files**: `package.json` name `yif-community`, `dev` script `next dev -p 3200`. Write `AGENTS.md` and `CLAUDE.md` from the website's (Next 16 rules, design mandate, security baseline; adapted to this repo). Copy in `docs/`: the community PRD and architecture, and the SEO standard. Write a real `README.md` (what it is, how to run it alongside the website, env vars).
3. **Remove** (Architecture §3 "Remove", PRD §2): the coaching product (pages, admin, actions, models, emails, copy), the $199 lifetime membership and `/join` checkout flow, `PendingMembership`, the client's legal pages (replace with YIF placeholders marked `[TODO: YIF legal text]`), and the client's testimonials, landing copy and "Dr. Olawolu". **Keep** Singletree's Better Auth for now so the app still runs. Item 08 replaces it. Remove the "active membership or redirect to /join" check in `app/app/layout.tsx`: any signed-in account may enter (the community is free to join).
4. **Find leftovers**: `grep -rniE "singletree|single tree|olawolu|coaching|\\b199\\b|1500|lifetime" --exclude-dir=node_modules --exclude-dir=.next .` must come back empty, apart from deliberate mentions in the docs.
5. **Brand**: port the website's tokens into `app/globals.css` (navy, gold, terracotta, green, cream; `@theme inline`), fonts Cormorant Garamond and DM Sans via `next/font`, the YIF logo and favicon, the Ankara border and adinkra pattern from `yif/public/image/`. Re-style the shell (`components/member-app/*`): navy sidebar on desktop, bottom navigation on phones, cream workspace. Apply the `frontend-design` skill if available, otherwise `ui-ux-pro-max`, so it looks made for YIF and not generic.
6. **Schema reset**: apply Architecture §3 to `prisma/schema.prisma` **only as far as this item needs**: remove the listed models and rename brand strings. The full new models come in items 08 to 13. Delete Singletree's migrations and create one fresh `init` migration against a throwaway local Postgres (copy `yif/scripts/start-test-db.mjs` into `scripts/`, and change its `name` to `yif-community-test` and its ports to 51323, 51324 and 51325, so it can run alongside the website's).
7. **Seed** (`prisma/seed.ts`): the global space name, categories, and one admin account, with no client data. Draft courses come in item 10.
8. **Checks**: `pnpm install`, `pnpm lint`, `pnpm build`, and `pnpm dev`, then a visual pass of the landing page, `/app` and `/admin` at 390 px and 1440 px.

## Files likely touched

The whole new repo, mostly: `package.json`, `AGENTS.md`, `CLAUDE.md`, `README.md`, `docs/*`, `app/globals.css`, `app/layout.tsx`, `app/page.tsx`, `app/coaching/**` (removed), `app/join/**` (removed), `app/admin/coaching/**` (removed), `components/**`, `lib/copy.ts`, `lib/pricing*.ts`, `lib/membership.ts`, `prisma/**`, `scripts/start-test-db.mjs`.

## Out of scope

YIF login (08), chapters (09), course commerce (10), deployment (15).

## Definition of done

- [ ] `yif-community` runs on `localhost:3200` with YIF branding.
- [ ] The step 4 search is clean.
- [ ] A fresh `init` migration applies to an empty database, and the seed runs.
- [ ] `pnpm lint` and `pnpm build` pass.
- [ ] `HANDOFF.md` lists what was removed and every legal-text TODO.
