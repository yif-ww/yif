## Item

11 — community-gamification. Points, nine levels with Yoruba names, leaderboards and level unlocks.

## Source

`docs/community/YIF Community PRD.md` §4.6, `docs/community/YIF Community Architecture.md` §3 (Gamification).

## Goal

Members earn points when others like their posts and comments, level up through nine named levels, see weekly, monthly and all-time leaderboards (global and per chapter), and unlock level-gated courses, direct messages and links.

## Approach

1. **Models and migration**: `PointEvent`, `Level`, and `User.points` and `User.level`. Seed `Level` with the PRD thresholds (0, 10, 30, 75, 160, 400, 1,000, 2,500, 6,000) and names. Store names with proper Yoruba characters (UTF-8, NFC-normalised). Add a `Setting` `level_names_confirmed` = false; while false, the UI shows "Level N" with the Yoruba name only in the admin preview (PRD §4.6: a Yoruba speaker must confirm first).
2. **Awarding** in `lib/points.ts`, called inside the same database transaction as the like or unlike: like → `PointEvent` +1 (unique on reason, source and actor, so double-clicks do nothing); unlike → delete that event; no self-likes; at most 10 points a day from one liker to one author (count that day's events). After each change, recompute `points` and `level`; on level up, a notification ("You reached level 4 · Aláápọn") and an email if enabled.
3. **Backfill**: one script turns existing `PostLike` and `CommentLike` rows into `PointEvent`s (idempotent).
4. **UI**: a level badge on avatars (small number ring) in the feed, comments, member list and profile; profile shows points, level name, and progress to the next level; `/app/leaderboard` (7 days, 30 days, all time; global or a chapter filter; top 10 plus "your rank"); `/levels` public explainer page (built here, linked in item 14). Respect `prefers-reduced-motion` on any level-up animation.
5. **Unlocks**: `resolveAccess` uses `User.level` for LEVEL courses; links allowed in posts from level 2; direct messages from level 2 (enforced in item 12, expose `canStartDm(user)` here).
6. **Admin**: `/admin/levels` to edit thresholds and names and toggle `level_names_confirmed`; manual adjustment (`ADMIN_ADJUST` event with a required note); recompute-all button.
7. **Tests**: unit tests for level calculation and the daily cap; integration tests for like/unlike idempotency and concurrent likes.

## Files likely touched

`prisma/schema.prisma`, migration, `prisma/seed.ts`, `lib/points.ts` (new), `lib/levels.ts` (new), like actions in `app/app/actions.ts`, `components/member-app/*` (avatar badge), `app/app/leaderboard/**` (new), `app/app/me/**`, `app/levels/page.tsx` (new), `app/admin/levels/**` (new), `scripts/backfill-points.ts` (new), `tests/**`.

## Out of scope

Points for other actions (posting, course completion). Badges and achievements.

## Definition of done

- [ ] Liking gives +1; unliking removes it; a self-like gives nothing; the 11th like in a day from one person to one author gives nothing.
- [ ] Crossing a threshold changes the level and sends one notification.
- [ ] Leaderboards show the right ranks for the three periods and per chapter.
- [ ] A LEVEL course opens at its level.
- [ ] Tests, `pnpm lint` and `pnpm build` pass.
