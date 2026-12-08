# SEO, AEO and GEO Standard

**Applies to:** yifww.org (website) and community.yifww.org (YIF Community)
**Written:** 2026-12-06
**Owner's goal:** every public page is easy for search engines to rank (SEO), for answer engines to quote as a direct answer (AEO), and for AI assistants such as ChatGPT, Perplexity, Claude, Gemini and Copilot to understand, trust and cite (GEO).

The three overlap. A page that is fast, server-rendered, factually consistent, clearly structured and marked up with structured data serves all three.

---

## 1. Principles

1. **One set of facts.** YIF's name, registration number, founding date, UN status, address and contacts come from one file (`lib/org-facts.ts`) and are never retyped. AI systems lose trust in an entity whose facts disagree across pages.
2. **Text in the HTML.** Everything that matters must be in the server-rendered HTML. Crawlers, AI fetchers in particular, often do not run JavaScript. Animated counters render their final number. Carousels render every slide's caption in the HTML.
3. **Answer first.** Important pages open with one or two plain sentences that answer the page's main question.
4. **Public by design, private by rule.** Marketing, course, event and answer pages are public and indexable. Member areas, admin, payments and APIs are never indexed.
5. **No invented facts.** Draft copy that needs a fact the repo does not have uses a visible `[TODO: …]` and is listed in `HANDOFF.md`. It is never guessed.

## 2. Crawling and indexing

- `app/robots.ts` and `app/sitemap.ts` (Next.js metadata files; read `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/01-metadata/robots.md` and `sitemap.md` first).
- **AI crawlers are allowed** (owner decision). Name them explicitly with `allow: "/"` so intent is clear: `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `Claude-SearchBot`, `Claude-User`, `PerplexityBot`, `Perplexity-User`, `Google-Extended`, `Applebot-Extended`, `Bingbot`, `CCBot`, `meta-externalagent`. If YIF later wants to stay out of AI training but remain in AI search, disallow only `GPTBot`, `ClaudeBot`, `Google-Extended`, `Applebot-Extended` and `CCBot`.
- **Disallow** for all agents: `/admin`, `/dashboard`, `/api/`, `/payment/`, `/join/` (website) and `/app/`, `/admin`, `/api/` (community).
- **noindex** (metadata `robots: { index: false, follow: false }`) on every signed-in, admin, payment-result, password and invitation page, set in the route group's `layout.tsx` so no page is missed.
- **Sitemap** lists every public URL with `lastModified` from the database where one exists (blog posts, events, courses, chapters, public answers). Revalidate at least hourly.
- **Canonical URLs**: `https://www.yifww.org/...` and `https://community.yifww.org/...`, set with `alternates.canonical` on every public page. The apex `yifww.org` redirects permanently (308) to `www` (a Vercel domain setting the owner checks).
- **Status codes**: a missing post, event or course calls `notFound()` (real 404). No soft 404s.
- **Verification tags** read from env vars `GOOGLE_SITE_VERIFICATION` and `BING_SITE_VERIFICATION` via the `verification` metadata field. Submit both sitemaps in Google Search Console and Bing Webmaster Tools. Bing's index feeds ChatGPT search and Copilot.

## 3. Metadata

