## Item

04 — website-aeo-geo. Make YIF easy for answer engines and AI assistants to understand, quote and cite.

## Source

`docs/SEO AEO GEO Standard.md` §5–7 and §9. Needs item 03 (`lib/org-facts.ts`, `JsonLd`).

## Goal

A real FAQ, answer-first summaries on key pages, an "at a glance" fact box, `llms.txt` and `llms-full.txt`, all text server-rendered, and fast pages, so AI answers about YIF are correct and link to yifww.org.

## Approach

1. **`/faq` page** (`app/(public)/faq/page.tsx`), in sections, each answer opening with a 40 to 60-word direct answer and then detail with links. Draft from the content inventory, the PRD and live data (tier prices from the database). Questions:
   - What is the Yoruba Indigenes' Foundation (YIF)?
   - Is YIF recognised by the United Nations?
   - Who founded YIF? (Answer: the brainchild of Yoruba indigenes worldwide; link to the founding members on /about.)
   - When was YIF established, and where is it registered?
   - What does YIF do?
   - Where does YIF operate?
   - How do I become a member, and how much does membership cost?
   - How can I donate, and how is my donation used?
   - What is the Karo-Ojire Economic Empowerment Project?
   - Who can apply for the YIF scholarship?
   - What is Yoruba World Day?
   - Is YIF a political or religious organisation? (Non-partisan, open to every faith.)
   - What does "Fun Isokan, Idagbasoke ati Ilosiwaju Omo Yoruba Lapapo" mean?
   - How do I contact YIF?

   Add `FAQPage` JSON-LD. Never invent numbers or facts: a missing fact becomes `[TODO: …]` in the draft and goes on the `HANDOFF.md` list for the owner. Link the FAQ from the footer and /about.
2. **Answer-first summaries**: one or two sentences at the top of /about, /programs, /programs/scholarship, /programs/youth, /membership, /donate and the Yoruba World Day page, built from `org-facts`.
3. **"YIF at a glance"** on /about: a `<dl>` with registration IT 28744, established 2005/06, UN ECOSOC Special Consultative Status since 2019, presence in 19+ countries, the motto with its translation, and head office. Include "Last updated <date>".
4. **`llms.txt` and `llms-full.txt`** as route handlers (`app/llms.txt/route.ts`, `app/llms-full.txt/route.ts`, `Content-Type: text/plain; charset=utf-8`), following llmstxt.org: an H1 with the name, a blockquote summary, then sections (About, Membership, Programs, Events, Donate, News, Contact) of links with one-line descriptions. The full version adds the About, FAQ, programmes and membership text as Markdown, generated from the same sources.
5. **Server-rendered text check**: `curl` `/`, `/about` and `/programs` and confirm stats, icon names, timeline text and testimonials are in the HTML. Animated stat counters must render their final numbers in the HTML and only animate visually; fix `components/home/StatsSection.tsx` if needed.
6. **Authorship and dates**: blog posts show the author, published date and updated date. Add `author` to `NewsArticle`.
7. **Outbound evidence**: on /about, link the UN ECOSOC status to YIF's entry in the UN NGO database once the owner provides the URL (ROADMAP open question 2). Until then leave a `TODO` in `org-facts` and on the `HANDOFF.md` list.
8. **Performance pass** on `/`, `/about` and `/events/yoruba-world-day-2026` to the standard's §6 targets.
9. **Owner checklist** in `HANDOFF.md` (off-site, not code): create a Wikidata item, make social bios consistent, set up a Google Business Profile, submit sitemaps to Google and Bing, ask partners and chapters to link to yifww.org, and test "What is the Yoruba Indigenes' Foundation?" in ChatGPT, Perplexity and Google AI Overviews 4 to 6 weeks after release to record a baseline.

## Files likely touched

`app/(public)/faq/page.tsx` (new), `app/llms.txt/route.ts` (new), `app/llms-full.txt/route.ts` (new), `lib/org-facts.ts`, `lib/faq.ts` (new, the questions as data), `components/about/*`, `app/(public)/{programs,membership,donate}/**/page.tsx`, `components/home/StatsSection.tsx`, `components/layout/Footer.tsx`, `app/(public)/blog/[slug]/page.tsx`.

## Out of scope

Off-site work (owner). Community (item 14).

## Definition of done

- [ ] `/faq` is live with `FAQPage` JSON-LD that validates, and every unknown fact is on the `HANDOFF.md` owner list (none invented).
- [x] `/llms.txt` and `/llms-full.txt` return 200 as `text/plain`, with correct links.
- [x] `curl` confirms the step 5 text is in the HTML.
- [ ] Lighthouse mobile meets the standard's §6 targets on the three pages in step 8.
- [ ] `pnpm lint`, `pnpm build` and `pnpm test` pass.
