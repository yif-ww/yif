## Item

08 — community-identity. Replace Singletree's own accounts with the YIF login; mirror users locally; onboarding and profiles.

## Source

`docs/community/YIF Community PRD.md` §3 and §4.1, `docs/community/YIF Community Architecture.md` §2.2–2.4 and §3 (`User`). Needs item 06 done in the website.

## Goal

A person signed in on the website is signed in on the community with no second login, with their YIF tier showing. Visitors join through the website's free sign-up and come straight back. Signing out of either signs out of both.

## Approach

1. **Remove local auth**: Better Auth, `app/api/auth/**`, the login, forgot-password and reset-password pages and forms, `lib/auth*.ts`, and the `Session`, `Account` and `Verification` models. `/login` redirects to `${YIF_URL}/login?redirect=…`.
2. **`lib/yif-session.ts`** exactly as in Architecture §2.2 (cookie names, `yifc_t`, token exchange, `jose` verification with a cached remote JWKS, the "no cookie means signed out" rule, React `cache()`). Export `getViewer()` (nullable) and `requireViewer()` (redirects).
3. **`proxy.ts`**: protect `/app/*` and `/admin/*` (redirect with the full return URL).
4. **`User` mirror** (Architecture §3): upsert from the claims at most once a minute; set `claimsSyncedAt`. Helpers `isPaidMember(user)` and `canPost(user)` per §2.2. Roles per §2.3.
5. **Onboarding** (PRD §4.1): the existing privacy gate re-worded for YIF (community guidelines, privacy, terms); then a profile step (headline, city and country, map opt-in left off, interests); then the existing onboarding checklist, updated to: introduce yourself, join a chapter, start a course, RSVP to a session. Chapter steps can link to placeholder pages until item 09.
6. **Profiles**: name and photo from YIF (link to the website's settings page to change them), headline, bio, city and country, tier badge ("Gold Member"), and a "Verified YIF member" mark for paid members. Update `components/member-app/*` and `app/app/me/**` and `app/app/members/**`.
7. **Verify-email banner** for members who cannot post yet (§2.2), with a button that calls the website's send-verification endpoint and then tells them to check their email.
8. **Sign out and join**: `/signout` route, and the "Join free" and "Sign in" buttons on public pages (§2.2).
9. **Internal deletion endpoint** `app/api/internal/user-deleted/route.ts` (Architecture §2.4: HMAC and timestamp check, then cleanup). Unit-test the signature check.
10. **Tests**: unit tests for JWT verification against a locally generated JWKS (`jose` `generateKeyPair`), cookie-name handling, `canPost`, and the HMAC check. Manual end-to-end with the website on 3000 and the community on 3200: sign in on 3000 and open 3200; sign up from 3200 and come back; sign out on each side.

## Files likely touched

`lib/yif-session.ts` (new), `lib/viewer.ts` (new), `proxy.ts`, `app/app/layout.tsx`, `app/admin/layout.tsx`, `app/login/**` (redirect), `app/signout/route.ts` (new), `app/api/internal/user-deleted/route.ts` (new), `components/member-app/*`, `app/app/me/**`, `app/app/members/**`, `prisma/schema.prisma`, migration, `package.json` (add `jose`, remove `better-auth`).

## Out of scope

Spaces (09), payments (10), points (11).

## Definition of done

- [ ] The step 10 manual end-to-end passes, including a paid member seeing their tier badge.
- [ ] No route in `/app` or `/admin` is reachable without a valid YIF session (check with `curl`).
- [ ] Deleting a test user on the website clears their profile, messages and map data in the community.
- [ ] Unit tests, `pnpm lint` and `pnpm build` pass.
