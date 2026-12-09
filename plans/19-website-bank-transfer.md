## Item

19 — website-bank-transfer. Members in Nigeria pay their membership by bank transfer to YIF's account and send the receipt on WhatsApp. A payments approver checks it and approves on the website, which switches the membership on.

## Source

Owner request, 2026-12-07 (planning chat, Opus). The Paystack NGO onboarding is not finished. Designs on the canvas: https://claude.ai/artifact/Dh65pLyUN95q8YYrQ2ZDSD (boards "Bank transfer", "Waiting for approval", "Payment not confirmed", "Approver" and "Admin: payment settings").

## Decisions (owner, do not re-ask)

- Bank transfer is offered **only to members whose profile country is Nigeria**, in naira.
- Paystack card payment for membership is **hidden behind a switch, off by default**, until onboarding is done. Stripe for members outside Nigeria is unchanged.
- Approvals are done by a limited **payments approver** role (`"payments"`). It sees only the bank-transfer queue, never the rest of admin.
- The bank name, account name, account number and WhatsApp number live on an **admin settings page** in the database, never in code, env files or chat. This needs one migration, which the owner runs on production.
- The receipt is sent by WhatsApp, not uploaded to the site. The pre-filled message holds the name, plan, amount and reference. It leaves out the email, so it stays short and holds less personal data.

## Approach

1. **Migration** (`prisma/migrations/<timestamp>_bank_transfer`, applied to the throwaway database only; see item 18 step 0):
   - new model `PaymentSettings`: `id` default `"default"`; `bankTransferEnabled` Boolean default true; `bankName`, `accountName`, `accountNumber` and `whatsappNumber` String?; `paystackMembershipEnabled` Boolean default false; `updatedAt`; `updatedById` String?
   - new nullable `Transaction` fields: `receiptSentAt`, `reviewedAt`, `reviewedById`, `reviewNote`
   - an index on `(provider, status)`

   Everything is additive, so the current code keeps working on the migrated database.
2. **`lib/payment-settings.ts`** has these parts:
   - `getPaymentSettings()`, which reads the row and creates the default when it is missing.
   - `bankTransferReady(s)`, true only when bank transfer is enabled and all four fields are set.
   - `whatsappLink(number, text)`, which builds `https://wa.me/<digits>?text=<encoded>`.
   - `newTransferReference()`, which gives `YIF-BT-` plus 6 characters from `ABCDEFGHJKLMNPQRSTUVWXYZ23456789` using `crypto`, retrying if the reference is taken.

   Unit-test the reference format, the link and readiness.
3. **Member actions** in `app/(auth)/subscribe/bank-transfer-actions.ts`. Each one checks the session, ownership and the Nigeria rule on the server.
   - `startBankTransfer(tierSlug)` uses the same `paymentType` rule as item 18 step 5 (upgrades from the dashboard pass `membership_upgrade` and `toTierId`). It closes any earlier PENDING `bank_transfer` row of this user as ABANDONED. It creates `Transaction` {provider `"bank_transfer"`, purpose MEMBERSHIP, status PENDING, NGN amount from the tier, metadata `tierId`, `tierName`, `paymentType`, `toTierId`?}. For a first-time member it upserts `Member` as PENDING, then redirects to `/subscribe/transfer/[reference]`.
   - `markReceiptSent(reference)` sets `receiptSentAt` and emails every payments approver, or every admin if there are none.
   - `cancelBankTransfer(reference)` sets ABANDONED, allowed only before review.
4. **Transfer page** `app/(auth)/subscribe/transfer/[reference]/page.tsx`, built to the canvas for desktop and phone. It shows the amount, bank details, Copy buttons (a client component using `navigator.clipboard`), the reference, the "Open WhatsApp" link and "I've sent my receipt". Its states:
   - waiting, after the receipt is sent
   - not confirmed, showing `reviewNote`
   - SUCCESS, which redirects to `/dashboard`

   `/subscribe` shows the waiting card instead of plans while a transfer is pending.
