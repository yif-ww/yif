## Item

10 — community-courses-commerce. Courses with modules, per-currency prices, tier benefits, discount codes, and checkout through Paystack (NGN) and Stripe (USD, GBP, EUR).

## Source

`docs/community/YIF Community PRD.md` §4.4, §4.5, `docs/community/YIF Community Architecture.md` §3 (Courses, Money), §4, §5. Website patterns to copy: `yif/lib/paystack.ts`, `yif/lib/fulfillment.ts`, `yif/lib/paystack-webhook.ts`. Apply the `paystack-setup`, `paystack-transactions` and `paystack-webhooks` skills and `stripe-best-practices` before writing payment code.

## Goal

Admins build courses with modules and lessons, set prices per currency and tier benefits, and publish them. Members see the right price for them, enrol free when entitled, or pay in NGN or USD/GBP/EUR, and get access exactly once, even if they close the browser mid-payment.

## Approach

1. **Models and migration**: the course fields, `CourseModule`, `Lesson` (`moduleId`, `isPreview`), `CoursePrice`, `CourseTierRule`, `Instructor`, `CourseInstructor`, `Enrollment`, `Transaction`, and `Discount.courseIds`. Migrate Singletree's flat lessons into one module per course.
2. **`lib/access.ts`**: `resolveAccess` exactly per Architecture §4, with unit tests for every rule (enrolled, free, tier free, tier percent, level open or locked, code vs tier with the larger saving winning, minimum charge, rounding, an expired member getting no benefit, currency without a price).
3. **Admin** (`/admin/courses`): extend Singletree's editor with subtitle, cover, outcomes, audience, language, FAQ, teacher credits, access mode and minimum level, prices per currency, tier rules (tier slugs and names from the website's `GET ${YIF_URL}/api/public/membership-tiers`, added in item 06), modules (reorder), lesson preview flag, and Draft/Published. New courses start with **no** tier rules, because the owner wants no course discounts at launch (PRD §4.4). The editor shows "No member benefits" with an "Add benefit" control, so YIF can add rules later without code changes. Seed no tier rules and no discount codes.
4. **Member pages**: `/app/classroom` (my courses, progress) and the in-app course page: price box from `resolveAccess` (currency switcher; NGN default for Nigeria), "Enrol free", "Claim with your Gold membership" (only when the course has a tier rule), "Unlocks at level N", or "Buy". Lesson player: only enrolled members (or preview lessons) get the signed video URL, checked on the server.
5. **Checkout**: server action `startCheckout(courseId, currency, code?)` recomputes the price on the server, creates a PENDING `Transaction`, then either Paystack initialize (redirect) or a Stripe PaymentIntent (Singletree's Elements step, kept and restyled). Return page `/app/checkout/return` verifies (Paystack) or polls (Stripe) per Architecture §5. Free results enrol directly.
6. **Webhooks**: `app/api/webhooks/paystack/route.ts` (receives the website's relay, verifies the signature on the raw body, re-verifies with the API, fulfils) and `app/api/webhooks/stripe/route.ts` (own secret; `payment_intent.succeeded` and `payment_failed`; ignores events not tagged `app: "community"`).
7. **`fulfilTransaction`** per Architecture §5 (claim with `updateMany` on `fulfilledAt: null`, then enrol, then notification and receipt email after commit). Integration test: 5 concurrent calls give exactly one enrolment and one email.
8. **Receipts and history**: React Email receipt in YIF style; `/app/account/purchases`; admin `/admin/sales` with filters and CSV export; admin refund action (marks REFUNDED and removes the enrolment; the money is refunded in the provider dashboard).
9. **Draft course outlines**, seeded **unpublished**: "Learn Yoruba: Beginners", "Yoruba History and Culture", "Karo-Ojire: Cooperative Business", "Scholarship and University Prep". Each has a title, subtitle, three to five outcomes, audience, and module titles only, with no lessons, prices or teachers. Never publish them in seed data.
10. **Certificates**: keep Singletree's PDF generator, re-branded YIF (logo, navy and gold, a verification URL `${COMMUNITY_URL}/certificates/[id]`, which is a public verification page).

## Files likely touched

`prisma/schema.prisma`, migrations, `prisma/seed.ts`, `lib/access.ts` (new), `lib/paystack.ts` (new), `lib/stripe.ts`, `lib/fulfil.ts` (new), `lib/pricing*.ts` (replace), `lib/certificates.ts`, `app/admin/courses/**`, `app/admin/sales/**` (new), `app/app/classroom/**`, `app/app/checkout/**` (new), `app/app/account/purchases/**` (new), `app/api/webhooks/{paystack,stripe}/route.ts`, `app/certificates/[id]/page.tsx` (new), `components/checkout/*`, `emails/*`, `tests/**`.

## Out of scope

Public course pages and Course JSON-LD (14), level unlock numbers (11 provides `User.level`; until then treat level as 1), launch settings in production (15).

## Definition of done

- [ ] `resolveAccess` unit tests cover every rule and pass.
- [ ] Paystack test mode: buy a course in NGN, close the browser before returning; the relayed webhook enrols the member exactly once (run the website on 3000 with `COMMUNITY_URL=http://localhost:3200`; Paystack's webhook needs a tunnel such as `cloudflared` or `ngrok` to reach the website, otherwise simulate with a signed test payload).
- [ ] Stripe test mode: buy in USD with a test card; enrolled once.
- [ ] With no tier rules (the launch state), a Gold test member and a free member see the same price.
- [ ] The benefits feature works on a test course with test rules: a "Gold: free" rule lets a Gold member enrol without paying; a "Silver: 50% off" rule halves the price; a 60% promo code beats Silver's 50% and they do not stack. Remove the test rules afterwards.
- [ ] The four drafts exist and are not visible to members.
- [ ] Tests, `pnpm lint` and `pnpm build` pass.