- Root layout: `metadataBase`, a title template `"%s | Yoruba Indigenes' Foundation"` (community: `"%s | YIF Community"`), and a default description.
- Every public page: a unique `title` (at most 60 characters), `description` (120 to 160 characters, containing the page's main fact), `openGraph` and `twitter` (`summary_large_image`).
- Open Graph images, 1200×630: a branded default (`app/opengraph-image.tsx` with `next/og`: navy `#1a2744`, gold `#c9913d`, the logo, the page title in Cormorant Garamond) and per-item images for blog posts, events, courses and chapters.
- One `<h1>` per page. Headings in order. Descriptive link text (never "click here"). Every meaningful image has real `alt` text, and decorative images have `alt=""`.

## 4. Structured data (JSON-LD)

Render with one `JsonLd` server component that escapes `<` as `<` (see `node_modules/next/dist/docs/01-app/02-guides/json-ld.md`). Use stable `@id`s so the website and the community describe one entity:

| `@id` | Type | Where |
| :--- | :--- | :--- |
| `https://www.yifww.org/#organization` | `NGO` | Website root layout. The community references it and never redefines it |
| `https://www.yifww.org/#website` | `WebSite` | Website root layout |
| `https://community.yifww.org/#website` | `WebSite` | Community root layout, `publisher` = the organization `@id` |

**Organization (`NGO`)** fields: `name` "Yoruba Indigenes' Foundation"; `alternateName` ["YIF", "YIF Worldwide"]; `url`; `logo` (512×512); `description` (includes "the brainchild of Yoruba indigenes at home and in the diaspora"); `foundingDate` "2005"; `identifier` (a `PropertyValue` named "Registration number", value "IT 28744"); `award` "Special Consultative Status with the United Nations Economic and Social Council (ECOSOC), 2018"; `slogan` (the motto); `areaServed` "Worldwide"; `sameAs` (social profiles, Wikidata and the UN ECOSOC NGO database page once known); `contactPoint`; `address`; `potentialAction` [`DonateAction` → /donate, `JoinAction` → /membership].

**Per page:**

| Page | Types |
| :--- | :--- |
| Every non-home public page | `BreadcrumbList` |
| Event pages | `Event`: `startDate`/`endDate` with time-zone offset (`+01:00` for Nigeria), `eventStatus`, `eventAttendanceMode`, `location` (`Place` with `PostalAddress`, or `VirtualLocation`), `image`, `organizer` (organization `@id`), and one `offers` entry per ticket tier (price, currency, availability, `url`, `validFrom`) |
| Blog posts | `NewsArticle` or `Article`: `headline`, `image`, `datePublished`, `dateModified`, `author`, `publisher` (organization `@id`) |
| FAQ page | `FAQPage`. Google shows FAQ rich results only for a few authoritative sites, so expect no visual snippet. The markup still helps answer engines map questions to answers |
| Homepage icons and heritage band | `ItemList` of `Person` and `Place`, each with `sameAs` to Wikipedia |
| Community course pages | `Course` with `provider` (organization `@id`), `offers`, `hasCourseInstance` (`courseMode` "online"), `inLanguage`, `syllabusSections`, `instructor` (`Person`) |
| Community public answers | `QAPage` |
| Community chapters | `Organization` (`subOrganization` of the YIF `@id`) or `Place` |

Validate every type with https://validator.schema.org and Google's Rich Results Test before marking an item done.

## 5. Answer engine optimisation (AEO)

- **Answer-first summary**: one or two sentences at the top of /about, /programs, /membership, /donate, /programs/scholarship, event pages and course pages, stating who, what, when, where and how much in plain declarative language.
- **Question-shaped headings** where natural ("Who can apply for the scholarship?").
- **A real FAQ page** (`/faq` on the website; course FAQs in the community). Each answer opens with a 40 to 60-word direct answer, then gives detail.
- **Definitions and lists**: use `<dl>`, `<ol>` and `<table>` for facts, steps and comparisons. Answer engines lift them cleanly.
- **Visible dates**: "Published" and "Updated" on articles, "Last updated" on key reference pages.

## 6. Performance and rendering

Targets on a mid-range phone over 4G (Lighthouse mobile): LCP < 2.5 s, CLS < 0.1, INP < 200 ms. Lighthouse SEO 100, Accessibility ≥ 95.

- **Hero carousels**: only the first image is `priority` with `fetchPriority="high"`. Mount slide n+1 only once slide n is showing. Correct `sizes`. All captions are in the server HTML. Pause on hover and focus, a visible pause button, and no auto-advance or zoom under `prefers-reduced-motion`.
- Images through `next/image` (AVIF/WebP). Fonts through `next/font` (already the case). No layout shift from late images: always give width and height, or use `fill` in a sized box.
- Client components still server-render their first state. Check with `curl` that page text is in the HTML.

## 7. Generative engine optimisation (GEO)

- **Entity consistency**: `lib/org-facts.ts` feeds JSON-LD, the footer, About, FAQ and `llms.txt`.
- **`llms.txt`** at the site root (https://llmstxt.org format: an H1 with the name, a blockquote summary, then sections of links with one-line descriptions), plus **`llms-full.txt`** with the About, FAQ, programmes and membership text as Markdown. Generate both from route handlers so they never go stale.
- **Evidence and citations**: link outward to authoritative sources (the UN ECOSOC NGO database entry, Wikipedia pages of icons, partner sites). Use exact figures with their source and date.
- **Authorship and expertise**: articles name a real author with a short bio. YIF's leadership page shows roles, which builds trust.
- **Freshness**: keep `dateModified` honest. Update the FAQ when facts change.
- **Off-site signals** (owner tasks, listed in `HANDOFF.md`, not code): a Wikidata item for YIF; consistent name, address and phone across social bios and directories; Google Business Profile for the head office; listings in NGO directories; links from partners and chapters.

## 8. YIF Community specifics

- **Public, indexable**: landing page, course catalog and course pages, public events, chapters, the aggregate member map (counts by country only, no names), public answers that an admin promoted, "how levels work", About and legal pages.
- **Private, never indexed**: everything under `/app` (feed, profiles, messages, lessons) and `/admin`.
- Course pages are the community's main search surface: outcomes, curriculum outline, teacher, price, FAQ, plus preview lessons where an admin marks one free.
- Cross-link both ways: website nav, footer and homepage link to the community, and the community footer links to the website's About, Membership and Donate pages.

## 9. Done checklist (each item that touches public pages)

- [ ] `pnpm build` passes and `/robots.txt`, `/sitemap.xml` and `/llms.txt` return 200.
- [ ] `curl` of each changed page shows its main text and JSON-LD in the HTML.
- [ ] JSON-LD validates (schema.org validator, Rich Results Test on a preview URL).
- [ ] Lighthouse mobile meets §6 on the changed pages.
- [ ] Private pages carry `noindex`.
