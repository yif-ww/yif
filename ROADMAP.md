# YIF Roadmap: December 2026

## Source

Planning session with the project owner on 2026-12-06 (Opus). Every decision below was made by the owner in that session. Authorities, by workstream:

| Workstream | Authority |
| :--- | :--- |
| Website | `docs/Product Requirements Document (PRD).md`, `docs/YIF Website Content Inventory.md` |
| Search (SEO, AEO, GEO) | `docs/SEO AEO GEO Standard.md` |
| Community | `docs/community/YIF Community PRD.md`, `docs/community/YIF Community Architecture.md` |
| Mobile app | `docs/YIF Member App PRD.md`, `docs/YIF Member App Build Plan.md`, `docs/M2 Release Checklist.md` |

## Goal

1. Update yifww.org: a slideshow of Yoruba icons in the homepage hero, an About page that calls YIF the brainchild of Yoruba indigenes worldwide, and search visibility that is excellent for Google, answer engines (AEO) and AI assistants (GEO).
2. Get the member app working on the live site, then finish and release it.
3. Build **YIF Community** at `community.yifww.org`: a Skool-style community where Yoruba indigenes worldwide meet, learn and buy courses, starting from a copy of the Singletree code.

## How to run this

- Open a new chat in your lane's workspace (table below) and type `/execute`. Do one item per chat.
- `/execute` reads `HANDOFF.md` in that folder, then takes the item named there, or else the first item **of its own lane** whose status is `planned` or `in-progress`.
- Items marked `blocked` are skipped until the owner clears the blocker. Clear one by editing its status to `planned`.
- Each plan in `plans/` is complete. Do not re-plan with `/plan`, and do not re-ask the decisions listed below. When an item is done, the next `/execute` takes the lane's next item; ignore the template's "Run /plan" line.

### Parallel lanes

Up to three chats can run at once, one per lane. Each lane has its own folder, branch, `HANDOFF.md` and ports, so the chats never edit the same files. Your lane is the one whose folder your chat opened in.

| Lane | VS Code workspace | Folder | Branch | Items | Ports |
|---|---|---|---|---|---|
| A, website | `c:\Users\rexed\codes\yif.code-workspace` | `c:\Users\rexed\codes\yif` | `roadmap/dec-2026` | 01, 02, 03, 04, 05, 16, 18, 19 | website 3000; throwaway DB 51333–51335 (item 18 step 0) |
| B, sign-on | `c:\Users\rexed\codes\yif-wt-sso.code-workspace` | `c:\Users\rexed\codes\yif-wt-sso` (git worktree) | `roadmap/wt-sso` | 06 | website 3010; throwaway DB 51313–51315 |
| C, community | `c:\Users\rexed\codes\yif-wt-community.code-workspace` | docs in `c:\Users\rexed\codes\yif-wt-community` (git worktree); code in `c:\Users\rexed\codes\yif-community` | `roadmap/wt-community` (docs); `main` (yif-community) | 07–15, 17 | community 3200; throwaway DB 51323–51325 |

Lane rules:

1. Run only your lane's items. When the rest are done or blocked, stop and say so.
2. Stay on your lane's branch. Never `git switch` to another lane's branch (git refuses anyway, because each branch is checked out in its own folder).
3. Edit only your own lane's folders. Lane C writes its `HANDOFF.md`, `ROADMAP.md` status and plan checkboxes in `yif-wt-community`, never in `yif`.
4. Ports: lane A's website runs on 3000 (`pnpm dev`); lane B's on 3010 (`pnpm dev -p 3010`; its `.env.local` already points at 3010); the community on 3200. `pnpm email` (React Email preview) uses 3001. Only lane B starts the website's throwaway database (`node scripts/start-test-db.mjs`); lane C's copy uses its own ports (plan 07 step 6).
5. Item 08 needs item 06. Lane C starts 08 only when `git log roadmap/wt-sso --oneline --grep "^item 06:"` shows a commit; until then it stops after 07. From item 08 on, the community signs in against lane B's website: run `pnpm dev -p 3010` in `yif-wt-sso` and set the community's `YIF_URL=http://localhost:3010`.
6. Merging: when lane B's items are done, it merges `roadmap/dec-2026` into its own branch, fixes any conflicts, re-runs lint, build and tests, and commits. Lane A then merges `roadmap/wt-sso`, and `roadmap/wt-community` whenever it has new commits, into `roadmap/dec-2026`, but only between items (clean working tree), then re-runs lint and build and commits. `HANDOFF.md` always keeps the receiving branch's version (`.gitattributes` sets `merge=ours`). In `ROADMAP.md` conflicts, keep the most advanced status for each row. Never merge into `main`.
7. One chat per lane at a time. Running item 02 in a second chat while lane A is on item 01 breaks both.

## Repositories

