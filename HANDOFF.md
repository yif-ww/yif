## Status

Items #18 and #19 are live (merged 2026-12-09, PRs #6 and #7). **This folder is lane A (website).**

## Active roadmap item

#19 — website-bank-transfer — done and live

## Done this session

- Registration without payment, `/subscribe` gate, bank transfer with WhatsApp receipt and approver queue, optional second bank account, WhatsApp QR code on the transfer page.
- Plans: Silver ₦10,000, Gold ₦20,000, Diamond ₦50,000 a year; 10, 20 and 50 in USD, GBP, EUR. Platinum removed; the benefits table on `/membership` removed.
- Bank accounts and WhatsApp number are saved in the live database (not in code).
- Incident: the first migration ran against the `.env.local` database, which is **not** the live one. Admin pages and any read of `Transaction` failed until the owner migrated Vercel's database. Fixed; rule added to ROADMAP "Working rules".

## Current state

- Known issues:
  - The owner's database password was shown in chat once: reset it in Neon, update Vercel `DATABASE_URL`, redeploy.
  - Payments made between the merge and the second migration may be unconfirmed: compare Paystack and Stripe with the Transactions page.
  - Plans have no descriptions yet (owner writes them at `/admin/settings/tiers`).
  - Not checked: real email, WhatsApp on a phone, the QR code inside the full page, a real Stripe payment, the mobile app's handling of `PAYMENT_METHOD_UNAVAILABLE`.
  - Item #04 still open: homepage TBT, FAQ JSON-LD validator. `pnpm lint` fails on older files. `yif-mvkw` Vercel check fails on `main` (not ours).

## Next steps

- Owner: add the approver at `/admin/settings/payments`; walk through a signup on phone and desktop.
- Item #05 needs the owner (QR key, phone).
- Then run /plan for the next not-started lane A item.

## Do NOT

- Do not push, merge into `main` or deploy without the owner's OK in the current chat.
- Do not run `prisma migrate` or tests against `.env.local`; it is not the live database. Lane A's throwaway DB uses ports 51333–51335.
- Do not put bank details, the WhatsApp number, database URLs or other secrets in code, chat or this file.
- Do not start items 06 to 15 or 17 here (lanes B and C).
- Do not modify `c:\Users\rexed\codes\singletree`. Do not invent facts or numbers.
