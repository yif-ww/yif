## Status

Item #01 hero has 14 slides and mobile LCP is 2.0 s. Committed on `roadmap/dec-2026`, not pushed. **This folder is lane A (website).**

## Active roadmap item

#01 — website-hero-icons — in-progress

## Done this session

- Added the people asked for on 2026-12-07, in order: Oduduwa (statue with staff), Ooni, Alaafin Owoade, governors of Oyo, Osun, Ekiti, Ondo, Lagos, Kwara, Edo, Delta, then Soyinka, Olajuwon, Joshua. Photos for Alaafin and 7 governors came from `C:\Users\rexed\Downloads` (`gov-*`, `oba-owoade.jpg`), cropped to portrait.
- LCP fix: `IconsWall` is now server-rendered; one `IconProfileHost` in `app/(public)/layout.tsx` loads `IconModal` on demand (hash `#icon-<id>` and "Learn more" still work); below-the-fold homepage bands use `content-visibility:auto`; first hero image and Ankara strips are lighter.
- Lighthouse mobile, 3 runs: LCP 2.0 s, CLS 0, a11y 96, SEO 100, perf 77 to 87 (TBT varies).
- With more than 8 slides the dots become an "n / 14" counter.
- Screenshots: `docs/screenshots/item-01/`.

## Current state

- Files touched: `lib/hero-icons.ts`, `components/home/HeroIcons.tsx`, `HeroCredits.tsx`, `components/icons/*` (new `IconModal`, `IconProfileHost`, `OpenProfileButton`, `CarouselButtons`), `app/(public)/page.tsx`, `layout.tsx`, `app/globals.css`, `public/image/hero-icons/`, `plans/01-website-hero-icons.md`.
- Conflicts with PRD/spec: none new. Portrait starts at 36% on desktop and fills the top 66% on phones, for contrast.
- Known issues:
  - **Photo rights**: the supplied photos are credited "Supplied by the Foundation; source and rights to be confirmed". Alaafin's carries a "Kabiyesitv" watermark and is only 358 px wide (soft on desktop). Adeleke's shows campaign branding; check this suits a UN-status NGO.
  - **Ogun** (Abiodun) has no photo yet. Edo and Delta governors are not Yoruba; owner asked for them anyway.
  - Governors are office-holders: update `role` and the list after elections or changes.
  - `pnpm lint` has 26 errors in files outside this item; files changed here lint clean. One build failed offline (Google Fonts needs internet).

## Next steps

- Owner: send an Ogun governor photo and confirm photo rights and the points above. Then tick the last box in `plans/01-website-hero-icons.md` once lint passes or the global errors are accepted.
- Then run `/plan` for item #02.

## Do NOT

- Do not start items 06 to 15 or 17 here; they belong to lanes B and C.
- Follow `ROADMAP.md` "Working rules". `/execute` rewrites this file.
- Never push, merge into `main` or deploy without the owner's OK in the current chat.
- Never run `prisma migrate` or tests against the database in `.env.local` (production).
- Never modify `c:\Users\rexed\codes\singletree`. No secrets in the repo, chat or this file.
- Do not use `Femi_Kuti.jpg`. Do not kill browsers wholesale; stop only servers you started.
