## Item

14 — community-public-seo. Public, indexable community pages that rank and get cited, with everything private kept out of search.

## Source

`docs/SEO AEO GEO Standard.md` (all, especially §4 and §8), `docs/community/YIF Community PRD.md` §5.

## Goal

Visitors and crawlers can read the landing page, course catalog and course pages, public events, chapters, public answers, the public map and the levels page, each with metadata, Open Graph images and valid JSON-LD. `/app` and `/admin` are never indexed.

## Approach

1. **Landing `/`**: what YIF Community is (answer-first: "YIF Community is the online home of the Yoruba Indigenes' Foundation, where Yoruba indigenes worldwide connect, learn and organise. It is free to join."), chapters strip, featured published courses, upcoming public events, member count and country count (from item 13), and "Join free" and "Sign in" buttons (item 08). Testimonials only from posts an admin marked featured **and** whose author ticked consent (add a `featuredConsent` flag to `Post` if missing).
2. **`/courses` and `/courses/[slug]`** (published only): outcomes, audience, curriculum (module and lesson titles, preview lessons playable), teacher, price (member benefits such as "Free for Gold members" appear only when the course has tier rules, and are shown generally, not per viewer), FAQ, and a buy or enrol button that goes into `/app`. JSON-LD `Course` per standard §4 plus `FAQPage` for the course FAQ and `BreadcrumbList`.
3. **`/events` and `/events/[slug]`**: public events only, `Event` JSON-LD with `VirtualLocation` (no meeting link in public HTML).
4. **`/chapters` and `/chapters/[slug]`**: about, leads (names and photos only if they agree; default first name and initial), member count, upcoming public events, and a "Join this chapter" button.
5. **`/answers/[slug]`**: promoted "Ask YIF" questions (item 09's admin action to promote, with the asker shown as "A member" unless `askerConsent`), `QAPage` JSON-LD.
6. **Also public**: `/map` (item 13), `/levels` (item 11), `/about`, `/guidelines`, `/credits` and the legal pages.
7. **Site-wide**: `app/robots.ts` (standard §2, community disallow list), `app/sitemap.ts` (published courses, public events, chapters, answers, with `lastModified`), `llms.txt` and `llms-full.txt` (community summary, courses list, chapters, links to yifww.org), root `WebSite` JSON-LD with `publisher` = `https://www.yifww.org/#organization`, `metadataBase` and the title template, per-page canonical URLs, Open Graph images (`next/og`) for the default, each course, event and chapter, and `noindex` set in the `app/app/layout.tsx` and `app/admin/layout.tsx` metadata.
8. **Cross-links**: the footer links to yifww.org About, Membership, Donate and FAQ; course pages mention the member benefits with a link to yifww.org/membership.
9. **Performance**: the standard's §6 targets on `/`, `/courses` and one course page.

## Files likely touched

`app/page.tsx`, `app/courses/**`, `app/events/**`, `app/chapters/**`, `app/answers/**`, `app/about`, `app/guidelines`, `app/robots.ts`, `app/sitemap.ts`, `app/llms.txt/route.ts`, `app/llms-full.txt/route.ts`, `app/opengraph-image.tsx` and per-route ones, `components/seo/*` (copy `JsonLd` and `Breadcrumbs` from the website), `lib/org-facts.ts` (copy of the website's, or fetch from it), layouts.

## Out of scope

Indexing any member-generated content other than consented testimonials and promoted answers.

## Definition of done

- [ ] The standard's §9 checklist passes for `/`, `/courses`, one course, one chapter and one answer.
- [ ] `curl` of `/app` (signed out) redirects, and a signed-in `/app` page carries `noindex`.
- [ ] No meeting links or private member data in any public HTML (spot-check with `curl`).
- [ ] `pnpm lint` and `pnpm build` pass.
