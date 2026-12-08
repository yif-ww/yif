/**
 * The FAQ as data (docs/SEO AEO GEO Standard.md §5, §7). The /faq page, its
 * FAQPage JSON-LD and llms-full.txt all read this, so they never disagree.
 *
 * Rules for every entry:
 * - `answer` is a direct answer of 40 to 60 words (a unit test checks this).
 * - Facts come from `lib/org-facts.ts`, the content inventory or live data.
 *   Never invent one. A fact the repo lacks goes on the HANDOFF.md owner list.
 */
import { formatCurrency, type SupportedCurrency } from "@/lib/currency";
import { ORG, telephone } from "@/lib/org-facts";
import type { TierWithPrices } from "@/lib/membership";
import { YWD_EVENT } from "@/lib/yoruba-world-day-2026";

export interface FaqLink {
  label: string;
  href: string;
}

export interface FaqItem {
  id: string;
  group: string;
  question: string;
  /** Direct answer, 40 to 60 words, plain text. */
  answer: string;
  /** Further paragraphs, plain text. */
  detail?: string[];
  links?: FaqLink[];
}

export const FAQ_GROUPS = ["About YIF", "Membership and giving", "Programs and events", "Contact"] as const;

/** Cheapest and dearest annual price in naira, or null when no tier is priced in naira. */
export function nairaRange(tiers: TierWithPrices[]): { low: number; high: number } | null {
  const ngn = tiers.flatMap((t) => t.prices.filter((p) => p.currency === "NGN").map((p) => p.amount));
  if (ngn.length === 0) return null;
  return { low: Math.min(...ngn), high: Math.max(...ngn) };
}

function membershipEntry(tiers: TierWithPrices[]): FaqItem {
  const range = nairaRange(tiers);
  const count = tiers.length;
  const tierWord = count === 1 ? "tier" : "tiers";
  const priced = range
    ? `, from ${formatCurrency(range.low, "NGN")} to ${formatCurrency(range.high, "NGN")} a year in naira`
    : "";
  const answer = count
    ? `Membership of YIF is renewed each year and comes in ${count} ${tierWord}${priced}, with prices also set in US dollars, pounds and euros. Create a free account, choose a tier and pay for one year. Once your payment is confirmed, you receive a membership number and access to the member portal.`
    : "Membership of YIF is renewed each year, with prices set in naira, US dollars, pounds and euros. Create a free account, choose a tier and pay for one year. Once your payment is confirmed, you receive a membership number and access to the member portal. Current tiers and prices are on the Membership page.";

  const detail = tiers.map((t) => {
    const prices = (["NGN", "USD", "GBP", "EUR"] as const)
      .map((c) => {
        const p = t.prices.find((x) => x.currency === c);
        return p ? formatCurrency(p.amount, c as SupportedCurrency) : null;
      })
      .filter(Boolean)
      .join(" / ");
    return `${t.name}${prices ? `: ${prices} a year` : ""}${t.description ? `. ${t.description}` : ""}`;
  });

  return {
    id: "how-to-become-a-member",
    group: "Membership and giving",
    question: "How do I become a member, and how much does membership cost?",
    answer,
    detail,
    links: [
      { label: "Membership tiers", href: "/membership" },
      { label: "Apply for membership", href: "/membership/apply" },
    ],
  };
}

