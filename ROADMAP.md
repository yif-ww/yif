# YIF Roadmap: December 2026

## Source

Planning session with the project owner on 2026-12-06 (Opus). Every decision below was made by the owner in that session. Authorities, by workstream:

| Workstream | Authority |
| :--- | :--- |
| Website | `docs/Product Requirements Document (PRD).md`, `docs/YIF Website Content Inventory.md` |
| Search (SEO, AEO, GEO) | `docs/SEO AEO GEO Standard.md` |
| Community | `docs/community/YIF Community PRD.md`, `docs/community/YIF Community Architecture.md` |
| Mobile app | `docs/YIF Member App PRD.md`, `docs/YIF Member App Build Plan.md`, `docs/M2 Release Checklist.md` |

## Goal

1. Update yifww.org: a slideshow of Yoruba icons in the homepage hero, an About page that calls YIF the brainchild of Yoruba indigenes worldwide, and search visibility that is excellent for Google, answer engines (AEO) and AI assistants (GEO).
2. Get the member app working on the live site, then finish and release it.
3. Build **YIF Community** at `community.yifww.org`: a Skool-style community where Yoruba indigenes worldwide meet, learn and buy courses, starting from a copy of the Singletree code.

## How to run this

- Open a new chat in this workspace and type `/execute`. Do one item per chat.
- `/execute` reads `HANDOFF.md`, then takes the first item below whose status is `planned` or `in-progress`.
- Items marked `blocked` are skipped until the owner clears the blocker. Clear one by editing its status to `planned`.
- Each plan in `plans/` is complete. Do not re-plan with `/plan`, and do not re-ask the decisions listed below.

## Repositories

| Name | Path | Notes |
| :--- | :--- | :--- |
| yif | `c:\Users\rexed\codes\yif` | Website. This roadmap, `plans/` and `HANDOFF.md` live here for every workstream |
| yif-mobile | `c:\Users\rexed\codes\yif-mobile` | Flutter member app |
| yif-community | `c:\Users\rexed\codes\yif-community` | Created by item 07 |
| singletree | `c:\Users\rexed\codes\singletree` | Read-only source for item 07. Never modify it |

## Items

| # | Item | Repo | Source | Status | Plan |
|---|------|------|--------|--------|------|
| 01 | website-hero-icons | yif | Owner request; SEO standard §6 | planned (concept B) | plans/01-website-hero-icons.md |
| 02 | website-founding-story | yif | Owner request; Content Inventory §1.1 | planned | plans/02-website-founding-story.md |
| 03 | website-seo-foundation | yif | SEO standard §1–4 | planned | plans/03-website-seo-foundation.md |
| 04 | website-aeo-geo | yif | SEO standard §5–7 | planned | plans/04-website-aeo-geo.md |
| 05 | mobile-go-live | yif, yif-mobile | Build Plan §7; M2 Release Checklist | planned (owner at Vercel and with the phone) | plans/05-mobile-go-live.md |
| 06 | website-community-sso | yif | Community Architecture §2, §5 | planned | plans/06-website-community-sso.md |
| 07 | community-scaffold | yif-community | Community PRD §2; Architecture §1 | planned | plans/07-community-scaffold.md |
| 08 | community-identity | yif-community | Community PRD §4.1; Architecture §2 | planned (needs 06) | plans/08-community-identity.md |
| 09 | community-spaces-feed | yif-community | Community PRD §4.2–4.3 | planned | plans/09-community-spaces-feed.md |
| 10 | community-courses-commerce | yif-community | Community PRD §4.4–4.5; Architecture §4–5 | planned | plans/10-community-courses-commerce.md |
| 11 | community-gamification | yif-community | Community PRD §4.6 | planned | plans/11-community-gamification.md |
| 12 | community-messages | yif-community | Community PRD §4.7 | planned | plans/12-community-messages.md |
| 13 | community-member-map | yif-community | Community PRD §4.8 | planned | plans/13-community-member-map.md |
| 14 | community-public-seo | yif-community | SEO standard §8; Community PRD §5 | planned | plans/14-community-public-seo.md |
| 15 | community-launch | yif-community, yif | Community PRD §7–8 | planned (owner creates cloud accounts) | plans/15-community-launch.md |
| 16 | mobile-finish-release | yif, yif-mobile | Build Plan §M8–M9 | blocked: Firebase project, Sentry DSN, Apple/Google developer accounts | plans/16-mobile-finish-release.md |
| 17 | mobile-community | yif-mobile, yif-community | Community Architecture §8 | blocked: after 15 is live | plans/17-mobile-community.md |

