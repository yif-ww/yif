# YIF Community: Product Requirements

**Product:** YIF Community, at `https://community.yifww.org`
**Repo:** `c:\Users\rexed\codes\yif-community` (created by roadmap item 07 from a copy of Singletree)
**Written:** 2026-12-06, from decisions the owner made in the planning session
**Read with:** `docs/community/YIF Community Architecture.md`, `docs/SEO AEO GEO Standard.md`

---

## 1. Summary

YIF Community is where Yoruba indigenes worldwide meet, learn and organise: one feed and many chapter spaces, courses YIF sells, live sessions, a member directory and map, direct messages, and Skool-style points and levels that reward people who help others.

It is free to join with a YIF account. YIF earns from course sales. The platform can also give paid YIF members free or discounted courses by tier, which is a way to push people toward membership. That is built but switched off at launch: there are no course discounts yet (owner, 2026-12-06).

**Goals (first 12 months after launch)**

| Goal | Measure |
| :--- | :--- |
| A living community | 30% of members active in any 30 days |
| Course revenue | Course sales in NGN and USD, tracked in the admin revenue report |
| Membership growth | Share of community members who become paid YIF members |
| Diaspora reach | Members in 20+ countries on the member map |
| Search presence | Course and chapter pages indexed and cited (see the SEO standard) |

## 2. Starting point: what Singletree gives us

Singletree (`c:\Users\rexed\codes\singletree`, never modified) already has: a community feed with categories, comments, threaded replies and likes; a classroom of courses and lessons with Cloudinary video, transcripts, workbooks, progress and PDF certificates; a calendar of live sessions with RSVP, meeting links and replays; a member directory and profiles; "Ask the coach" Q&A; notifications; saved posts; discount codes; an admin area; and a privacy-acceptance gate.

**Removed for YIF:** the client's brand, copy, prices, testimonials and coach ("Dr. Olawolu"); the $199 lifetime membership and its checkout; the $1,500 coaching product; Singletree's own sign-in and sign-up; and its legal pages.

## 3. People and roles

| Role | Who | Can |
| :--- | :--- | :--- |
| Visitor | Not signed in | Read public pages: landing, course catalog and course pages, public events, chapters, public answers, the aggregate map |
| Member | Anyone with a YIF account (free) | Everything social. Buy courses |
| YIF paid member | A member with an active YIF membership (tier from the website) | As Member, plus a tier badge and tier course benefits |
| Chapter lead | Assigned by an admin, per chapter | Moderate their chapter's space, pin posts and create chapter events |
| Admin | YIF staff (website admins are community admins automatically) | Everything, including courses, prices, moderation and reports |

## 4. Features (first version)

### 4.1 Accounts, onboarding and profiles

