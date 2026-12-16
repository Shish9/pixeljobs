import { describe, expect, it } from "vitest";
import { awaitingTranslation, mergeDictionary, unknownKeys } from "@/i18n/merge";
import en from "@/i18n/dictionaries/en";
import ar from "@/i18n/dictionaries/ar";
import ckb from "@/i18n/dictionaries/ckb";
import kmr from "@/i18n/dictionaries/kmr";
import { translate } from "@/i18n/translate";

const base = { a: "one", group: { b: "two", c: "three {n}" } };

describe("mergeDictionary", () => {
  it("renders the English string when a non-English key is missing", () => {
    const merged = mergeDictionary(base, { group: { b: "دوو" } });
    expect(merged.a).toBe("one");
    expect(merged.group.b).toBe("دوو");
    expect(merged.group.c).toBe("three {n}");
  });

  it("treats an empty string as untranslated", () => {
    expect(mergeDictionary(base, { a: "" }).a).toBe("one");
  });

  it("does not mutate the English dictionary", () => {
    mergeDictionary(base, { a: "x", group: { b: "y" } });
    expect(base).toEqual({ a: "one", group: { b: "two", c: "three {n}" } });
  });

  it("returns English unchanged for English or an empty partial", () => {
    expect(mergeDictionary(base, {})).toEqual(base);
  });

  it("works through translate() with placeholders", () => {
    const merged = mergeDictionary(base, {});
    expect(translate(merged, "group.c", { n: 3 })).toBe("three 3");
  });
});

describe("awaitingTranslation and unknownKeys", () => {
  it("lists keys that are missing or empty, with dotted names", () => {
    expect(awaitingTranslation(base, { group: { b: "y", c: "" } })).toEqual(["a", "group.c"]);
    expect(awaitingTranslation(base, base)).toEqual([]);
  });

  it("lists keys that exist in a translation but not in English", () => {
    expect(unknownKeys(base, { a: "x", extra: "y", group: { b: "y", nope: "z" } })).toEqual(["extra", "group.nope"]);
    expect(unknownKeys(base, base)).toEqual([]);
  });
});

describe("shipped dictionaries", () => {
  for (const [name, dict] of Object.entries({ ar, ckb, kmr })) {
    it(`${name}: every key exists in English, with the same placeholders`, () => {
      expect(unknownKeys(en, dict), `${name} has keys English does not`).toEqual([]);
      const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
      const flat = (o: object, p = ""): Record<string, string> =>
        Object.entries(o).reduce<Record<string, string>>((acc, [k, v]) => {
          const key = p ? `${p}.${k}` : k;
          if (typeof v === "string") acc[key] = v;
          else Object.assign(acc, flat(v as object, key));
          return acc;
        }, {});
      const e = flat(en);
      for (const [key, value] of Object.entries(flat(dict))) {
        if (value) expect(placeholders(value), `${name}:${key}`).toEqual(placeholders(e[key]!));
      }
    });

    it(`${name}: reports keys awaiting translation (informational)`, () => {
      const missing = awaitingTranslation(en, dict);
      if (missing.length) console.info(`[i18n] ${name}: ${missing.length} key(s) awaiting translation:\n  ${missing.join("\n  ")}`);
      expect(Array.isArray(missing)).toBe(true);
    });
  }
});
