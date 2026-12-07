## Item

02 — website-founding-story. The About page presents YIF as the brainchild of Yoruba indigenes worldwide, lists all founding members A to Z with roles, and fixes factual errors.

## Source

Owner request (2026-12-06). `docs/YIF Website Content Inventory.md` §1.1 (14 founding names) and §2.2 (patrons).

## Goal

No page says one person founded YIF. The founding story credits the collective, the founding-members list is complete, alphabetical and role-labelled, and patron and icon facts are accurate.

## Approach

1. **Timeline card** in `components/about/FoundingStory.tsx` (the 2005/06 entry). Title: "A Shared Vision Takes Shape". Text (use as written; the owner may adjust the wording later):
   > The Yoruba Indigenes' Foundation is the brainchild of Yoruba indigenes at home and across the diaspora: traditional rulers, statesmen, scholars, professionals and community leaders who shared one conviction, that Yoruba people, wherever they live, are stronger together. In 2005/06 that shared vision became YIF.
2. **Founding members box** (replaces "Our Founding Figures"). Eyebrow "The brainchild of many", heading "Our Founding Members", intro line "YIF was not the work of one person. These are the men and women who came together to give it shape." Data as `{ name, role, sortKey }`, sorted by `sortKey` (never by parsing names):

| sortKey | name | role |
| :--- | :--- | :--- |
| Adebayo | Late General Adeyinka Adebayo (rtd.) | Founding Member |
| Adegbite | Late Dr. Lateef Adegbite | Founding Member |
| Awosika O | Chief Mrs. Oseyemi Awosika | Founding Member |
| Awosika W | Chief Mrs. Winifred Awosika | Founding Member |
| Fasehun | Late Dr. Frederick Fasehun | Founding Member |
| Gbadamosi | Chief Rasheed Abiodun Gbadamosi | Founding Member |
| Jimoh | Alhaji Saola Bamidele Jimoh | Founding Member |
| Oguntoke | Pastor Folorunsho Oguntoke | Founding Member |
| Olagoroye | Mrs. Olagoroye Oluyemisi Abisola | Founding Member |
| Olumide | Comrade Dr. Aderibole Olumide | Founding President/CEO |
| Olusola | Late Chief Ambassador Segun Olusola | Founding Chairman |
| Onibile | Mr. Dayo Onibile | Founding Member |
| Osomo | Chief Mrs. Mobolaji Osomo | Founding Member |
| Sijuwade | Late Oba Okunade Sijuwade, Olubuse II, Ooni of Ife | Founding Member |

   Render name with the role on its own line in small caps (the same card style as `LeaderCard`). The owner chose "all names, A to Z, known titles kept". The original site lists 14 names (the planning question said 13; 14 is correct).
3. **Spellings** (confirmed by the owner, 2026-12-06): Frederick Fasehun, Mobolaji Osomo, Okunade Sijuwade. Replace the old forms ("Fredrick Fasheun", "Oshomo", "Okuade Sijuade") everywhere: `grep -rniE "fasheun|fredrick|oshomo|okuade|sijuade" app components lib docs/*.md`.
4. **Leadership** (`components/about/LeadershipSection.tsx`): "Vice President (Co-founder)" becomes "Vice President · Founding Member". In `GRAND_PATRONS`, mark "HIM Oba Lamidi Olayiwola Adeyemi" as "Grand Patron (Late)", because he died on 22 April 2022. Do **not** add the current Alaafin, Oba Abimbola Akeem Owoade I: the owner confirmed he is not a YIF patron.
5. **Content inventory**: add a line under §1.1 recording the "brainchild" decision and its date.
6. **Fela's photo**: done by item 01 (public-domain photo in `public/image/yif-icons/fela-kuti.jpg`; `Femi_Kuti.jpg` deleted). Skip this step. If it were not done, replace `imageUrl` for `fela-kuti` in `lib/yoruba-icons.ts`. Use a licensed Fela photo from Wikimedia Commons (record the credit in `imageCredit`), or, if none exists, the card's no-photo treatment. Never the Femi Kuti photo.
7. Search for any remaining single-founder wording: `grep -rniE "founded by|founder of yif|co-?founder" app components lib emails docs/*.md`. Fix the hits that describe YIF's own founding (icons' biographies are fine).

## Files likely touched

`components/about/FoundingStory.tsx`, `components/about/LeadershipSection.tsx`, `lib/yoruba-icons.ts`, `docs/YIF Website Content Inventory.md`.

## Out of scope

Organization JSON-LD with the "brainchild" description (item 03), the FAQ answer "Who founded YIF?" (item 04), hero work (item 01).

## Definition of done

- [x] `/about` shows the new timeline text and 14 founding members in the order above.
- [x] The search in step 7 finds no single-founder wording about YIF.
- [x] The late Alaafin Adeyemi is marked "Late". (Fela's card no longer shows Femi Kuti: done in item 01.)
- [ ] `pnpm lint` and `pnpm build` pass; checked at 390 px and 1440 px. (Build passes and both sizes were checked. Files changed here lint clean; the whole-repo lint still fails on errors in other files, e.g. `AboutHero.tsx`, `MissionVisionSection.tsx`.)
