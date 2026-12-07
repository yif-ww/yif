import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildFaq, nairaRange, wordCount } from "../../lib/faq";
import type { TierWithPrices } from "../../lib/membership";

const tier = (name: string, ngn: number): TierWithPrices => ({
  id: name, slug: name.toLowerCase(), name, description: null, color: null, badge: null,
  sortOrder: 1, isActive: true,
  prices: [{ currency: "NGN", amount: ngn }, { currency: "USD", amount: ngn / 1000 }],
});

describe("FAQ", () => {
  const tiers = [tier("Basic", 5000), tier("Silver", 10000), tier("Gold", 20000), tier("Diamond", 50000)];

  for (const [label, list] of [["no tiers", []], ["four tiers", tiers]] as const) {
    it(`every direct answer is 40 to 60 words (${label})`, () => {
      for (const item of buildFaq([...list])) {
        const n = wordCount(item.answer);
        assert.ok(n >= 40 && n <= 60, `${item.id}: ${n} words`);
      }
    });
  }

  it("has unique ids and questions, and no TODO placeholders", () => {
    const items = buildFaq(tiers);
    assert.equal(new Set(items.map((i) => i.id)).size, items.length);
    assert.equal(new Set(items.map((i) => i.question)).size, items.length);
    assert.ok(items.every((i) => !/TODO/.test(i.answer + (i.detail ?? []).join(" "))));
  });

  it("states one registration number and one founding date", () => {
    const text = buildFaq(tiers).map((i) => i.answer).join(" ");
    assert.match(text, /IT 28744/);
    assert.equal(/IT \d{4,5}/.exec(text)?.[0], "IT 28744");
    assert.match(text, /2005\/06/);
  });

  it("computes the naira range from live tiers", () => {
    assert.deepEqual(nairaRange(tiers), { low: 5000, high: 50000 });
    assert.equal(nairaRange([]), null);
  });
});
