## Item

18 — website-register-then-subscribe. Anyone can create an account without paying; anyone signed in without an active, paid plan is held on a full-screen "Subscribe to become a member" page until they pay.

## Source

Owner request, 2026-12-07 (planning chat, Opus). Designs approved on the canvas: https://claude.ai/artifact/Dh65pLyUN95q8YYrQ2ZDSD (boards "Step 1: create your account" and "Subscribe screen"; use the option the owner picked, recorded in `HANDOFF.md`; if none is recorded, option A). PRD §Membership is superseded on this point: payment no longer blocks registration.

## Decisions (owner, do not re-ask)

- Registration asks only for account details: full name, email, password, phone, country, state or region, city or district. No tier, no payment.
- "Locked" = signed in, not admin, not payments approver, and no plan that is ACTIVE with `expiresAt` in the future. Never-paid, PENDING and **expired** members are all locked. SUSPENDED members see a "suspended, contact us" version of the page, with no plans.
- Locked people see only `/subscribe` (plus sign out). The public website stays open to everyone.
- Release together with item 19, never alone: Paystack is not onboarded, so this item by itself would leave Nigerians unable to pay.

## Approach

0. **Own test database ports.** Lane B uses 51313–51315. Let `scripts/start-test-db.mjs` read an optional `TEST_DB_PORT_BASE` (default 51313; the database uses base+1, the shadow database base+2). Lane A runs `TEST_DB_PORT_BASE=51333 node scripts/start-test-db.mjs` and passes `DATABASE_URL` explicitly. Never use `.env.local`, which is production.
1. **Access rule.** New `lib/membership-access.ts`. A pure `hasActivePlan(member, now)` (ACTIVE and `expiresAt > now`) and `accessFor(role, member, now)` returning `"admin" | "approver" | "member" | "suspended" | "locked"`. Role names live in new `lib/roles.ts`: `ADMIN = "admin"`, `PAYMENTS_APPROVER = "payments"`. `requireMemberAccess()` (server): no session → `/login`; admin → `/admin/dashboard`; approver → `/staff/payments` (item 19); locked or suspended → `/subscribe`; returns session and member. Unit-test every branch in `tests/unit/membership-access.test.ts`.
2. **Gate every portal page.** Call `requireMemberAccess()` first in each page under `app/(auth)/dashboard/` (overview, membership, tickets, donations, scholarship, directory, settings) and in every server action there. Add `/subscribe` to the `proxy.ts` matcher and cookie check. Don't gate from the client layout.
3. **Registration.** Rewrite `app/(public)/membership/apply` to the canvas "Step 1" form. Use a new server action `registerAccount` with a Zod schema: `auth.api.signUpEmail`, then save the profile fields and continent as today, create no `Member` row, then redirect to `/subscribe`, carrying the `?tier=` query string through. Signed-in visitors are redirected to `/subscribe`, or to `/dashboard` if they are members. Keep the URL, its metadata and its sitemap entry. "Become a member" links stay as they are.
4. **Subscribe page.** New `app/(auth)/subscribe/page.tsx`, outside the dashboard shell, built to the approved canvas board for desktop and phone. It shows the banner copy as drawn, the plans from `getActiveTiers()`, the method choice and the total. Plans are real radio inputs. Currency: NGN when `user.country === "Nigeria"`, otherwise a USD, GBP or EUR picker (USD by default). States:
   - no active tiers: "Membership plans are being set up", with the contact page and phone from `lib/org-facts.ts`
   - SUSPENDED
   - a pending bank transfer, handled in item 19
5. **Payment action.** Move the checkout code out of the old apply action into `app/(auth)/subscribe/actions.ts`, as `startMembershipPayment(tierSlug, currency)`. Keep the Paystack (NGN) and Stripe (other currencies) branches exactly as they are today. Use `paymentType` `"membership_renewal"` when the member's current tier is chosen again and they had an `expiresAt`; otherwise use `"membership"`. Upsert `Member` as PENDING only when no row exists; for renewals, keep the existing row's tier and number.
6. **Membership page.** In `app/(auth)/dashboard/membership/page.tsx`, replace the hard-coded `TIERS` list (Silver, Gold, Diamond and Platinum at ₦5,000 to ₦20,000) with database tiers and prices.
7. **Login.** In `_LoginForm.tsx`, members go to `/dashboard`, which redirects locked users. Approvers go to `/staff/payments`.
8. **Checks.** Add integration test `tests/integration/register-subscribe.test.mts` on the throwaway database: register, then locked; `fulfilTransaction`, then member; expire, then locked. Then run `pnpm test`, `pnpm lint` on the changed files, and `pnpm build`. Do a manual pass at 390 px and 1440 px against the canvas.

## Files likely touched

`lib/membership-access.ts`, `lib/roles.ts`, `proxy.ts`, `app/(public)/membership/apply/*`, `app/(auth)/subscribe/*`, `app/(auth)/dashboard/**/page.tsx` and `actions.ts`, `app/(auth)/login/_LoginForm.tsx`, tests.

## Out of scope

Bank transfer, the Paystack switch, the approver role and payment settings (item 19). The Flutter app: its API already refuses checkout without a member row ("Please finish joining on the website first").

## Definition of done

- [x] A new visitor can create an account without paying and lands on `/subscribe`.
- [x] A locked user who opens any `/dashboard` URL is sent to `/subscribe`; an active member is not; an admin goes to `/admin`.
- [x] An expired member is locked and can renew from `/subscribe`.
- [x] With zero tiers, `/subscribe` explains it and links to contact.
- [x] The membership page shows database tiers, not hard-coded ones.
- [x] Unit and integration tests pass; build passes; changed files lint clean.

## Notes from the build (2026-12-08)

- Owner chose subscribe layout **option B**.
- Added Better Auth's `nextCookies` plugin: without it a new registrant was not signed in.
- The server guard is in `lib/require-member-access.ts`, so the pure rules stay unit-testable.
- An approver who has also paid keeps the member portal.
- Renew and upgrade on the membership page now open `/subscribe?change=<plan>`, so there is one payment screen.
