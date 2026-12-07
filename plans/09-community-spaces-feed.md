## Item

09 — community-spaces-feed. Chapter and topic spaces, a richer feed, search and moderation.

## Source

`docs/community/YIF Community PRD.md` §4.2, §4.3, §4.11 (feed notifications), `docs/community/YIF Community Architecture.md` §3 (Spaces and feed), §6, §9.

## Goal

Members join chapters, post in the global space or a chapter, use categories, polls, images, YouTube links and @mentions, search everything, and can report anything. Admins and chapter leads have a working moderation queue.

## Approach

1. **Models and migration**: `Space`, `SpaceMember`, `Category`, the new `Post` fields, `Poll`, `PollOption`, `PollVote`, `Mention`, `SavedPost`, `Report`, and the `tsvector` column with a GIN index (raw SQL in the migration). Backfill existing posts into the global space.
2. **Seed spaces**: "YIF Worldwide" (global) plus chapters from the website's diaspora list (`yif/components/about/DiasporaSection.tsx`: UK, USA, Brazil, China, France, Austria, Ireland, Portugal, Uganda and the rest it lists) and Nigeria. Categories: General, Introductions, Wins, Questions, Events, Announcements (Announcements is admin-only for posting).
3. **Pages**: `/app` (home feed: global plus joined spaces, with a "Latest" or "Top this week" sort and a category filter), `/app/s/[slug]` (space feed, about, leads, members, join and leave), `/app/spaces` (browse and join). Chapter suggestion from the member's country on onboarding.
4. **Composer**: title (optional), a small rich-text editor (bold, italic, lists, links; the website's Tiptap setup and `lib/tiptap-html.ts` sanitiser approach, server-side allowlist), up to 4 images (Cloudinary signed upload, at most 8 MB each), a YouTube URL rendered as a privacy-friendly embed (`youtube-nocookie.com`, loads on click), polls (2 to 6 options, an optional closing date), and @mention autocomplete (members). A mention creates a `Mention` and a notification.
5. **Post and comment features**: pin (admin or space lead), edit (author, shows "edited"), delete (author or moderator), save, copy link, like (existing), comment with one level of replies (existing). Keep `commentCount` updated in the same transaction.
6. **Search** `/app/search?q=`: posts, comments (through their post), courses and members using `websearch_to_tsquery`, grouped results, respecting removed and hidden content.
7. **Moderation**: report (post, comment, member) with a reason list; queue `/admin/reports` (admins see all; leads see their space's); actions: hide, remove, dismiss, mute member (1, 7 or 30 days), ban member; the reporter gets a neutral notification when the report is handled. Rate limits (Architecture §9): 10 posts an hour, 60 comments an hour, 5 an hour and no links at level 1 (check `User.level` once item 11 lands; until then treat everyone as level 1 for links, except paid members and admins).
8. **Posting rules**: `canPost` from item 08 (verified email or paid member), not muted or banned, a member of the space (the global space is open to all).
9. **Notifications**: reply, mention and "new post in your chapter" (that one in the digest only). Email preferences in `/app/settings/notifications`; the digest itself is built in item 15.
10. **Calendar** (PRD §4.9): extend `Event` with `spaceId?`, `slug`, `description`, `durationMinutes` and `isPublic`. Chapter leads create events in their space; admins create global ones. Times shown in the viewer's time zone (`Intl.DateTimeFormat`), an "Add to calendar" `.ics` download, the meeting link shown only to members who RSVP'd, and replays (existing). A chapter filter on `/app/calendar`.
11. **Ask YIF** (PRD §4.10): rename "Ask" to "Ask YIF" everywhere; add `publicSlug`, `publishedAt` and `askerConsent` to `Question` (an "OK to publish my question anonymously or with my name" choice when asking); an admin "Promote to public answer" action that sets the slug (public pages come in item 14).
12. **Tests**: unit tests for the sanitiser allowlist and mention parsing; integration tests for posting permissions, report flow and search ranking basics.

## Files likely touched

`prisma/schema.prisma`, migrations, `prisma/seed.ts`, `app/app/page.tsx`, `app/app/s/[slug]/**` (new), `app/app/spaces/**` (new), `app/app/search/**` (new), `app/app/posts/**`, `app/admin/reports/**` (new), `app/admin/spaces/**` (new), `components/member-app/{post-composer,post-card,community-feed,comment-thread}.tsx`, `lib/queries.ts`, `lib/sanitize.ts` (new), `lib/rate-limit.ts` (new), `lib/notifications.ts`.

## Out of scope

Points and levels (11), direct messages (12), the map (13), public chapter pages (14).

## Definition of done

- [ ] A member joins a chapter, posts with an image, poll and mention; the mentioned member is notified; the post appears in the chapter feed and the home feed.
- [ ] Search finds the post by a word in its body.
- [ ] A reported comment appears in the lead's queue, and hiding it removes it from feeds and search.
- [ ] An unverified free member cannot post (clear message shown).
- [ ] A chapter lead creates a chapter event; a member in another time zone sees their local time and can download the `.ics`.
- [ ] An admin promotes an answered question; it gets a slug and keeps the asker anonymous unless they consented.
- [ ] Tests, `pnpm lint` and `pnpm build` pass; checked at 390 px.