5. **Approver area.** Add a new `app/(staff)/staff/payments/page.tsx`, whose layout allows only `admin` and `payments`. Add `/staff` to `proxy.ts`. It has the tabs Waiting (receipt sent first), Approved and Not confirmed, as cards on a phone and a table on desktop, per the canvas. There are two actions, each re-checking the role.
   - `approveTransfer(id)` runs in one database transaction, guarded by `status = PENDING AND provider = bank_transfer`. It sets SUCCESS, `paidAt`, `reviewedAt`, `reviewedById`, `channel "bank_transfer"` and `baseAmount`/`fxRate` via `convertToUsd`, then calls `fulfilTransaction(reference)`. That is the existing path, which gives the membership number, expiry and welcome or renewal email. A double click must not run it twice.
   - `rejectTransfer(id, note)` requires a note of at least 5 characters, sets FAILED, `reviewNote` and the reviewer, and emails the member using the new `emails/BankTransferNotConfirmedEmail.tsx`.

   Each step has an in-page confirm step, never `window.confirm`. Admins get a "Bank transfers" link in `_AdminShell.tsx` with a waiting count.
6. **Payment settings** `app/admin/settings/payments/` (admin only), per the canvas:
   - the four bank fields, validated with Zod: a 10-digit account number and a WhatsApp number in E.164
   - the two switches
   - an approvers list: add by the email of an existing account (`auth.api.setRole` to `"payments"`, only from `"member"`); removing sets the role back to `"member"`

   Add it to the admin nav.
7. **Use the switch everywhere membership is paid.** `/subscribe` and the dashboard upgrade/renew forms offer bank transfer (Nigeria, when ready), Paystack (only if enabled) and Stripe (outside Nigeria). If nothing is available for Nigeria, show "Payment details are being set up" with contact details. Mobile API `startMembershipCheckout`: NGN with Paystack off returns `409 PAYMENT_METHOD_UNAVAILABLE`, "Please pay by bank transfer on yifww.org."
8. **Checks.**
   - Run integration test `tests/integration/bank-transfer.test.mts` (throwaway database): start → receipt → approve, then the member is ACTIVE with a number and expiry. A second approve is a no-op; reject gives FAILED with the note; a plain member cannot approve; a non-Nigerian cannot start.
   - Run `pnpm test`, build and lint on the changed files.
   - Do a manual pass of the whole flow at 390 px and 1440 px.

## Files likely touched

`prisma/schema.prisma` and the new migration, `lib/payment-settings.ts`, `app/(auth)/subscribe/**`, `app/(staff)/**`, `app/admin/settings/payments/**`, `app/admin/_AdminShell.tsx`, `app/(auth)/dashboard/membership/*`, `lib/mobile-api/checkout.ts`, `lib/send-email.ts`, `emails/BankTransferNotConfirmedEmail.tsx`, `proxy.ts`, tests.

## Out of scope

Bank transfer for tickets and donations. Receipt upload on the site. Automatic bank matching. The Flutter app's screens.

## Release (owner, after items 18 and 19 pass)

1. Back up production, then run `pnpm prisma migrate deploy` against production in your own terminal.
2. Create the membership tiers with naira prices in `/admin/settings/tiers` (production has none).
3. Enter the bank details and WhatsApp number in `/admin/settings/payments`.
4. The approver creates an account; add them as an approver there.
5. Only then say "merge it".

## Definition of done

- [x] A Nigerian user can register, pick a plan, see the bank details and reference, open WhatsApp with the message pre-filled, and mark the receipt as sent.
- [x] The approver sees it under Waiting, approves it, and the member becomes ACTIVE with a membership number and gets the email.
- [x] Rejecting it shows the reason to the member, who can start again.
- [x] The approver cannot open any other admin page.
- [x] Paystack never shows for membership while the switch is off; Stripe still works outside Nigeria.
- [x] Tests pass, the build passes and changed files lint clean.

## Build notes (2026-12-08)

- Done: 52 unit tests, 93 integration tests, production build, and a browser pass of the whole flow at 390 and 1440 px (throwaway database, fake bank details).
- Not checked: real email delivery, opening WhatsApp on a phone, the Copy buttons, a real Stripe payment, the mobile app's handling of the new 409.
- The rules and the settings validation are in `lib/bank-transfer-rules.ts`; the flow is in `lib/bank-transfer.ts`.
- A transfer whose receipt is marked sent is never replaced by a new one. The member can still cancel it; it then shows in `/admin/transactions` as abandoned, not in the queue.
- Approvers can be added from any non-admin account (new accounts have the role "user", not "member").
- Also changed: the admin Overview box "Pending Applications" had buttons that did nothing; it is now "Not paid yet" with a link to the queue.
- Released 2026-12-09 (PR #6; WhatsApp QR code on the transfer page in PR #7). The first migration run hit the wrong database (see ROADMAP "Working rules"); it was re-run on the one Vercel uses, and the plans and bank details were saved there.
