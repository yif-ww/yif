## Item

12 — community-messages. One-to-one direct messages with privacy settings, blocking, reporting and email nudges.

## Source

`docs/community/YIF Community PRD.md` §4.7, `docs/community/YIF Community Architecture.md` §3 (Messages), §7, §9.

## Goal

Members can message each other privately within the rules (level 2 or above to start a conversation, unless an exception applies), see unread counts, block and report, and receive an email when a message is unread for 15 minutes.

## Approach

1. **Models and migration**: `Conversation`, `ConversationMember`, `Message`, `Block`, and `User.dmPolicy`.
2. **Rules** in `lib/dm-rules.ts` (unit-tested): `canMessage(sender, recipient)` is false if either has blocked the other, the recipient's policy is `NOBODY`, or (`MY_CHAPTERS` and they share no chapter), or the sender is muted or banned or cannot post (item 08). Starting a **new** conversation also requires sender level ≥ 2, unless the recipient is an admin or chapter lead, or the recipient has already messaged the sender. One conversation per pair (find or create).
3. **Pages**: `/app/messages` (list with last message, unread dot, search by name) and `/app/messages/[id]` (thread; text up to 4,000 characters; one image per message via Cloudinary signed upload; links detected; no HTML). A "Message" button on member profiles shows the reason when it is disabled ("Reach level 2 to start conversations").
4. **Delivery**: polling per Architecture §7 (thread every 4 s while visible; unread badge every 30 s while the tab is visible; stop when hidden). Route handlers check that the viewer belongs to the conversation on every request. Cursor-based paging for history.
5. **Safety**: block and unblock (from the profile and the thread); report a message (stores the message and up to 10 messages before it as the report snapshot; goes to the admin queue from item 09); hide a conversation; rate limits of 20 new conversations a day and 300 messages a day; level 1 cannot send links.
6. **Email nudge**: a Vercel Cron route `/api/cron/dm-nudge` every 15 minutes emails members with messages unread for 15 minutes or more, once per conversation until they read it, when `emailPrefs.dm` is on.
7. **Privacy**: the privacy policy placeholder gains a line saying admins do not read messages unless one is reported. Settings page: who can message me.
8. **Tests**: unit tests for `canMessage`; integration tests for the access check on the thread route (a non-member gets 404) and blocking.

## Files likely touched

`prisma/schema.prisma`, migration, `lib/dm-rules.ts` (new), `lib/messages.ts` (new), `app/app/messages/**` (new), `app/api/messages/**` (new), `app/api/cron/dm-nudge/route.ts` (new), `vercel.json` or `vercel.ts` (cron), `app/app/members/[memberId]/page.tsx`, `app/app/settings/**`, `emails/*`, `tests/**`.

## Out of scope

Group chats, typing indicators, read receipts beyond "unread", realtime sockets.

## Definition of done

- [ ] A level 1 member cannot start a conversation, but can reply to an admin's message.
- [ ] Blocking stops messages both ways; `NOBODY` and `MY_CHAPTERS` work.
- [ ] A reported message appears in the admin queue with its context.
- [ ] Someone who is not a member of a thread gets 404 from its route.
- [ ] Tests, `pnpm lint` and `pnpm build` pass; checked at 390 px.
