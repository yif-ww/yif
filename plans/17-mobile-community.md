## Item

17 — mobile-community. Bring YIF Community into the member app: feed, my courses, messages and notifications.

## Source

`docs/community/YIF Community Architecture.md` §8; `docs/community/YIF Community PRD.md` §4. **Blocked until item 15 is live** and the owner wants it (the first-version community is web only).

## Goal

Members use the community from the YIF app with the account they already signed in with: read and write posts, watch their courses, message members and get community notifications.

## Approach

1. **Auth bridge**: the app calls `GET ${YIF_URL}/api/auth/token` with `Authorization: Bearer <website session token>` to get the 15-minute community JWT, refreshes it before expiry, and sends it to the community as `Authorization: Bearer <JWT>`. The community accepts the bearer JWT in `lib/yif-session.ts` alongside the cookie path.
2. **Community mobile API** `app/api/mobile/v1/*` in `yif-community`, reusing the `lib/` services: feed (paged), post detail, create post and comment, like, spaces, my courses and lessons (signed video URLs), conversations and messages (polling), notifications, profile. Document it in `docs/community-mobile-api.md` in the same style as the website's `docs/mobile-api-contract.md`.
3. **App**: a new "Community" tab (feed, spaces, post composer), "My courses" with the lesson player (video through the existing in-app browser or a video player package; transcripts), messages, and community items in the inbox. Buying courses opens the community checkout in the in-app browser and polls, the same pattern as renewals (build plan M4 decision).
4. **Offline**: cache the last feed page and enrolled course outlines (the existing JSON cache), not videos.
5. **Tests**: repository tests with the fake API (the existing `test/support/fake_api.dart` pattern), goldens for the new screens, and live tests against a local community on port 3200.

## Files likely touched

Community: `app/api/mobile/v1/**` (new), `lib/yif-session.ts`, `docs/community-mobile-api.md` (new). App: `lib/features/community/**` (new), `lib/app/router.dart`, `lib/app/shell.dart`, `lib/l10n/app_en.arb`, `test/**`.

## Out of scope

Offline video downloads, in-app purchase through the stores (course sales stay on the web checkout, which also keeps them outside app-store fees; confirm store rules for digital content at the time, as Apple's rules on external purchase links change).

## Definition of done

- [ ] A member signed in to the app sees the community feed, posts, comments and likes without signing in again.
- [ ] An enrolled course plays in the app.
- [ ] Messages send and arrive (polling).
- [ ] App tests and goldens pass, and the release build passes the smoke test on the owner's phone.
