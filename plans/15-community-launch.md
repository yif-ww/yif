## Item

15 — community-launch. Finish emails, guidelines and admin reporting, set up production with the owner, run the launch checks, and go live at community.yifww.org.

## Source

`docs/community/YIF Community PRD.md` §4.11, §4.12, §7, §8; `docs/community/YIF Community Architecture.md` §1 (env vars), §2.1, §5, §6. Needs the owner for cloud accounts, DNS and secrets.

## Goal

YIF Community runs in production on community.yifww.org, linked from yifww.org, with every PRD §8 launch criterion checked.

## Approach

1. **Emails** (React Email, matching `yif/emails/`): welcome, receipt (from item 10), mention and reply, DM nudge (from item 12), level-up, and a daily or weekly digest (`/api/cron/digest`, Vercel Cron, `CRON_SECRET`). Each respects `emailPrefs` and carries an unsubscribe link to the settings page.
2. **Words**: `/guidelines` (community guidelines: respect across faiths and politics; no hate, harassment, scams or partisan campaigning; how reports work), privacy, terms and course refund policy. Draft them from YIF's website privacy and terms pages plus the PRD, mark them `[DRAFT for YIF approval]`, and list them in `HANDOFF.md`. The owner must approve before launch.
3. **Admin dashboard** `/admin`: members, members active in the last 7 and 30 days, posts this week, enrolments, revenue by currency, open reports.
4. **Analytics and errors**: Vercel Web Analytics (no cookies). Sentry only if the owner provides a DSN.
5. **Production setup**, owner and Sonnet together. The owner does the account steps; Sonnet prepares exact instructions and checks:
   - Neon: a new database `yif_community` (or project) with the connection string set as `DATABASE_URL` in Vercel; run `prisma migrate deploy` from a terminal the owner controls.
   - Vercel: project `yif-community` from the repo, domain `community.yifww.org` (CNAME at the DNS host), env vars per Architecture §1, and the cron jobs.
   - Stripe: add the endpoint `https://community.yifww.org/api/webhooks/stripe` for `payment_intent.succeeded` and `payment_intent.payment_failed`, and set its secret.
   - Website (Vercel env): `COMMUNITY_URL`, `NEXT_PUBLIC_COMMUNITY_URL`, `COMMUNITY_SYNC_SECRET`; run the website's `jwks` migration (item 06) on production; deploy.
   - Seed production: spaces and chapters (owner confirms the list and leads), categories, levels (names stay "Level N" until confirmed), the four draft courses, and a pinned welcome post whose text the owner approves.
6. **Launch checks**: run every PRD §8 criterion on production with test accounts (one free, one Silver, one Gold, one admin); payments first in test mode on a preview deployment, then one small real payment per provider, refunded. Run the SEO standard's §9 checklist on production URLs and submit the community sitemap in Search Console and Bing.
7. **Soft launch**: chapter leads first for a week; fix what they find; then public announcement on yifww.org (homepage section from item 06's links) and social.

## Files likely touched

`emails/*`, `app/api/cron/digest/route.ts`, `vercel.ts` or `vercel.json`, `app/guidelines`, legal pages, `app/admin/page.tsx`, `prisma/seed.ts` (production-safe seed), `README.md` (deploy section), `docs/Community Release Checklist.md` (new, in both repos).

## Out of scope

Paid advertising, the mobile app (item 17).

## Definition of done

- [ ] community.yifww.org serves the site over HTTPS, and yifww.org shows the Community link.
- [ ] Every PRD §8 box is ticked on production with a date.
- [ ] Legal texts and guidelines are approved by the owner (recorded in `HANDOFF.md`).
- [ ] Both sitemaps are submitted.