| Name | Path | Notes |
| :--- | :--- | :--- |
| yif | `c:\Users\rexed\codes\yif` | Website. This roadmap, `plans/` and `HANDOFF.md` live here for every workstream |
| yif-mobile | `c:\Users\rexed\codes\yif-mobile` | Flutter member app |
| yif-community | `c:\Users\rexed\codes\yif-community` | Created by item 07 |
| singletree | `c:\Users\rexed\codes\singletree` | Read-only source for item 07. Never modify it |

## Items

| # | Item | Repo | Source | Status | Plan |
|---|------|------|--------|--------|------|
| 01 | website-hero-icons | yif | Owner request; SEO standard §6 | in-progress (hero built, LCP 2.0 s; open: global lint errors, owner photo and rights decisions) | plans/01-website-hero-icons.md |
| 02 | website-founding-story | yif | Owner request; Content Inventory §1.1 | done (whole-repo lint errors remain in other files) | plans/02-website-founding-story.md |
| 03 | website-seo-foundation | yif | SEO standard §1–4 | done (merged and live; owner tasks open: Search Console and Bing values, sitemap submission, apex 301) | plans/03-website-seo-foundation.md |
| 04 | website-aeo-geo | yif | SEO standard §5–7 | in-progress (merged and live; open: homepage TBT check in PageSpeed Insights, FAQ JSON-LD validator, owner items) | plans/04-website-aeo-geo.md |
| 05 | mobile-go-live | yif, yif-mobile | Build Plan §7; M2 Release Checklist | planned (owner at Vercel and with the phone) | plans/05-mobile-go-live.md |
| 06 | website-community-sso | yif | Community Architecture §2, §5 | planned | plans/06-website-community-sso.md |
| 07 | community-scaffold | yif-community | Community PRD §2; Architecture §1 | planned | plans/07-community-scaffold.md |
| 08 | community-identity | yif-community | Community PRD §4.1; Architecture §2 | planned (needs 06) | plans/08-community-identity.md |
| 09 | community-spaces-feed | yif-community | Community PRD §4.2–4.3 | planned | plans/09-community-spaces-feed.md |
| 10 | community-courses-commerce | yif-community | Community PRD §4.4–4.5; Architecture §4–5 | planned | plans/10-community-courses-commerce.md |
| 11 | community-gamification | yif-community | Community PRD §4.6 | planned | plans/11-community-gamification.md |
| 12 | community-messages | yif-community | Community PRD §4.7 | planned | plans/12-community-messages.md |
| 13 | community-member-map | yif-community | Community PRD §4.8 | planned | plans/13-community-member-map.md |
| 14 | community-public-seo | yif-community | SEO standard §8; Community PRD §5 | planned | plans/14-community-public-seo.md |
| 15 | community-launch | yif-community, yif | Community PRD §7–8 | planned (owner creates cloud accounts) | plans/15-community-launch.md |
| 16 | mobile-finish-release | yif, yif-mobile | Build Plan §M8–M9 | blocked: Firebase project, Sentry DSN, Apple/Google developer accounts | plans/16-mobile-finish-release.md |
| 17 | mobile-community | yif-mobile, yif-community | Community Architecture §8 | blocked: after 15 is live | plans/17-mobile-community.md |
| 18 | website-register-then-subscribe | yif | Owner request 2026-12-07 | done (built 2026-12-08, live 2026-12-09 with 19) | plans/18-website-register-then-subscribe.md |
| 19 | website-bank-transfer | yif | Owner request 2026-12-07 | done (built 2026-12-08, live 2026-12-09, PRs #6 and #7) | plans/19-website-bank-transfer.md |

Order notes: in lane A, run 18 then 19 before the other open lane A items (owner, 2026-12-07); never release 18 without 19. 06 must be done before 08. Items 09 to 13 can run in any order after 08, but 10 before 11 (level-locked courses), and 11 before 12 (direct messages are gated by level).

## Decisions already made (do not re-ask)

**Website**
- The hero becomes a slideshow of iconic Yoruba figures: royals, historic leaders, arts and culture, and diaspora figures. No serving politicians and no clergy, so it stays non-partisan and neutral on faith.
- The current sacred-places slideshow moves to its own "Yoruba Heritage Sites" band lower on the homepage.
- Hero layout: **concept B, full-bleed portrait**, as drawn on the design canvas (desktop and phone): https://claude.ai/artifact/NNrMNeovj39Tf3PVbguPas
- About page: YIF is "the brainchild of Yoruba indigenes" worldwide. No single founder is named in the story text. All 14 founding members from the original site are listed A to Z by surname. The two known titles (Founding Chairman, Founding President/CEO) are kept as roles, and everyone else is "Founding Member".
- Spellings confirmed: Frederick Fasehun, Mobolaji Osomo, Okunade Sijuwade.
- The current Alaafin, Oba Abimbola Akeem Owoade I, is **not** a YIF patron. The late Alaafin Lamidi Adeyemi stays on the patron list, marked "Late".
- Search: build for SEO, AEO and GEO as one standard (`docs/SEO AEO GEO Standard.md`). AI crawlers are allowed.

**Community**
- Name: **YIF Community**, at **community.yifww.org**, in a new repo (`yif-community`) that starts from a copy of Singletree's code. The owner confirmed the right to reuse that code.
- Access: free to join with a YIF account. Courses are sold one by one at their listed price.
- **No course discounts at launch** (owner, 2026-12-06), but make room for them: per-course tier benefits (free or a percentage off for YIF tiers) and discount codes are built and work, with none set up, so YIF can switch them on later without code changes.
- One login: the YIF website is the only place accounts and passwords live, and the community trusts it (Architecture §2).
- First version includes everything Singletree has (feed, courses with video, certificates, live-session calendar, member directory, Q&A, notifications), plus points, levels and leaderboard, chapter spaces, direct messages and a diaspora member map.
- YIF runs all courses. Teachers are credited, and all money goes to YIF's Paystack and Stripe accounts. No revenue share.
- Course content is not ready. Build with draft (unpublished) course outlines only. Never show made-up lessons publicly.

**Membership and payments** (owner, 2026-12-07; designs: https://claude.ai/artifact/Dh65pLyUN95q8YYrQ2ZDSD)
- Registration no longer needs payment. Anyone signed in without an active, paid plan (never paid, pending or expired) is held on a full-screen "Subscribe to become a member" page. Admins and payments approvers are not held.
- Paystack's NGO onboarding is not finished. Members in Nigeria pay by bank transfer to YIF's account and send the receipt on WhatsApp. Paystack for membership stays behind a switch, off by default. Stripe outside Nigeria is unchanged.
- A limited payments approver role (`payments`), held by the owner of the WhatsApp number, approves or rejects transfers on the website and sees nothing else in admin.
- Bank details and the WhatsApp number are entered on an admin settings page (database, one migration the owner runs on production), never in code or chat.
- UN/ECOSOC Special Consultative Status was granted in **2018**, not 2019 (owner correction, 2026-12-07).

**Mobile**
- Plan the remaining app work, and design the community so it can appear inside the app later (item 17).

**Working rules** (kept here because `/execute` rewrites `HANDOFF.md` from its template)
- Commit each finished item (owner, 2026-12-06). Branches: see the lanes table; yif-mobile uses `roadmap/dec-2026` (create it from `main` the first time); yif-community uses `main` (a new repo, with no remote).
- When an item's definition of done passes, commit in every repo the item touched, with the message `item NN: <item name>` plus a short body listing the main changes. Update `HANDOFF.md` first, so it is in the commit.
- If an item ends unfinished, commit the work so far as `item NN (in progress): <what is done>`, but only if lint and build pass; otherwise leave it uncommitted and say why in `HANDOFF.md`.
- Never commit `.env*` files, secrets, `node_modules`, build output or downloaded raw datasets.
- Never push, merge into `main` or deploy without the owner's OK in the current chat. `main` on the website deploys to production.
- Never run `prisma migrate` or tests against the database in `.env.local`, and never assume which database is live. **Verified 2026-12-09: `.env.local` is NOT the database the live site uses**; Vercel's Production `DATABASE_URL` points at a different Neon host. A release once migrated the wrong one and broke every admin page and every read of `Transaction` until the owner re-ran the migration on the right one. Use a throwaway database from `node scripts/start-test-db.mjs`, and pass `DATABASE_URL` explicitly.
- Before merging code that needs a migration, the owner runs `pnpm prisma migrate status` and then `migrate deploy` with the **Vercel Production** `DATABASE_URL` (typed in the owner's own terminal, never pasted into chat; check the `Datasource` host line first). Merge only after it says all migrations are applied. Vercel builds with `next build` only, so a merge never migrates.
- Never modify `c:\Users\rexed\codes\singletree`.
- Never put secrets (keys, passwords, database URLs) in the repo, in chat, or in `HANDOFF.md`.
- On Windows, long Bash heredocs fail. Write files with the Write tool.
- pnpm 12 stops `pnpm install` with `ERR_PNPM_IGNORED_BUILDS`. Use `pnpm install --config.strict-dep-builds=false`, then `pnpm exec prisma generate` (the main folder skips the same build scripts and works).
- `flutter analyze` and Gradle builds take 10 minutes or more. Run them in the background.

## Open questions (owner)

1. Yoruba level names for gamification (item 11) need a Yoruba speaker to confirm spelling and tone marks.
2. Social profiles beyond Facebook, Instagram and X (YouTube, LinkedIn, TikTok?), and whether YIF has a Wikipedia or Wikidata entry or a UN ECOSOC NGO database page (items 03 and 04).
3. Google Search Console and Bing Webmaster Tools access for yifww.org (items 03 and 04).