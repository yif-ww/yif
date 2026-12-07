## Item

01 — website-hero-icons. Homepage hero becomes a slideshow of iconic Yoruba figures; the sacred-places slideshow moves to a "Yoruba Heritage Sites" band.

## Source

Owner request (2026-12-06). Concepts: https://claude.ai/artifact/NNrMNeovj39Tf3PVbguPas. `docs/SEO AEO GEO Standard.md` §4 (ItemList), §6 (carousels).

**Chosen concept: B, full-bleed portrait** (owner, 2026-12-06). Build the canvas frames "B · Full-bleed portrait — desktop" and "B · Full-bleed portrait — phone" as drawn:

- **Desktop:** the portrait fills the hero's right side, from about 28% of the width to the right edge, at full height (`object-fit: cover` with a focal point for each person). A navy gradient runs from the left (solid to about 28%, clear by about 66%) and up from the bottom. The text column on the left is unchanged. Slides cross-fade over 1.6 s with a slow zoom (scale 1.02 to 1.12 over 16 s). The caption (tag, name, role) and the slide dots sit at the bottom right, above the Ankara border.
- **Phone:** the portrait fills the whole hero, with the face in the top half. A navy gradient rises from the bottom to about 60%. Caption, badge, headline, motto, buttons and dots stack at the bottom. Store a separate `focalMobile` for each person.
- **Concept B needs sharp photos**: at least 1200 px on the short side after cropping. Use the original file from Wikimedia Commons, not a thumbnail. Anyone without a photo that large and freely licensed stays out of the hero (they remain in the icons wall), and is listed in `HANDOFF.md`.
- **Legibility:** check text contrast (4.5:1) over the gradient on every slide, at both sizes, with screenshots.

## Goal

yifww.org opens on a slow, beautiful slideshow of Yoruba icons, matching the chosen concept on desktop and phone. Every photo is properly licensed and credited, the hero stays fast (LCP < 2.5 s on mobile), and the places photos live on lower on the homepage.

## Approach

1. **Roster** in `lib/hero-icons.ts`, in this order: Ooni Adeyeye Enitan Ogunwusi (Ojaja II), Alaafin Abimbola Akeem Owoade I, Prof. Wole Soyinka, Chief Obafemi Awolowo, Funmilayo Ransome-Kuti, Fela Anikulapo-Kuti, Chief Hubert Ogunde, Chief MKO Abiola, Tunde Kelani, Hakeem Olajuwon, Anthony Joshua. Rule (owner): royals, history, arts and diaspora only; no serving politicians, no clergy. Before adding each person, confirm Yoruba heritage on their Wikipedia page. Drop anyone you cannot confirm and list them in `HANDOFF.md`.
   Each entry: `id`, `name`, `tag` (Royalty, Statesman, Activist, Arts & Letters, Music, Cinema, Sport, Democracy), `role` (one line, at most 90 characters, a fact from Wikipedia), `image { src, width, height, focal }` (focal = CSS `object-position`), `credit { author, license, sourceUrl }`, `iconId?` (the matching `lib/yoruba-icons.ts` id), `wikipediaUrl`.
2. **Photos.** Source from Wikimedia Commons only, with a license of Public Domain, CC0, CC BY or CC BY-SA, and record the author, license and file page URL. No watermarked, press-agency or copyrighted photos. Replace the watermarked Alaafin photo (`ALAAFIN_HIM_OBA_ABIMBOLA_AKEEM_OWOADE_1.jpg`) and Fela's photo (`Femi_Kuti.jpg` shows his son Femi), and fix `imageUrl` in `lib/yoruba-icons.ts` for Fela too. Minimum size for concept B: 1200 px on the short side after cropping. If there is no licensed photo of a person, leave them out; never use an unlicensed one. Save to `public/image/hero-icons/<id>.jpg`.
3. **Component.** Replace `components/home/HeroSlideshow.tsx` with `components/home/HeroIcons.tsx` for the chosen concept. Keep everything else in `HeroSection.tsx` (badge, registration line, headline, motto, blurb, buttons, Ankara border).
   - Server-render the full list (names, roles and credits in the HTML). A small client component only tracks the active slide.
   - Performance: only slide 1 has `priority` and `fetchPriority="high"`. Mount slide n+1's image only once slide n is showing. `sizes="(min-width: 1024px) 72vw, 100vw"` and `quality={70}`. The first portrait is the page's LCP element, so keep it light.
   - Accessibility: 5.5 to 6 s per slide; pause on hover and on keyboard focus; a visible pause/play button (WCAG 2.2.2); no auto-advance and no zoom under `prefers-reduced-motion`; caption region `aria-live="polite"`; labelled dot, previous and next buttons; left and right arrow keys.
   - Each slide has a "Learn more" link that opens that person in the existing icons wall (`IconsWall`, give it `id="icons"`) when `iconId` exists, else their Wikipedia page.
   - A "Photo credits" disclosure (a small `<details>` under the hero or in the footer) lists every credit, as CC BY and BY-SA require.
4. **Heritage band.** Move `PLACE_IMAGES` to `lib/heritage-sites.ts` and build `components/home/HeritageSites.tsx`: heading "Yoruba Heritage Sites", a horizontally scrolling (scroll-snap) row of lazy-loaded cards, each with name and location. Place it after `ProgramsSection` and before `IconsWall` in `app/(public)/page.tsx`.
5. **Structured data**: an `ItemList` of `Person` (with `sameAs` Wikipedia) for the hero icons, and an `ItemList` of `Place` for the heritage sites, through the `JsonLd` component (create it here if item 03 hasn't).
6. Apply the `frontend-design` skill if it is installed, otherwise `ui-ux-pro-max`. Match the canvas: navy `#1a2744`, gold `#c9913d`, Cormorant Garamond and DM Sans.

## Files likely touched

`lib/hero-icons.ts` (new), `lib/heritage-sites.ts` (new), `lib/yoruba-icons.ts`, `components/home/HeroIcons.tsx` (new), `components/home/HeroSlideshow.tsx` (remove), `components/home/HeroSection.tsx`, `components/home/HeritageSites.tsx` (new), `components/icons/IconsWall.tsx`, `app/(public)/page.tsx`, `public/image/hero-icons/*`.

## Out of scope

Headline or button copy changes; About page (item 02); site-wide SEO (item 03).

## Definition of done

- [x] The hero matches concept B at 1440 px and 390 px wide (compare with the canvas), with screenshots listed in `HANDOFF.md`.
- [x] Text contrast passes on every slide at both sizes.
- [x] Every hero photo has a recorded free license and appears in the credits; no `Femi_Kuti.jpg` and no watermarked photo is used anywhere.
- [x] `curl http://localhost:3000/` shows every icon's name and role in the HTML.
- [x] Keyboard and reduced-motion checks pass; the pause button works.
- [x] Lighthouse mobile on `/`: LCP < 2.5 s, CLS < 0.1. (2026-12-07: LCP 2.0 s, CLS 0, a11y 96, SEO 100, three runs.)
- [ ] `pnpm lint` and `pnpm build` pass. (Build passes. Lint: no errors in files changed for this item; 26 errors remain in files outside it.)
