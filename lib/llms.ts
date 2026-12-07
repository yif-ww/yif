/**
 * Builders for /llms.txt and /llms-full.txt (llmstxt.org format; docs/SEO AEO
 * GEO Standard.md §7). Everything comes from `lib/org-facts.ts`, `lib/faq.ts`
 * and the database, so the files never go stale.
 */
import { buildFaq, FAQ_GROUPS, nairaRange } from "@/lib/faq";
import { formatCurrency } from "@/lib/currency";
import { getActiveTiers } from "@/lib/membership";
import { absoluteUrl, ORG } from "@/lib/org-facts";
import { prisma } from "@/lib/prisma";
import { YWD_EVENT } from "@/lib/yoruba-world-day-2026";

interface PostRef {
  title: string;
  slug: string;
  excerpt: string;
}
interface EventRef {
  title: string;
  slug: string;
  date: Date;
  location: string | null;
}

async function loadData() {
  const [tiers, posts, events] = await Promise.all([
    getActiveTiers().catch(() => []),
    prisma.blogPost
      .findMany({
        where: { isPublished: true },
        orderBy: { publishedAt: "desc" },
        take: 20,
        select: { title: true, slug: true, excerpt: true },
      })
      .catch((): PostRef[] => []),
    prisma.event
      .findMany({
        where: { isPublished: true },
        orderBy: { date: "asc" },
        take: 20,
        select: { title: true, slug: true, date: true, location: true },
      })
      .catch((): EventRef[] => []),
  ]);
  return { tiers, posts, events };
}

const oneLine = (s: string) => s.replace(/\s+/g, " ").trim();
const day = (d: Date) => d.toISOString().slice(0, 10);

function summary(): string {
  return `${ORG.name} (YIF) is a non-governmental organisation with Special Consultative Status at the United Nations Economic and Social Council (ECOSOC) since ${ORG.ecosoc.year}, registration number ${ORG.registrationNumber}. Established ${ORG.established}, it works for the unity, education, economic empowerment and cultural preservation of Yoruba people at home and in the diaspora. Head office: ${ORG.address.street}, ${ORG.address.locality}, ${ORG.address.region}, ${ORG.address.country}.`;
}

function eventLines(events: EventRef[]): string[] {
  const lines = [
    `- [${YWD_EVENT.title}](${absoluteUrl("/events/yoruba-world-day-2026")}): ${YWD_EVENT.dateLabel}, ${YWD_EVENT.venue}, ${YWD_EVENT.city}. Theme: ${YWD_EVENT.theme}.`,
  ];
  for (const e of events) {
    if (e.slug === YWD_EVENT.slug) continue;
    lines.push(`- [${e.title}](${absoluteUrl(`/events/${e.slug}`)}): ${day(e.date)}${e.location ? `, ${e.location}` : ""}.`);
  }
  return lines;
}

/** /llms.txt: name, summary, then sections of links with one-line descriptions. */
export async function buildLlmsTxt(): Promise<string> {
  const { posts, events } = await loadData();
  const link = (label: string, path: string, desc: string) => `- [${label}](${absoluteUrl(path)}): ${desc}`;
  const out = [
    `# ${ORG.name}`,
    "",
    `> ${summary()}`,
    "",
    "## About",
    link("About YIF", "/about", "Founding story, founding members, leadership, mission and global diaspora network."),
    link("Frequently asked questions", "/faq", "Direct answers about YIF, membership, donations, scholarships and contact."),
    "",
    "## Membership",
    link("Membership tiers and benefits", "/membership", "Annual membership tiers with prices in NGN, USD, GBP and EUR."),
    link("Apply for membership", "/membership/apply", "Online application."),
    "",
    "## Programs",
    link("Programs and initiatives", "/programs", "Karo-Ojire economic empowerment, scholarships, annual events and awards, youth development."),
    link("Scholarship program", "/programs/scholarship", "2024–2025 scholarship for Yoruba indigenes: eligibility and fee."),
    link("Youth program", "/programs/youth", "Youth development and empowerment."),
    "",
    "## Events",
    link("Events and conferences", "/events", "Upcoming and past YIF events with online tickets."),
    ...eventLines(events),
    "",
    "## Donate",
    link("Donate", "/donate", "One-time or monthly gifts in NGN, USD, EUR or GBP, to the General Fund or a designated fund."),
    "",
    "## News",
    link("News and blog", "/blog", "News, cultural insights and community updates."),
    ...posts.map((p) => link(p.title, `/blog/${p.slug}`, oneLine(p.excerpt))),
    "",
    "## Contact",
    link("Contact YIF", "/contact", `${ORG.emails[0]}, ${ORG.phones[0]}, WhatsApp; head office in Lagos.`),
    "",
    "## Optional",
    link("Full text for language models", "/llms-full.txt", "About, programs, membership and FAQ as Markdown."),
    link("Gallery", "/gallery", "Photos and videos from YIF events."),
    "",
  ];
  return out.join("\n");
}

