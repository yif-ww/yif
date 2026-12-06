# YIF Community: Architecture

**Read with:** `docs/community/YIF Community PRD.md`
**Written:** 2026-12-06. Every decision here is final for the first version unless the owner changes it.

---

## 1. Repo, stack and environments

- **Repo** `c:\Users\rexed\codes\yif-community`, started from a copy of Singletree's working tree (no git history). Next.js 16 App Router, React 19.2, TypeScript strict, Tailwind v4, Prisma 7 with the Neon adapter, Cloudinary, Resend, Stripe; plus Paystack (REST through a small server-only client, as in the website's `lib/paystack.ts`) and `jose` for JWT verification. pnpm.
- **Separate database** (its own Neon database, `yif_community`). The community never connects to the website's database.
- **Ports in development:** website `http://localhost:3000`, community `http://localhost:3200` (`next dev -p 3200`). Browsers share cookies across ports on `localhost`, so the shared login works locally with no extra setup.
- **Production:** Vercel project `yif-community`, domain `community.yifww.org`.

**Environment variables (community)**

| Name | Purpose |
| :--- | :--- |
| `YIF_URL` | Website origin: `https://www.yifww.org` (dev `http://localhost:3000`) |
| `COMMUNITY_URL` | Own origin: `https://community.yifww.org` (dev `http://localhost:3200`) |
| `DATABASE_URL` | Community database |
| `COMMUNITY_SYNC_SECRET` | HMAC secret shared with the website for internal calls (§2.5) |
| `PAYSTACK_SECRET_KEY` | The same Paystack account as the website |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | The same Stripe account; the community's own webhook endpoint and secret |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe Elements |
| `CLOUDINARY_*` | YIF's Cloudinary (the same account as the website, folder `community/`) |
| `RESEND_API_KEY`, `EMAIL_FROM` | `YIF Community <community@yifww.org>` |
| `ADMIN_EMAILS` | Comma-separated bootstrap admins |

**New on the website:** `COMMUNITY_URL`, `NEXT_PUBLIC_COMMUNITY_URL` (shows the nav link when set), `COMMUNITY_SYNC_SECRET`.

## 2. One YIF login

The website is the only identity provider. Passwords, sign-up, password reset and email verification all stay on yifww.org. The community holds no passwords.

### 2.1 Website side (roadmap item 06)

1. **Cross-subdomain session cookie.** In `lib/auth.ts`, set `advanced.crossSubDomainCookies = { enabled: true, domain: "yifww.org" }` only when `BETTER_AUTH_URL`'s host ends in `yifww.org`. Locally it stays off (ports already share cookies). Existing sessions were host-only cookies, so members may need to sign in once more after the release.
2. **JWT plugin** (`better-auth/plugins` `jwt`, present in Better Auth 1.6.8): issuer `https://www.yifww.org` (from `BETTER_AUTH_URL`), audience `yif-community`, expiry `15m`, and a `jwks` table (Prisma model and migration). Endpoints: `GET /api/auth/token` (JWT for the current session; works with the session cookie or a mobile `Authorization: Bearer` session token) and `GET /api/auth/jwks`. `definePayload` adds:

```json
{
  "email": "ade@example.com",
  "name": "Ade Bello",
  "image": null,
  "emailVerified": false,
  "role": "member",
  "member": {
    "status": "ACTIVE",
    "tier": { "slug": "gold", "name": "Gold" },
    "expiresAt": "2027-05-01T00:00:00.000Z",
    "number": "YIF-2026-00412"
  }
}
```

`member` is `null` for free accounts. `status` is the website's `MembershipStatus` (`ACTIVE`, `EXPIRED`, `SUSPENDED`, `PENDING`). Check the plugin's `definePayload` signature in `node_modules/better-auth/dist/plugins/jwt/index.d.mts` before writing it.

3. **Free sign-up** at `/signup` (name, email, password, country). It creates a user with no `Member` row and sends the verification email (new React Email template `emails/VerifyEmail.tsx`). Do not turn on `requireEmailVerification` for sign-in: existing members were never asked to verify and would be locked out.
4. **Safe redirects.** `/login`, `/signup` and `/logout` accept `?redirect=`. It must be a relative path starting with a single `/`, or an absolute URL whose origin equals `COMMUNITY_URL`. Anything else falls back to the default. One helper, `lib/safe-redirect.ts`, with unit tests.
5. **`/logout` route.** Signs out and redirects (via the same helper). It is reached by a top-level navigation from the community, so accept it when `Sec-Fetch-Site` is `same-origin`, `same-site` or `none`. Otherwise show a "Sign out?" button that posts a form, which prevents cross-site logout tricks.
6. **trustedOrigins** gains `COMMUNITY_URL`.

