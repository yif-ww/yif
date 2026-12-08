## Status

Item #18 (register without paying) is done; #19 (bank transfer with WhatsApp approval) is next. **This folder is lane A (website).**

## Active roadmap item

#19 — website-bank-transfer — planned

## Done this session

- Owner corrected UN/ECOSOC status to **2018**; changed in `lib/org-facts.ts`, 11 site files and 4 docs (tests pass, changed files lint clean). Not committed yet.
- Planned items 18 and 19 with the owner's decisions (see ROADMAP "Membership and payments"). Designs on the canvas: https://claude.ai/artifact/Dh65pLyUN95q8YYrQ2ZDSD
- Plans: `plans/18-website-register-then-subscribe.md`, `plans/19-website-bank-transfer.md`.

## Current state

- Files touched: ECOSOC files above, `ROADMAP.md`, both plans, this file.
- Conflicts with PRD/spec: PRD's membership flow (pay to register) is replaced by the owner's 2026-12-07 decision.
- Subscribe screen layout: owner chose **option B** (built).
- Known issues:
  - Production has **zero membership tiers**; #18/#19 cannot release until the owner creates them.
  - Item #04 still open: homepage TBT (live 710 ms, check PageSpeed Insights), FAQ JSON-LD validator.
  - Site figures disagree (countries, members, years); `pnpm lint` fails on older files.

## Next steps

- `/execute` item #18 from step 0, then #19. Do not merge either alone.
- Owner before release: back up and run `pnpm prisma migrate deploy` on production; create tiers; enter bank details and WhatsApp number in `/admin/settings/payments`; add the approver.
- Item #05 needs the owner (QR key, phone).

## Do NOT

- Do not start items 06 to 15 or 17 here; they belong to lanes B and C.
- Never push, merge into `main` or deploy without the owner's OK in the current chat.
- Never run `prisma migrate` or tests against `.env.local` (production); lane A's throwaway DB uses ports 51333–51335.
- Never put bank details, the WhatsApp number or other secrets in code, chat or this file.
- Never modify `c:\Users\rexed\codes\singletree`. Do not invent facts or numbers.
