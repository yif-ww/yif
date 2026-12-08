## Status

Items #18 and #19 are done and committed on `roadmap/dec-2026`, not pushed or released. **This folder is lane A (website).**

## Active roadmap item

#19 — website-bank-transfer — done

## Done this session

- #18: register without paying; `/subscribe` gate (design option B).
- #19: bank transfer for Nigerians with WhatsApp receipt, approver queue (`/staff/payments`), payment settings (`/admin/settings/payments`), Paystack membership switch (off).
- Checks: 52 unit and 93 integration tests, build, browser pass at 390 and 1440 px.
- Owner corrected UN/ECOSOC status to **2018**; changed in `lib/org-facts.ts`, site files and docs. **Still not committed** (ask the owner).

## Current state

- Files touched: see the two item commits and `plans/18-*.md`, `plans/19-*.md` build notes.
- Conflicts with PRD/spec: PRD's pay-to-register flow is replaced by the owner's 2026-12-07 decision.
- Known issues:
  - Not checked: real email delivery, WhatsApp on a phone, real Stripe payment, mobile app's handling of `PAYMENT_METHOD_UNAVAILABLE`.
  - Production has **zero membership tiers**.
  - Item #04 still open: homepage TBT, FAQ JSON-LD validator.
  - Site figures disagree; `pnpm lint` fails on older files.

## Next steps

- Owner release, in this order: back up production; run `pnpm prisma migrate deploy` against it **before** merging; create membership tiers with naira prices and descriptions; after deploy, enter bank details and WhatsApp number in `/admin/settings/payments`; the approver registers, then is added there.
- On release, every account without an active, unexpired plan is locked out of the portal.
- Item #05 needs the owner (QR key, phone).

## Do NOT

- Do not push, merge into `main` or deploy without the owner's OK in the current chat.
- Do not run `prisma migrate` or tests against `.env.local` (production); lane A's throwaway DB uses ports 51333–51335.
- Do not put bank details, the WhatsApp number or other secrets in code, chat or this file.
- Do not start items 06 to 15 or 17 here (lanes B and C).
- Do not modify `c:\Users\rexed\codes\singletree`. Do not invent facts or numbers.