Order notes: 06 must be done before 08. Items 09 to 13 can run in any order after 08, but 10 before 11 (level-locked courses), and 11 before 12 (direct messages are gated by level).

## Decisions already made (do not re-ask)

**Website**
- The hero becomes a slideshow of iconic Yoruba figures: royals, historic leaders, arts and culture, and diaspora figures. No serving politicians and no clergy, so it stays non-partisan and neutral on faith.
- The current sacred-places slideshow moves to its own "Yoruba Heritage Sites" band lower on the homepage.
- Hero layout: **concept B, full-bleed portrait**, as drawn on the design canvas (desktop and phone): https://claude.ai/artifact/NNrMNeovj39Tf3PVbguPas
- About page: YIF is "the brainchild of Yoruba indigenes" worldwide. No single founder is named in the story text. All 14 founding members from the original site are listed A to Z by surname. The two known titles (Founding Chairman, Founding President/CEO) are kept as roles, and everyone else is "Founding Member".
- Search: build for SEO, AEO and GEO as one standard (`docs/SEO AEO GEO Standard.md`). AI crawlers are allowed.

**Community**
- Name: **YIF Community**, at **community.yifww.org**, in a new repo (`yif-community`) that starts from a copy of Singletree's code. The owner confirmed the right to reuse that code.
- Access: free to join with a YIF account. Courses are sold one by one. Paid YIF members get courses free or discounted by tier, set per course by an admin.
- One login: the YIF website is the only place accounts and passwords live, and the community trusts it (Architecture §2).
- First version includes everything Singletree has (feed, courses with video, certificates, live-session calendar, member directory, Q&A, notifications), plus points, levels and leaderboard, chapter spaces, direct messages and a diaspora member map.
- YIF runs all courses. Teachers are credited, and all money goes to YIF's Paystack and Stripe accounts. No revenue share.
- Course content is not ready. Build with draft (unpublished) course outlines only. Never show made-up lessons publicly.

**Mobile**
- Plan the remaining app work, and design the community so it can appear inside the app later (item 17).

**Working rules**
- Commit each finished item (owner, 2026-12-06). Branches and messages are in `HANDOFF.md`, "Commits". Never push, merge into `main` or deploy without the owner's OK.

## Open questions (owner)

1. Is the current Alaafin, Oba Abimbola Akeem Owoade I, a YIF Grand Patron? Item 02 marks the late Alaafin Lamidi Adeyemi as "Late" either way, and adds the current Alaafin as a patron only if the owner says yes.
2. Name spellings in the founding list. Item 02 uses the common published spellings: Frederick Fasehun (not Fasheun), Mobolaji Osomo (not Oshomo), Okunade Sijuwade (not Okuade Sijuade). Correct them if YIF writes them differently.
3. Yoruba level names for gamification (item 11) need a Yoruba speaker to confirm spelling and tone marks.
4. Social profiles beyond Facebook, Instagram and X (YouTube, LinkedIn, TikTok?), and whether YIF has a Wikipedia or Wikidata entry or a UN ECOSOC NGO database page (items 03 and 04).
5. Google Search Console and Bing Webmaster Tools access for yifww.org (items 03 and 04).
6. Default tier benefits for courses (Community PRD §4.4 proposes Gold and Platinum free, Silver 50% off). Admins can change them at any time.