/** /llms-full.txt: the About, programs, membership, events and FAQ text as Markdown. */
export async function buildLlmsFull(): Promise<string> {
  const { tiers, posts, events } = await loadData();
  const faq = buildFaq(tiers);
  const range = nairaRange(tiers);
  const a = ORG.address;

  const out: string[] = [
    `# ${ORG.name}`,
    "",
    `> ${summary()}`,
    "",
    `Website: ${SITE()}  ·  Last updated: ${ORG.updated.label}`,
    "",
    "## About YIF",
    "",
    ORG.description,
    "",
    "### Key facts",
    "",
    `- Full name: ${ORG.name} (also ${ORG.alternateNames.join(", ")})`,
    `- Registration number: ${ORG.registrationNumber}`,
    `- Established: ${ORG.established}`,
    `- United Nations status: ${ORG.ecosoc.status}`,
    `- Head office: ${a.street}, ${a.locality}, ${a.region}, ${a.country}`,
    `- Motto: "${ORG.motto.yoruba}" (${ORG.motto.english})`,
    `- Founding: ${ORG.founding}. YIF names no single founder; its 14 founding members are listed at ${absoluteUrl("/about#founding-members")}.`,
    "",
    "### Mission",
    "",
    "YIF's mission is to reach out to corporate bodies, traditional rulers, leaders, organisations and the sons and daughters of the Yoruba race for progress and unity, and to strengthen Yoruba cultural values, mainly through formal teaching and learning in schools, colleges and abroad.",
    "",
    "## Programs",
    "",
    "- **Karo-Ojire Economic Empowerment Project**: a cooperative economy initiative, run through Karo-Ojire Investments Limited, for ownership and future employment of participants and self-employment, especially for widows and disabled people.",
    "- **Scholarship Program 2024–2025**: for Yoruba indigenes with academic merit and financial need; registration fee ₦5,000 (about $14 or £11); apply through the member portal.",
    "- **Annual events and awards**: once a year an illustrious son of Yoruba is honoured with an award and a staff of distinction in the Order of Odua.",
    "- **Youth development and empowerment**: tools, networks and opportunities for young Yorubas at home and in the diaspora.",
    "",
    `More: ${absoluteUrl("/programs")}`,
    "",
    "## Membership",
    "",
    tiers.length
      ? `Membership is renewed each year and has ${tiers.length} tier${tiers.length === 1 ? "" : "s"}${range ? `, from ${formatCurrency(range.low, "NGN")} to ${formatCurrency(range.high, "NGN")} a year in naira` : ""}. Prices are also set in US dollars, pounds and euros.`
      : "Membership is renewed each year, with prices in naira, US dollars, pounds and euros.",
    "",
    ...tiers.map((t) => {
      const p = (["NGN", "USD", "GBP", "EUR"] as const)
        .map((c) => {
          const x = t.prices.find((y) => y.currency === c);
          return x ? formatCurrency(x.amount, c) : null;
        })
        .filter(Boolean)
        .join(" / ");
      return `- **${t.name}**${p ? `: ${p} a year` : ""}${t.description ? `. ${oneLine(t.description)}` : ""}`;
    }),
    ...(tiers.length ? [""] : []),
    `Details and application: ${absoluteUrl("/membership")}`,
    "",
    "## Events",
    "",
    ...eventLines(events),
    "",
    "## News",
    "",
    ...posts.map((p) => `- [${p.title}](${absoluteUrl(`/blog/${p.slug}`)}): ${oneLine(p.excerpt)}`),
    "",
    "## Frequently asked questions",
    "",
  ];

  for (const group of FAQ_GROUPS) {
    out.push(`### ${group}`, "");
    for (const item of faq.filter((i) => i.group === group)) {
      out.push(`#### ${item.question}`, "", item.answer, "");
      for (const d of item.detail ?? []) out.push(`- ${d}`);
      if (item.detail?.length) out.push("");
    }
  }

  out.push("## Contact", "", `- Email: ${ORG.emails.join(", ")}`, `- Phone: ${ORG.phones.join(", ")}`, `- WhatsApp: ${ORG.whatsapp}`, `- Website: ${absoluteUrl("/contact")}`, "");
  return out.join("\n");
}

function SITE(): string {
  return absoluteUrl("/");
}