/** All FAQ entries, in display order. Pass the active membership tiers for live prices. */
export function buildFaq(tiers: TierWithPrices[] = []): FaqItem[] {
  const a = ORG.address;
  const office = `${a.street}, ${a.locality}, ${a.region}, ${a.country}`;
  return [
    {
      id: "what-is-yif",
      group: "About YIF",
      question: "What is the Yoruba Indigenes' Foundation (YIF)?",
      answer: `The ${ORG.name} (YIF) is a non-governmental organisation with Special Consultative Status at the United Nations Economic and Social Council. It began in ${ORG.established} as the brainchild of Yoruba indigenes at home and in the diaspora, and works for Yoruba unity, education, economic empowerment and cultural preservation worldwide.`,
      detail: [
        "YIF's mission is to reach out to corporate bodies, traditional rulers, leaders, organisations and the sons and daughters of the Yoruba race for progress and unity, and to strengthen Yoruba cultural values, mainly through teaching and learning in schools, colleges and abroad.",
      ],
      links: [{ label: "About YIF", href: "/about" }],
    },
    {
      id: "is-yif-recognised-by-the-united-nations",
      group: "About YIF",
      question: "Is YIF recognised by the United Nations?",
      answer: `Yes. YIF has held Special Consultative Status with the United Nations Economic and Social Council (ECOSOC) since ${ORG.ecosoc.year}. This is a consultative relationship between the UN and a non-governmental organisation. It does not make YIF a UN agency, and the UN does not direct YIF's work.`,
      links: [{ label: "About YIF", href: "/about" }],
    },
    {
      id: "who-founded-yif",
      group: "About YIF",
      question: "Who founded YIF?",
      answer:
        "YIF was not founded by one person. It is the brainchild of Yoruba indigenes at home and in the diaspora, and its 14 founding members, including a Founding Chairman and a Founding President/CEO, are named on the About page. Traditional rulers, statesmen, scholars and professionals were among those who shared the vision.",
      links: [{ label: "Our founding members", href: "/about#founding-members" }],
    },
    {
      id: "when-was-yif-established",
      group: "About YIF",
      question: "When was YIF established, and where is it registered?",
      answer: `YIF was established in ${ORG.established} and is registered under number ${ORG.registrationNumber}. It was granted Special Consultative Status at the UN Economic and Social Council in ${ORG.ecosoc.year}. Its head office is at ${office}.`,
      links: [{ label: "About YIF", href: "/about" }],
    },
    {
      id: "what-does-yif-do",
      group: "About YIF",
      question: "What does YIF do?",
      answer:
        "YIF runs four core programs: the Karo-Ojire economic empowerment project, a scholarship program for Yoruba students, annual events and awards including the Order of Odua, and youth development. It also connects Yoruba communities around the world and works to strengthen Yoruba cultural values through education.",
      links: [{ label: "All programs", href: "/programs" }],
    },
    {
      id: "where-does-yif-operate",
      group: "About YIF",
      question: "Where does YIF operate?",
      answer:
        "YIF's head office is in Lagos, Nigeria. It has chapters and representatives abroad, including in the United Kingdom and Europe, the United States, Ireland, Austria and Portugal, and diaspora representatives in several other countries. The global diaspora section of the About page lists them.",
      links: [{ label: "Global diaspora", href: "/about#diaspora" }],
    },
    {
      id: "is-yif-political",
      group: "About YIF",
      question: "Is YIF a political organisation?",
      answer:
        "No. YIF's stated objectives call for non-partisan cooperation among Yoruba people at communal, local and international levels. It is a cultural, educational and economic-empowerment organisation, and it works with individuals, NGOs and international bodies that are friendly to Yoruba development rather than with any political party.",
    },
    {
      id: "what-does-the-motto-mean",
      group: "About YIF",
      question: `What does "${ORG.motto.yoruba}" mean?`,
      answer: `It is YIF's motto and means "${ORG.motto.english}". Word by word, it is a call for the unity, development and progress of all Yoruba people, together. It is the foundation's guiding line and appears in the footer of every page of this website.`,
    },
    membershipEntry(tiers),
    {
      id: "how-to-donate",
      group: "Membership and giving",
      question: "How can I donate, and how is my donation used?",
      answer:
        "You can donate on the YIF website in naira, US dollars, euros or pounds, as a one-time or monthly gift. Give to the General Fund, which supports all YIF activities, or choose the Scholarship Fund, Youth Development or Cultural Programs. Pay by card online and a receipt is emailed to you.",
      detail: [
        "The donation page gives examples of what gifts do: ₦500,000 funds one university scholarship for a year, ₦25,000 supports one young person in the leadership program, ₦10,000 helps preserve a piece of Yoruba cultural heritage, and ₦5,000 connects a diaspora family to community resources.",
      ],
      links: [{ label: "Donate", href: "/donate" }],
    },
    {
      id: "what-is-karo-ojire",
      group: "Programs and events",
      question: "What is the Karo-Ojire Economic Empowerment Project?",
      answer:
        "The Karo-Ojire Economic Empowerment Project is YIF's cooperative economy initiative, run through Karo-Ojire Investments Limited. It aims to give participants ownership and future employment, to create self-employment, especially for widows and disabled people, and to help Yoruba people break free from poverty by working together.",
      links: [{ label: "Programs", href: "/programs" }],
    },
    {
      id: "who-can-apply-for-the-scholarship",
      group: "Programs and events",
      question: "Who can apply for the YIF scholarship?",
      answer:
        "The YIF Scholarship Program 2024–2025 is open to Yoruba indigenes who show academic merit and financial need. Applicants pay a registration fee of ₦5,000, about $14 or £11, and apply through the member portal. Awards are for study at universities in Nigeria and abroad, and are made once a year.",
      links: [{ label: "Scholarship program", href: "/programs/scholarship" }],
    },
    {
      id: "what-is-yoruba-world-day",
      group: "Programs and events",
      question: "What is Yoruba World Day?",
      answer: `${YWD_EVENT.title} is a YIF gathering of leaders, scholars and the global Yoruba diaspora on ${YWD_EVENT.dateLabel} at the ${YWD_EVENT.venue}, ${YWD_EVENT.city}. Its theme is "${YWD_EVENT.theme}". A delegate pass costs $${YWD_EVENT.ticketPriceUsd}. Sponsorship and exhibition options are on the event pages.`,
      links: [
        { label: YWD_EVENT.title, href: "/events/yoruba-world-day-2026" },
        { label: "Delegate passes", href: "/events/yoruba-world-day-2026/tickets" },
      ],
    },
    {
      id: "how-to-contact-yif",
      group: "Contact",
      question: "How do I contact YIF?",
      answer: `Email ${ORG.emails[0]}, call ${ORG.phones[0]}, or message ${ORG.name} on WhatsApp. The head office is at ${office}. The Contact page also has a message form for questions about membership, events, scholarships and donations.`,
      detail: [
        `Phone numbers: ${ORG.phones.map((p) => `${p} (${telephone(p)})`).join("; ")}.`,
        `Email: ${ORG.emails.join("; ")}.`,
      ],
      links: [{ label: "Contact YIF", href: "/contact" }],
    },
  ];
}

/** Word count of a plain-text answer. */
export function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}
