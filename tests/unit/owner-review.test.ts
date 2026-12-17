import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import en from "@/i18n/dictionaries/en";
import ar from "@/i18n/dictionaries/ar";
import ckb from "@/i18n/dictionaries/ckb";
import kmr from "@/i18n/dictionaries/kmr";
import { mergeDictionary } from "@/i18n/merge";
import { HELD_BACK_KEYS, HELD_BACK_LEGAL, buildDictionary, holdBack } from "@/i18n/owner-review";
import { translate } from "@/i18n/translate";
import { getLegal } from "@/content/legal";
import { LEGAL_KEYS } from "@/content/legal/types";

const drafts = { ar, ckb, kmr } as const;
const get = (d: object, key: string) => translate(d as never, key);
const flat = (o: object, p = ""): [string, string][] =>
  Object.entries(o).flatMap(([k, v]) => (typeof v === "string" ? [[p + k, v] as [string, string]] : flat(v as object, p + k + ".")));
const doc = fs.readFileSync(path.join(process.cwd(), "docs/needs-owner-review.md"), "utf8");

describe("the held-back list", () => {
  it("has no duplicates and every line is a real English string", () => {
    expect(new Set(HELD_BACK_KEYS).size).toBe(HELD_BACK_KEYS.length);
    for (const key of HELD_BACK_KEYS) expect(typeof get(en, key), key).toBe("string");
    for (const key of HELD_BACK_KEYS) expect(get(en, key).length, key).toBeGreaterThan(0);
  });
  it("is mentioned, line by line, in docs/needs-owner-review.md so the owner can find what each one says", () => {
    for (const key of HELD_BACK_KEYS) expect(doc, key).toContain(key);
    for (const key of HELD_BACK_LEGAL) expect(doc, `legal ${key}`).toMatch(new RegExp(`legal\\.${key}|\\b${key}\\b`));
  });
  it("includes every English string that talks about guarantees, escrow or money handling, if it has a draft", () => {
    const risky = /guarantee|escrow|hold(s)? (or process )?(money|payments)|handle money|process(es)? payments/i;
    for (const [key, text] of flat(en)) {
      if (!risky.test(text)) continue;
      const hasDraft = (Object.values(drafts) as object[]).some((d) => typeof get(d, key) === "string" && get(d, key) !== key && get(d, key) !== "");
      if (hasDraft) expect(HELD_BACK_KEYS, `${key}: "${text}" has a draft but is not held back`).toContain(key);
    }
  });
});

describe("what a visitor sees", () => {
  for (const [locale, overlay] of Object.entries(drafts)) {
    it(`${locale}: held-back strings are English, other drafts stay`, () => {
      const dict = buildDictionary(en, overlay);
      for (const key of HELD_BACK_KEYS) expect(get(dict, key), key).toBe(get(en, key));
      // Labels, buttons and navigation keep their drafts.
      for (const key of ["jobs.apply", "jobs.save", "nav.browseJobs", "nav.freelance", "jobs.newJob", "market.guidedNext"]) {
        expect(HELD_BACK_KEYS).not.toContain(key);
        if (get(overlay, key) && get(overlay, key) !== key) expect(get(dict, key), key).toBe(get(overlay, key));
      }
    });
  }
  it("a held-back string with a placeholder keeps the English placeholder, so it still fills in", () => {
    const dict = buildDictionary(en, ar);
    expect(translate(dict, "market.trustReviewed", { count: 3 })).toBe(translate(en, "market.trustReviewed", { count: 3 }));
  });
  it("emptying the list string by string shows that string's draft again, and only that one", () => {
    const key = "jobs.safety1";
    expect(get(ar, key)).toBeTruthy();
    const without = HELD_BACK_KEYS.filter((k) => k !== key);
    const dict = buildDictionary(en, ar, without);
    expect(get(dict, key)).toBe(get(ar, key));
    expect(get(dict, "jobs.safety2")).toBe(get(en, "jobs.safety2"));
    expect(buildDictionary(en, ar, [])).toEqual(mergeDictionary(en, ar));
  });
  it("English is unchanged, and the inputs are never mutated", () => {
    const before = JSON.stringify(en);
    holdBack(en, mergeDictionary(en, ar));
    expect(JSON.stringify(en)).toBe(before);
    const merged = mergeDictionary(en, ar);
    const snap = JSON.stringify(merged);
    holdBack(en, merged);
    expect(JSON.stringify(merged)).toBe(snap);
  });
  it("ignores a key that does not exist instead of failing", () => {
    expect(() => buildDictionary(en, ar, ["no.such.key", "jobs"])).not.toThrow();
  });
});

describe("policy pages", () => {
  const sections = (d: { intro: string; sections: { h: string; p: string[] }[] }) => [d.intro, ...d.sections.flatMap((s) => [s.h, ...s.p])].join("\n");
  it("show the English page in every language while they are held back", async () => {
    const english = await getLegal("en");
    for (const l of ["ar", "ckb", "kmr"] as const) {
      const set = await getLegal(l);
      for (const k of HELD_BACK_LEGAL) expect(sections(set[k]), `${l} ${k}`).toBe(sections(english[k]));
    }
  });
  it("hold back all four policy documents today", () => {
    expect([...HELD_BACK_LEGAL].sort()).toEqual([...LEGAL_KEYS].sort());
  });
  it("show a language's own draft again once that document leaves the list, and still add new English sections", async () => {
    const english = await getLegal("en");
    const set = await getLegal("ar", HELD_BACK_LEGAL.filter((k) => k !== "terms"));
    expect(sections(set.terms)).not.toBe(sections(english.terms));
    expect(sections(set.terms)).toMatch(/one appeal/i);
    expect(sections(set.privacy)).toBe(sections(english.privacy));
  });
});
