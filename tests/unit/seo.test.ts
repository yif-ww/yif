import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { absoluteUrl, IDS, SITE_URL, telephone } from "../../lib/org-facts";
import { articleSchema, breadcrumbSchema, eventDateTime, eventSchema, siteGraph } from "../../lib/schema";
import { clip, pageMetadata } from "../../lib/seo";

describe("org facts", () => {
  it("builds absolute URLs without a trailing slash", () => {
    assert.equal(absoluteUrl("/"), SITE_URL);
    assert.equal(absoluteUrl("/about"), `${SITE_URL}/about`);
  });
  it("strips a phone number to digits and +", () => {
    assert.equal(telephone("+234 816 919 9745"), "+2348169199745");
    assert.equal(telephone("+1 (917) 703-0107"), "+19177030107");
  });
});

describe("eventDateTime", () => {
  const date = new Date("2026-08-14T00:00:00.000Z");
  it("reads the time as Nigerian time for Nigeria or no country", () => {
    assert.equal(eventDateTime(date, "9:30 AM", "Nigeria"), "2026-08-14T09:30:00+01:00");
    assert.equal(eventDateTime(date, "2:00 PM", null), "2026-08-14T14:00:00+01:00");
    assert.equal(eventDateTime(date, "12:15 AM", "NG"), "2026-08-14T00:15:00+01:00");
    assert.equal(eventDateTime(date, "12:00 PM", "Nigeria"), "2026-08-14T12:00:00+01:00");
  });
  it("trusts only the date for other countries or an unreadable time", () => {
    assert.equal(eventDateTime(date, "9:00 AM EDT", "United States"), "2026-08-14");
    assert.equal(eventDateTime(date, "All day", "Nigeria"), "2026-08-14");
    assert.equal(eventDateTime(date, null, "Nigeria"), "2026-08-14");
    assert.equal(eventDateTime(date, "25:00", "Nigeria"), "2026-08-14");
  });
});

describe("schema builders", () => {
  it("emits one NGO and one WebSite with the stable ids", () => {
    const graph = (siteGraph() as { "@graph": Array<Record<string, unknown>> })["@graph"];
    assert.deepEqual(graph.map((n) => n["@type"]), ["NGO", "WebSite"]);
    assert.equal(graph[0]["@id"], IDS.organization);
    assert.equal(graph[1]["@id"], IDS.website);
    assert.match(String(graph[0].description), /brainchild of Yoruba indigenes/);
  });
  it("numbers breadcrumbs from Home", () => {
    const list = breadcrumbSchema([{ name: "About", path: "/about" }]) as {
      itemListElement: Array<{ position: number; name: string; item: string }>;
    };
    assert.deepEqual(
      list.itemListElement.map((i) => [i.position, i.name, i.item]),
      [[1, "Home", SITE_URL], [2, "About", `${SITE_URL}/about`]],
    );
  });
  it("marks a sold-out tier and keeps the offer price", () => {
    const e = eventSchema({
      name: "Gala",
      startDate: "2026-08-14",
      path: "/events/gala",
      venue: { name: "Hall", country: "NG" },
      tiers: [
        { name: "Regular", price: 5000, currency: "NGN", remaining: 0 },
        { name: "VIP", price: 20000.5, currency: "NGN", remaining: 3 },
      ],
    }) as { offers: Array<{ price: string; availability: string }>; eventAttendanceMode: string };
    assert.equal(e.offers[0].availability, "https://schema.org/SoldOut");
    assert.equal(e.offers[1].availability, "https://schema.org/InStock");
    assert.equal(e.offers[1].price, "20000.50");
    assert.equal(e.eventAttendanceMode, "https://schema.org/OfflineEventAttendanceMode");
  });
  it("links the article publisher to the organisation", () => {
    const a = articleSchema({
      headline: "H", description: "D", path: "/blog/h", datePublished: "2026-01-01", dateModified: "2026-01-02",
      authorName: "A",
    }) as { publisher: { "@id": string } };
    assert.equal(a.publisher["@id"], IDS.organization);
  });
});

describe("page metadata", () => {
  it("sets canonical, Open Graph, Twitter and a default share image", () => {
    const m = pageMetadata({ title: "T", description: "D", path: "/x" });
    assert.equal(m.alternates?.canonical, "/x");
    assert.equal((m.openGraph as { url: string }).url, "/x");
    assert.deepEqual((m.twitter as { images: string[] }).images, ["/opengraph-image"]);
  });
  it("clips on a word boundary within the limit", () => {
    const out = clip("word ".repeat(60), 160);
    assert.ok(out.length <= 160);
    assert.ok(out.endsWith("…"));
    assert.equal(clip("short text", 160), "short text");
  });
});
