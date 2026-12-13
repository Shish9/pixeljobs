import type { Locale } from "@/i18n/config";
import { LEGAL_KEYS, type LegalSet } from "./types";

const loaders: Record<Locale, () => Promise<{ default: LegalSet }>> = {
  en: () => import("./en"),
  ar: () => import("./ar"),
  ckb: () => import("./ckb"),
  kmr: () => import("./kmr"),
};

/**
 * Sections the English set has marked with a key (`k`) and a translation does not yet carry are appended in English,
 * so new rules reach every language at once while the owner reviews the translations.
 */
export async function getLegal(locale: Locale): Promise<LegalSet> {
  const own = (await loaders[locale]()).default;
  if (locale === "en") return own;
  const en = (await loaders.en()).default;
  const merged = {} as LegalSet;
  for (const key of LEGAL_KEYS) {
    const have = new Set(own[key].sections.map((s) => s.k).filter(Boolean));
    const fallback = en[key].sections.filter((s) => s.k && !have.has(s.k));
    merged[key] = { ...own[key], sections: [...own[key].sections, ...fallback] };
  }
  return merged;
}
