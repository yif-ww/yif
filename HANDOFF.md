## Status

Item #01 hero has 7 slides and is committed on `roadmap/dec-2026` (not pushed). Mobile LCP is still above 2.5 s. **This folder is lane A (website).**

## Active roadmap item

#01 — website-hero-icons — in-progress

## Done this session

- Owner asked (2026-12-07) for Oduduwa, the Ooni, the Alaafin, then the governors of Oyo, Osun, Ekiti, Ondo, Lagos, Ogun, Kwara, Edo, Delta, then the others. Added Oduduwa (statue with staff, CC BY-SA), Lagos (Sanwo-Olu) and Kwara (AbdulRazaq). Order: Oduduwa, Ooni, Lagos, Kwara, Soyinka, Olajuwon, Joshua. The old "no serving politicians" rule is relaxed for governors (comment in `lib/hero-icons.ts`).
- `shiftMobile` option lifts tight faces above the caption panel on phones.
- Hero portraits are now static AVIF/WebP in `public/image/hero-icons/` (no runtime optimizer); inactive slides use `visibility:hidden`.
- Screenshots: `docs/screenshots/item-01/`.

## Current state

- Files touched: `lib/hero-icons.ts`, `components/home/HeroIcons.tsx`, `app/globals.css`, `public/image/hero-icons/`, `HANDOFF.md`.
- Conflicts with PRD/spec: none new. Portrait starts at 36% on desktop and fills the top 66% on phones, for contrast.
- Known issues:
  - **LCP** (Lighthouse mobile, simulated) is about 4.6 s; CLS 0. The LCP element is the first hero image. Removing `IconsWall` from `app/(public)/page.tsx` gives about 1.8 s, so the wall (`components/icons/IconsWall.tsx`, `IconCard.tsx`, 18 client cards, the full icon data in the client bundle) is the cost.
  - **No free photo of 1000 px or more**, so not added: Alaafin Owoade (600x900), governors of Oyo (196 px), Osun, Ekiti, Ondo (800x600), Ogun (384 px), Edo, Delta (poor crops). Owner: supply licensed photos, or accept small ones.
  - Edo and Delta governors are not Yoruba; confirm they belong.
  - `pnpm lint` fails with 26 errors in files I did not touch. A build needs internet (Google Fonts) and failed once while offline.

## Next steps

- Make `IconsWall` a server component with a small client island: one hash listener, and `IconModal` loaded with `next/dynamic` on open, taking data by id. Rebuild, re-run Lighthouse, then tick the last two boxes in `plans/01-website-hero-icons.md`.

## Do NOT

- Do not start items 06 to 15 or 17 here; they belong to lanes B and C.
- Follow `ROADMAP.md` "Working rules". `/execute` rewrites this file.
- Never push, merge into `main` or deploy without the owner's OK in the current chat.
- Never run `prisma migrate` or tests against the database in `.env.local` (production).
- Never modify `c:\Users\rexed\codes\singletree`. No secrets in the repo, chat or this file.
- Do not use `Femi_Kuti.jpg` or unlicensed photos. Do not kill browsers wholesale; stop only servers you started.
