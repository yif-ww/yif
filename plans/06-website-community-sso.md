## Item

06 — website-community-sso. Website changes that let one YIF account work on community.yifww.org, plus payment relays and links.

## Source

`docs/community/YIF Community Architecture.md` §2.1, §2.4, §5. Better Auth 1.6.8 in `node_modules/better-auth` (the `jwt` plugin and `advanced.crossSubDomainCookies` both exist; read their `.d.mts` types before coding).

## Goal

A signed-in website user can get a short-lived JWT carrying their membership; visitors can create a free account and come back to the community; login, signup and logout return safely to the community; community payment events never touch website fulfilment; and the site links to the community.

## Approach

1. **Cross-subdomain cookie** in `lib/auth.ts` (Architecture §2.1 step 1). On only when the auth URL's host ends in `yifww.org`.
2. **JWT plugin** (§2.1 step 2): issuer from `BETTER_AUTH_URL`, audience `yif-community`, expiry `15m`, and `definePayload` building the claims shape in §2.1 from `User`, `Member` and `MembershipTier`. Add the `jwks` model to `prisma/schema.prisma` as the plugin's schema requires (see `node_modules/better-auth/dist/plugins/jwt/schema.mjs`), and create the migration with `prisma migrate dev` against a **throwaway** database only (`node scripts/start-test-db.mjs`). Production migration is an owner step at release.
3. **Free sign-up** `app/(auth)/signup/` (§2.1 step 3): name, email, password, country (reuse the location picker used in membership apply), Zod validation, rate limited (`/sign-up/email` is already limited). Configure Better Auth `emailVerification` (`sendOnSignUp: true`, **without** `requireEmailVerification`) with a new `emails/VerifyEmail.tsx` in the redesigned email style. The signup page links to /membership ("Want member benefits? Become a paid member").
4. **Safe redirects** `lib/safe-redirect.ts` (§2.1 step 4) with unit tests (relative OK; `//evil` rejected; `https://community.yifww.org/x` OK; `https://evil.com` rejected; `javascript:` rejected). Use it in `_LoginForm.tsx` (today it always pushes `/dashboard` or `/admin/dashboard`), signup and logout.
5. **`/logout` route** (§2.1 step 5), using the `Sec-Fetch-Site` rule and the POST fallback.
6. **trustedOrigins** += `COMMUNITY_URL`.
7. **Paystack relay** in `app/api/paystack/webhook/route.ts`: after the signature check and before any fulfilment, if `data.metadata.app === "community"`, POST the raw body with the same `x-paystack-signature` and `content-type` to `${COMMUNITY_URL}/api/webhooks/paystack` (10-second timeout). Answer 200 if the community answered 2xx, else 500. If `COMMUNITY_URL` is unset, answer 500 and log. Integration test with a fake community server.
8. **Stripe guard** in `app/api/stripe/webhook/route.ts`: acknowledge (200) and skip any event whose object's `metadata.app === "community"`.
9. **Account deletion sync** (§2.4): after `lib/mobile-api/account-deletion.ts` anonymises a user, call `POST ${COMMUNITY_URL}/api/internal/user-deleted` with the HMAC headers. Fire-and-forget with one retry; log failures. Skip when `COMMUNITY_URL` is unset.
10. **Public tier list** `GET /api/public/membership-tiers`: active tiers as `[{ slug, name, sortOrder }]`, no prices, cached for an hour, CORS allowed for `COMMUNITY_URL`. The community admin uses it to set course tier benefits (item 10).
11. **Links**: when `NEXT_PUBLIC_COMMUNITY_URL` is set, add "Community" to `Navbar.tsx` (desktop and mobile) and `Footer.tsx`, and a "Join the YIF Community" card on `/dashboard`. Hidden when unset, so this can ship before the community is live.
12. **Docs**: add the new env vars to `docs/M2 Release Checklist.md` §6 (or a new `docs/Community Release Checklist.md`) with the production steps: migrate `jwks`, set env vars, deploy.

## Files likely touched

`lib/auth.ts`, `lib/auth-client.ts`, `lib/safe-redirect.ts` (new), `prisma/schema.prisma`, a new migration, `app/(auth)/signup/*` (new), `app/(auth)/login/_LoginForm.tsx`, `app/logout/route.ts` (new), `emails/VerifyEmail.tsx` (new), `lib/send-email.ts`, `app/api/paystack/webhook/route.ts`, `app/api/stripe/webhook/route.ts`, `lib/mobile-api/account-deletion.ts`, `components/layout/Navbar.tsx`, `components/layout/Footer.tsx`, `app/(auth)/dashboard/page.tsx`, `tests/unit/*`, `tests/integration/*`.

## Out of scope

Everything in the community repo (items 07 and 08).

## Definition of done

- [ ] Locally, signed in on `localhost:3000`: `GET /api/auth/token` returns a JWT whose claims match §2.1 for a free user and for a paid member; `GET /api/auth/jwks` serves the key.
- [ ] Sign-up creates a free account and sends a verification email; login with `?redirect=http://localhost:3200/app` lands there; open-redirect tests pass.
- [ ] The relay integration test passes, and the website never fulfils a community reference.
- [ ] All existing unit and integration tests still pass (`pnpm test`, then `pnpm test:integration` on a fresh throwaway database).
- [ ] `pnpm lint` and `pnpm build` pass.