- One YIF login (Architecture §2). Signing in on yifww.org signs you in here. "Join" sends visitors to the website's free sign-up, which returns them to the community.
- First visit: accept the community guidelines, privacy policy and terms (Singletree's gate, re-worded). Then set city and country, interests and suggested chapters. Then an onboarding checklist: introduce yourself, join a chapter, start a course, RSVP to a session.
- Profile: name and photo (from the YIF account), headline, bio, city and country, chapters, level, points, YIF tier badge (for example "Gold Member") and a "Verified YIF member" mark for active paid members. Map visibility and messaging privacy settings.

### 4.2 Spaces and chapters

- **Spaces**: a global space ("YIF Worldwide") plus one space per chapter (UK, USA, Brazil, Lagos and others; seeded from the website's diaspora list and editable by admins). Optional topic spaces (for example "Yoruba Language Corner") created by admins.
- Members join any chapter. One is suggested from their country. The home feed shows everything from the global space and the member's spaces.
- Each space has a description, cover image, leads, pinned posts, events and member count. A chapter's public page (§5) shows its About text and upcoming public events.

### 4.3 Feed

- Posts have an optional title and a body (sanitised rich text: bold, italic, lists, links), images, YouTube links shown as embeds, and polls. Each post has a category: General, Introductions, Wins, Questions, Events or Announcements (admins can add more).
- Comments with one level of replies, likes on posts and comments, @mentions (which notify), pins per space, saved posts and "copy link".
- Search across posts, comments, courses and members (Postgres full-text).
- **Moderation**: report a post, comment, message or member; a review queue for admins and the relevant chapter leads; hide or remove content; mute or ban members from the community. Rate limits on posting (stricter for level 1). Level 1 members cannot post links.

### 4.4 Courses

- Catalog (public), course pages (public) and the classroom for enrolled members.
- A course has a slug, title, subtitle, cover, outcomes, audience, curriculum (modules and lessons), teacher credit (name, title, photo, bio; no payouts), FAQ, language, and a status of draft or published. Lessons have Cloudinary video (signed, expiring URLs), transcript, workbook, and an optional "free preview" flag.
- **Access modes**, one per course: Free, Paid, or Level-unlocked (opens at level N, §4.6).
- **Prices** per currency: NGN, USD, GBP and EUR (admin sets each; any left blank is not offered).
- **Tier benefits**, per course, set by an admin: for each YIF tier, either free or a percentage off. **None at launch** (owner, 2026-12-06): every course starts with no tier benefits, so everyone pays the listed price. The feature is built and tested so YIF can add benefits later without code changes.
- Discount codes (Singletree's Discount model, re-pointed at courses), built but none created at launch. When a tier benefit and a code both apply, the larger saving wins. They never stack.
- Progress, completion and PDF certificates (Singletree's), with YIF branding and a verification URL on each certificate.
- **Launch content**: four draft course outlines, unpublished: "Learn Yoruba: Beginners", "Yoruba History and Culture", "Karo-Ojire: Cooperative Business" and "Scholarship and University Prep". Outlines only, with no invented lessons. YIF adds real lessons in the admin area before publishing.

### 4.5 Payments

- NGN through **Paystack**. USD, GBP and EUR through **Stripe**. YIF's existing accounts on both, the same ones the website uses.
- The server sets every price. Payments are confirmed by webhook and by verification on return, and applied exactly once (Architecture §5).
- Email receipt, "My purchases" in the account, and an admin revenue report with CSV export.
- Refund policy page (YIF's wording; owner to supply or approve).

### 4.6 Points, levels and leaderboard

- A member earns 1 point for each like their post or comment receives (removed if the like is removed). Self-likes don't count. A daily cap per liker-author pair stops farming.
- Nine levels. Default thresholds (admin-editable): 0, 10, 30, 75, 160, 400, 1,000, 2,500 and 6,000 points.
- Level names in Yoruba (admin-editable; a Yoruba speaker must confirm spelling and tone marks before launch). Proposed: 1 Àlejò (newcomer), 2 Ọmọ Ẹgbẹ́ (member), 3 Olùkópa (participant), 4 Aláápọn (hard worker), 5 Akíkanjú (brave one), 6 Ọlọ́gbọ́n (wise one), 7 Olùkọ́ (teacher), 8 Àgbà (elder), 9 Ìràwọ̀ Ẹgbẹ́ (star of the society). If not confirmed, show "Level N".
- Leaderboards for 7 days, 30 days and all time; the global board and a board per chapter; your own rank always shown.
- Unlocks: level-locked courses, starting direct messages (level 2), posting links (level 2).

### 4.7 Direct messages

- One-to-one conversations with text and images.
- Starting a conversation needs level 2 or above, unless the other person is an admin or chapter lead or has already messaged you. Members choose who can message them: anyone eligible, members of my chapters, or nobody.
- Block, report (the reported message and its context go to the moderation queue) and mute. Admins cannot read conversations unless one is reported. The privacy policy says so.
- Unread badge. An email if a message is still unread after 15 minutes (a setting).

### 4.8 Diaspora member map

- Opt-in, asked during onboarding and changeable in settings.
- Shows members at city level only, never an exact address. Signed-in members can open a city to see who is there (only members who opted in).
- The public map page shows only counts by country, for example "YIF members in 23 countries".

### 4.9 Calendar and live sessions

- Singletree's calendar, plus events per chapter (created by chapter leads) and global events. Times show in the viewer's own time zone. RSVP, an "Add to calendar" (.ics) link, the meeting link shown to members who RSVP'd, and replays.
- Events an admin marks public get a public page (§5).

### 4.10 Ask YIF

- Singletree's "Ask the coach", renamed "Ask YIF". Members ask, and admins or named experts answer. An admin can promote an answered question to a public answer page (with the asker's name removed unless they agreed).

### 4.11 Notifications and email

- In-app notifications (Singletree's), plus emails for mentions, replies, direct messages, purchases, level-ups and a daily or weekly digest. Each can be turned off. Emails use YIF's Resend account and match the website's email design.

### 4.12 Admin

- Singletree's admin area, re-pointed: members, courses (with prices and tier benefits), discounts, events, Ask YIF, posts, plus spaces and chapter leads, the moderation queue, levels and level names, and reports (members, active members, posts, enrolments, revenue by currency, CSV export).

## 5. Public pages and search

Follow `docs/SEO AEO GEO Standard.md` §8. Public: `/`, `/courses`, `/courses/[slug]`, `/events`, `/events/[id]` (public events only), `/chapters`, `/chapters/[slug]`, `/answers/[slug]`, `/map`, `/levels`, `/about`, `/guidelines` and the legal pages. Everything under `/app` and `/admin` is private and `noindex`.

## 6. Design

- The YIF brand from the website: navy `#1a2744`, gold `#c9913d`, terracotta `#c0553a`, green `#2d6a4f`, cream `#f5f0e8`; Cormorant Garamond headings and DM Sans body. Ankara and adinkra textures used sparingly.
- An app feel: a light, calm workspace with a navy sidebar on desktop and a bottom navigation on phones. Yoruba greetings and level names add warmth. English is the interface language.
- Mobile-first (most members are on phones). Accessible: WCAG 2.2 AA, keyboard use, `prefers-reduced-motion` respected.

## 7. Quality, privacy and safety

- Performance per the SEO standard §6. Pages usable on a slow 3G/4G connection.
- Every server action and route checks the user and their role on the server. Inputs validated with Zod. User content sanitised before rendering.
- Privacy: complies with Nigeria's NDPA and the UK/EU GDPR in spirit: data minimisation, consent for the map, account deletion that removes or anonymises the member's content (triggered from the website, Architecture §2.5), and a data export on request.
- Community guidelines written for YIF (respect across faiths and politics; no hate, harassment, scams or partisan campaigning).

## 8. Launch criteria

- [ ] A YIF website user signs in once and is signed in on the community, and signing out on either signs out of both.
- [ ] A non-member can sign up free from the community and land back in it.
- [ ] With no tier benefits set (the launch state), a paid member and a non-member see the same price. On a preview deployment, a test course with test rules shows the feature works: a "Gold: free" rule lets a Gold member enrol without paying, a "Silver: 50% off" rule halves the price, and removing the rules restores the full price.
- [ ] An NGN purchase (Paystack) and a USD purchase (Stripe) both unlock the course exactly once, including when the buyer closes the browser before returning.
- [ ] Points, levels and leaderboards update correctly. A level-locked course opens at its level.
- [ ] Direct messages respect level, privacy setting and blocks, and reports reach the queue.
- [ ] The map shows only opted-in members, at city level.
- [ ] Public pages pass the SEO standard's §9 checklist.
- [ ] No Singletree branding, copy, prices or names remain.

## 9. Not in the first version

Revenue share for outside teachers; group chats; course reviews and ratings; live-stream hosting (sessions use Zoom or Meet links); a Yoruba-language interface; the community inside the mobile app (roadmap item 17); paid community subscriptions.

## 10. Open questions (owner)

1. Yoruba level names (§4.6): confirmation by a Yoruba speaker.
2. Refund policy wording for courses.
3. Which chapters to seed, and who leads each.
4. Who answers "Ask YIF" questions (staff, or named experts per topic).
5. When to switch on tier benefits or discount codes (§4.4), and with what values. Not needed for launch.
