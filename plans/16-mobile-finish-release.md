## Item

16 — mobile-finish-release. Push notifications, crash reporting, sponsor placements (M8), hardening and store release (M9).

## Source

`docs/YIF Member App Build Plan.md` §3 (M8, M9), §6, §7; `docs/YIF Member App PRD.md` §11.5 (sponsorship acceptance criteria); `docs/mobile-api-contract.md`.

**Blocked until YIF provides:** a Firebase project (owner access for push), a Sentry DSN (crash reporting), Apple and Google developer accounts in YIF's name, and a Mac or a Codemagic account for iOS. Parts can start as soon as their own dependency arrives: set this item to `planned` and note which parts in `HANDOFF.md`.

## Goal

Members get push notifications, crashes are reported, YIF can sell and run sponsor placements safely, and the app is in Google Play and the App Store after a pilot event.

## Approach

1. **Push sending** (website): when `lib/mobile-api/notifications.ts` creates a notification, send it through the FCM HTTP v1 API to the user's `DeviceToken`s (service-account JSON in an env var, never in the repo). Remove tokens FCM reports as invalid. The app already registers tokens; add the Firebase config files to `yif-mobile` (`google-services.json`, `GoogleService-Info.plist`) and handle taps (open the inbox item).
2. **Sentry** in the app (`sentry_flutter`, DSN through `--dart-define`), with no personal data in events.
3. **Sponsor placements (M8)**, per the build plan: website admin for sponsors and placements with approval by a second admin, an immediate stop button, and a downloadable report; `GET /api/mobile/v1/placements` and `POST /api/mobile/v1/placements/stats` (daily totals, no member ids); in the app, the Home partner card and "Presented by" line, with a YIF promotion when nothing is booked; images load in the background. Acceptance: PRD §11.5.
4. **Hardening (M9)**: test on a low-cost Android phone and a throttled network; security review of every mobile route (user and role checked on the server); timed re-lock decision from the M3 notes (ask the owner); offline image caching (M3 decision deferred it).
5. **Store release**: listings (Yoruba-themed screenshots from the goldens), privacy details, the Google Play data safety and ads declaration (sponsor content), reviewer notes and a demo account, signing keys owned and backed up by YIF (`RELEASING.md`), iOS build via Codemagic.
6. **Pilot** at one YIF event using door check-in, then a phased public release (Play: 10%, 50%, 100%).

## Files likely touched

Website: `lib/mobile-api/notifications.ts`, `lib/push.ts` (new), `app/api/mobile/v1/placements/**` (new), `app/admin/sponsors/**` (new), `prisma/schema.prisma` (sponsor models), docs. App: `lib/features/sponsors/**`, `lib/main.dart`, `pubspec.yaml`, `android/`, `ios/`, `RELEASING.md`.

## Out of scope

The community inside the app (item 17).

## Definition of done

- [ ] A test notification reaches a real phone and opens the right inbox item.
- [ ] A forced test crash appears in Sentry with no personal data.
- [ ] PRD §11.5 sponsorship acceptance criteria pass.
- [ ] The build plan's §7 launch checklist is fully ticked.
- [ ] The app is live in both stores after the pilot.
