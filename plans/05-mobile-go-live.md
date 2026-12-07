## Item

05 — mobile-go-live. Make the live site serve everything the member app needs, run the release checks, and put the release build on the owner's phone.

## Source

`docs/M2 Release Checklist.md` §2–4 and §6, `docs/YIF Member App Build Plan.md` §7 and §9, memory notes on the phone install. Needs the owner present: Vercel dashboard access, payment dashboards, and the itel phone over USB.

## Goal

`GET https://www.yifww.org/api/mobile/v1/keys` returns a key, every live check in the release checklist is ticked with a date, and the release APK is installed and smoke-tested on the owner's phone against the live site.

## Approach

1. **Find what is already deployed.** On 2026-12-06 the mobile API was live (routes answered in the app's format) but `/keys` answered 503 `QR_SIGNING_UNAVAILABLE`. Ask the owner whether checklist §2 (backup, capacity values, approve-builds) and §3 step 1 (migrations) were done. If unsure, the owner runs `pnpm prisma migrate status` against production themselves (read-only). Sonnet never runs Prisma against production.
2. **QR signing key** (checklist §3 step 2). **The owner** runs `pnpm qr:keygen` in their own terminal, adds `QR_SIGNING_KEY_ID` and `QR_SIGNING_PRIVATE_KEY` to Vercel (Production), backs up the private key in a password manager, and redeploys. The private key must never be pasted into the chat. Then check that `curl https://www.yifww.org/api/mobile/v1/keys` returns 200 with one key.
3. **Webhooks** (checklist §3 steps 4 and 5): the owner confirms the Paystack webhook URL is set for live and test mode, and that the Stripe webhook is registered.
4. **Live checks** (checklist §4): walk through each box with the owner. Do the test-key runs on a Vercel preview deployment that has test keys, then a single small real payment on production for each provider, refunded afterwards from the dashboard. Tick each box with the date in the checklist.
5. **Release build and install** (from `yif-mobile`, in the background, slow): `flutter build apk --release --split-per-abi --dart-define-from-file=config/production.json`, then `adb install -r` the `arm64-v8a` APK (or `armeabi-v7a` if the itel needs it). Smoke test: sign in, card QR, ticket, renewal screen, inbox, news, offline card in airplane mode, door check-in with an organizer account.
6. **Tone-mark bug.** Check whether grave accents on under-dot letters (ọ̀, ẹ̀) render correctly in DM Sans body text on the phone. If not, test with Impeller on and off (the debug manifest has `EnableImpeller=false`). If Impeller is the cause, carry the setting into the release manifest; otherwise put Noto Sans ahead of DM Sans in the fallback order for those runs. Record the result in the build plan's progress log.
7. **Docs.** Update `yif-mobile/README.md` "Status" (it still says M1) to M0–M7 complete and live. Add a progress-log entry to `docs/YIF Member App Build Plan.md`.

## Files likely touched

`docs/M2 Release Checklist.md` (ticks), `docs/YIF Member App Build Plan.md` (progress log), `yif-mobile/README.md`, possibly `yif-mobile/android/app/src/main/AndroidManifest.xml` or `lib/core/theme/typography.dart` (step 6).

## Out of scope

Push notifications, Sentry, sponsor placements, store release (item 16).

## Definition of done

- [ ] `/api/mobile/v1/keys` returns 200 on production.
- [ ] Every box in checklist §4 is ticked with a date, or has a written reason why not.
- [ ] The release APK runs on the owner's phone against production, and the smoke test passes.
- [ ] The tone-mark bug is fixed or documented with evidence.
- [ ] The README and the progress log are updated.
