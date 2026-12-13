import { describe, expect, it } from "vitest";
import { getLegal } from "@/content/legal";
import { LEGAL_KEYS } from "@/content/legal/types";
import { locales } from "@/i18n/config";

const text = (doc: { intro: string; sections: { h: string; p: string[] }[] }) => [doc.intro, ...doc.sections.flatMap((s) => [s.h, ...s.p])].join("\n");

describe("policy text (#25)", () => {
  it("terms state the scam rules", async () => {
    const t = text((await getLegal("en")).terms);
    expect(t).toMatch(/application fee|fee to apply|pay to apply/i);
    expect(t).toMatch(/ID|identity/);
    expect(t).toMatch(/bank/i);
    expect(t).toMatch(/abroad/i);
    expect(t).toMatch(/second offence|second time/i);
  });
  it("terms and safety say payments are not guaranteed, without implying escrow or protection", async () => {
    const en = await getLegal("en");
    expect(text(en.terms)).toMatch(/does not guarantee/i);
    expect(text(en.safety)).toMatch(/does not guarantee/i);
    for (const k of LEGAL_KEYS) expect(text(en[k])).not.toMatch(/\bwe (will )?(refund|protect your payment)|money-back|buyer protection/i);
  });
  it("terms promise one email appeal answered within 7 days", async () => {
    const t = text((await getLegal("en")).terms);
    expect(t).toMatch(/one appeal/i);
    expect(t).toMatch(/by email/i);
    expect(t).toMatch(/7 days/);
  });
  it("the verified badge is explained as not a guarantee, and not claimed to exist yet", async () => {
    const t = text((await getLegal("en")).terms);
    expect(t).toMatch(/verified badge/i);
    expect(t).toMatch(/not a guarantee|does not mean .*trustworthy|not .*guaranteed trustworthy/i);
    expect(t).toMatch(/no verified badge yet|does not offer a verified badge yet|not available yet/i);
  });
  it("the other languages keep their own text and get the new English sections until reviewed", async () => {
    const en = await getLegal("en");
    for (const l of locales.filter((x) => x !== "en")) {
      const set = await getLegal(l);
      for (const k of LEGAL_KEYS) {
        const own = set[k].sections.map((s) => s.h);
        // Nothing of the reviewed-or-draft translation is dropped.
        expect(own.length).toBeGreaterThanOrEqual(en[k].sections.filter((s) => !s.k).length);
      }
      expect(text(set.terms)).toMatch(/one appeal/i); // English fallback for the new section
    }
  });
});