### 2.2 Community side (roadmap item 08)

- `lib/yif-session.ts`, server-only:
  1. Read the website's session cookie from the request (`__Secure-better-auth.session_token` in production, `better-auth.session_token` locally). **No cookie means signed out**: clear the community's own cookie and return null. This makes a sign-out on the website take effect on the next page load.
  2. If the community's JWT cookie `yifc_t` (httpOnly, Secure, SameSite=Lax, host-only, Max-Age 14 minutes) holds a valid token, use it.
  3. Otherwise call `GET ${YIF_URL}/api/auth/token`, forwarding only the session cookie. Verify the returned JWT with `jose` (`createRemoteJWKSet(${YIF_URL}/api/auth/jwks)`, cached in module scope; check `iss`, `aud` and `exp`). Store it in `yifc_t`.
  4. Upsert the local `User` mirror from the claims (§3), at most once a minute per user.
  5. Return `{ user, claims }`, wrapped in React `cache()` so one request does the work once.
- `proxy.ts` (Next 16's middleware): for `/app/*` and `/admin/*`, no website session cookie redirects to `${YIF_URL}/login?redirect=<the community URL asked for>`.
- **Sign out**: the community's `/signout` clears `yifc_t`, then redirects to `${YIF_URL}/logout?redirect=${COMMUNITY_URL}`.
- **Join**: the "Join free" button goes to `${YIF_URL}/signup?redirect=${COMMUNITY_URL}/app`.
- **Paid member**: `member.status === "ACTIVE"` and `expiresAt` in the future. Only then do tier benefits and the tier badge apply.
- **Verified for posting**: `emailVerified` is true, or the person is a paid member as above. Unverified members can read and buy courses, but see a "verify your email" banner (it calls the website's send-verification endpoint) and cannot post, comment or send messages.

### 2.3 Roles

- Website `role === "admin"` → community admin.
- `ADMIN_EMAILS` → community admin (bootstrap).
- Chapter leads come from `SpaceMember.role = LEAD`, set by admins.
- Community bans and mutes live only in the community database.

### 2.4 Account deletion and membership changes

- The website already anonymises deleted accounts (mobile API, `lib/mobile-api/account-deletion.ts`). It then calls `POST ${COMMUNITY_URL}/api/internal/user-deleted` with `{ userId }`, signed with `COMMUNITY_SYNC_SECRET`. The header is `x-yif-signature`: hex HMAC-SHA256 of `timestamp + "." + body`, with `x-yif-timestamp` rejected if more than 5 minutes off.
- The community then deletes the member's messages, profile, map location and RSVPs. Posts and comments stay, shown as "Former member", so threads still make sense. It keeps purchase records, anonymised, for accounts.
- Membership changes reach the community through the 15-minute JWT refresh. No push is needed in the first version.

## 3. Data model (community database)

Start from Singletree's `prisma/schema.prisma` and change it as follows. Reset migrations into one fresh `init` (there is no production data).

**Remove:** `Session`, `Account`, `Verification` (no local auth), `Membership`, `PendingMembership`, `CoachingEnrollment`, `MembershipStatus`, `CoachingStatus`, `MemberProfile` (folded into `User`).

**`User`** (id = the website user id, the JWT `sub`): `email`, `name`, `image`, `emailVerified`, `yifRole`, `memberStatus?`, `tierSlug?`, `tierName?`, `memberExpiresAt?`, `membershipNumber?`, `claimsSyncedAt`; community fields `communityRole` (`MEMBER` | `ADMIN`), `headline?`, `bio?`, `city?`, `region?`, `countryCode?`, `lat?`, `lng?` (2 decimal places), `showOnMap` (false), `dmPolicy` (`ANYONE_ELIGIBLE` | `MY_CHAPTERS` | `NOBODY`), `points` (0), `level` (1), `emailPrefs` (Json), `privacyAcceptedAt?`, `onboardedAt?`, `bannedAt?`, `mutedUntil?`, `lastSeenAt?`, `deletedAt?`.

**Spaces and feed:** `Space` (`slug`, `name`, `kind` GLOBAL|CHAPTER|TOPIC, `countryCode?`, `description`, `coverPublicId?`, `isPublic`, `order`, `archivedAt?`); `SpaceMember` (`spaceId`, `userId`, `role` MEMBER|LEAD; unique pair); `Category` (`spaceId?` null = everywhere, `name`, `slug`, `order`); `Post` (+ `spaceId`, `categoryId`, `title?`, `bodyHtml` (sanitised), `bodyText` (for search), `imagePublicIds[]`, `embedUrl?`, `commentCount`, `hiddenAt?`, `removedAt?`, `editedAt?`, plus a generated `tsvector` column with a GIN index in a raw SQL migration); `Poll`, `PollOption`, `PollVote` (unique poll and user); `Mention`; `SavedPost`; `Report` (`reporterId`, `targetType` POST|COMMENT|MESSAGE|USER, `targetId`, `reason`, `details?`, `snapshot` Json, `status` OPEN|ACTIONED|DISMISSED, `handledById?`, `handledAt?`). Keep `Comment`, `PostLike` and `CommentLike`.

**Courses:** `Course` (+ `subtitle`, `coverPublicId`, `outcomes[]`, `audience`, `language`, `status` DRAFT|PUBLISHED, `accessMode` FREE|PAID|LEVEL, `minLevel?`, `faq` Json, `publishedAt?`); `CourseModule` (`courseId`, `title`, `order`); `Lesson` (+ `moduleId?`, `isPreview`); `CoursePrice` (`courseId`, `currency` NGN|USD|GBP|EUR, `amountMinor`; unique pair); `CourseTierRule` (`courseId`, `tierSlug`, `kind` FREE|PERCENT_OFF, `percent?`); `Instructor` and `CourseInstructor`; `Enrollment` (`userId`, `courseId`, `source` PURCHASE|TIER_BENEFIT|FREE|LEVEL|ADMIN, `transactionId?`; unique pair). Keep `LessonProgress`, `Certificate`, `Resource` and `Discount` (+ `courseIds[]`, empty = all courses).

**Money:** `Transaction` (`reference` unique, e.g. `YC-` + cuid; `userId`, `courseId`, `provider` PAYSTACK|STRIPE, `currency`, `listMinor`, `savingMinor`, `amountMinor`, `benefitLabel?`, `discountId?`, `status` PENDING|SUCCESS|FAILED|ABANDONED|REFUNDED, `fulfilledAt?`, `providerRef?`, `providerData` Json, timestamps).

**Gamification:** `PointEvent` (`userId`, `delta`, `reason` LIKE_RECEIVED|ADMIN_ADJUST, `sourceType`, `sourceId`, `actorId`, `createdAt`; unique on reason, sourceType, sourceId and actorId); `Level` (`level` 1–9, `minPoints`, `name`). `User.points` and `User.level` are caches, updated in the same transaction as each `PointEvent`.

**Messages:** `Conversation` (`lastMessageAt`); `ConversationMember` (`conversationId`, `userId`, `lastReadAt?`, `mutedAt?`, `hiddenAt?`); `Message` (`conversationId`, `senderId`, `body` (plain text, at most 4,000 characters), `imagePublicId?`, `createdAt`, `removedAt?`); `Block` (`blockerId`, `blockedId`; unique pair).

**Calendar and Q&A:** `Event` (+ `spaceId?`, `slug`, `description`, `durationMinutes`, `isPublic`); keep `EventRsvp`. `Question` (+ `publicSlug?`, `publishedAt?`, `askerConsent`). Keep `Notification` and `Setting`.

## 4. Course access and price

One pure function, `lib/access.ts`, with unit tests for every rule:

```ts
type Access =
  | { kind: "enrolled" }
  | { kind: "free" }                          // FREE course: enrol on click
  | { kind: "tierFree"; tierName: string }    // paid member's tier makes it free
  | { kind: "levelLocked"; minLevel: number } // LEVEL course, member below it
  | { kind: "levelOpen" }                     // LEVEL course, member at or above it
  | { kind: "purchase"; currency: Currency; listMinor: number; payMinor: number; savingLabel?: string };

function resolveAccess(input: { course; user; claims; currency; discount? }): Access;
```

Rules:
1. An existing `Enrollment` means `enrolled`. **Enrolments are permanent**: a course claimed through a tier benefit stays the member's if the membership later lapses. (Owner may change this.)
2. FREE → `free`. LEVEL → `levelOpen` or `levelLocked`. LEVEL courses are never sold.
3. PAID needs a `CoursePrice` for the chosen currency (only currencies with a price are offered). A tier rule applies only to an active paid member (§2.2). FREE rule → `tierFree`. PERCENT_OFF → list × (100 − percent) / 100, rounded to a whole unit of the currency.
4. A discount code computes its own price. **The larger saving wins, and the two never stack.**
5. A result of 0 is a free enrolment (source TIER_BENEFIT or FREE). Any other result is at least the provider's minimum (NGN 100, USD/GBP/EUR 0.50).
6. Default currency: NGN for members whose country is Nigeria, USD otherwise. Members can switch currency.

## 5. Payments

**One rule:** a transaction is applied exactly once. `fulfilTransaction(reference)` in a database transaction does `updateMany({ where: { reference, fulfilledAt: null }, data: { status: "SUCCESS", fulfilledAt: now } })`. Only when that changes one row does it create the `Enrollment` and queue the notification and receipt email (sent after commit). This follows the website's `lib/fulfillment.ts` pattern.

**Paystack (NGN)**
1. A server action creates a PENDING `Transaction` with the server-computed price, then calls `POST /transaction/initialize` with `email`, `amount` (kobo), `currency: "NGN"`, `reference`, `callback_url: ${COMMUNITY_URL}/app/checkout/return`, and `metadata: { app: "community", transactionId, courseId, userId }`. It redirects to `authorization_url`.
2. **Return page:** `GET /transaction/verify/:reference`. On success, if amount and currency match the `Transaction`, call `fulfilTransaction`.
3. **Webhook relay:** Paystack allows one webhook URL per account, and it points at the website. The website verifies the signature, sees `data.metadata.app === "community"`, and forwards the **raw body unchanged** with its `x-paystack-signature` header to `${COMMUNITY_URL}/api/webhooks/paystack`. It answers Paystack with 200 if the community answered 2xx, otherwise 500 so Paystack retries. The community verifies the signature with the same secret key, re-verifies with the API, and fulfils.

**Stripe (USD, GBP, EUR)**
- Keep Singletree's PaymentIntent and Elements checkout. Create the PaymentIntent with `metadata: { app: "community", transactionId }`.
- The community has its **own** Stripe webhook endpoint (`/api/webhooks/stripe`, its own signing secret) for `payment_intent.succeeded` and `payment_intent.payment_failed`. It ignores events whose `metadata.app` is not `community`.
- The website's Stripe webhook handles only `checkout.session.*`. Item 06 also makes it ignore anything with `metadata.app === "community"`.
- The return page polls the transaction status every 2 seconds for up to 60 seconds.

**Refunds:** an admin action in the community marks a transaction REFUNDED and removes the enrolment. The money itself is refunded in the Paystack or Stripe dashboard (first version).

## 6. Media and email

- **Cloudinary**: Singletree's direct uploads and signed, expiring lesson URLs, kept. Post and message images are uploaded through a signed upload preset limited to images of at most 8 MB, stored under `community/`.
- **Email**: Resend with React Email templates matching the website's redesigned emails (copy their layout from `yif/emails/`). Digests are sent by a Vercel Cron route (`/api/cron/digest`, protected by `CRON_SECRET`).

## 7. Direct messages: delivery

Polling, no third-party realtime service in the first version: an open thread polls `GET /api/messages/[conversationId]?after=<cursor>` every 4 seconds, and the unread badge polls every 30 seconds while the tab is visible. Route handlers check membership of the conversation on every call. Upgrade path later: WebSockets on Vercel Functions, or Neon realtime.

## 8. Inside the mobile app later (roadmap item 17)

The app already holds a website session token (Better Auth `bearer`). It calls `GET ${YIF_URL}/api/auth/token` with `Authorization: Bearer <session token>` to get the same 15-minute JWT, then calls community routes under `/api/mobile/v1/*` with `Authorization: Bearer <JWT>`. The community verifies it exactly as in §2.2. So: keep data access in `lib/` services (not inside page components), so route handlers can reuse them later.

## 9. Security checklist

- Every server action and route handler checks the user (and the role or space membership) on the server. Never trust client-sent prices, user ids or levels.
- Zod for every input. User HTML is sanitised with an allowlist (`sanitize-html` or the website's `lib/tiptap-html.ts` approach). Messages are plain text with links detected.
- Rate limits in the database (copy the website's `RateLimit` approach) on posting, commenting, messaging, reporting and checkout.
- Webhooks verify signatures on the raw body, and internal routes verify `COMMUNITY_SYNC_SECRET` signatures with a timestamp window.
- No secrets in client bundles. Only `NEXT_PUBLIC_` values are public.

## 10. Testing

- Unit (`node --test`, as in the website): `resolveAccess`, safe redirects, JWT verification against a local JWKS, level calculation, direct-message eligibility.
- Integration on a throwaway Postgres (copy the website's `scripts/start-test-db.mjs` pattern): fulfil once under concurrent calls, the Paystack relay flow, points idempotency, and user-deleted cleanup.
- Manual end-to-end: both apps running on 3000 and 3200, following the PRD's §8 launch criteria.
