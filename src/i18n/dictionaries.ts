import "server-only";
import type { Locale } from "./config";
import en, { type Dictionary } from "./dictionaries/en";
import type { DeepPartial } from "./merge";
import { buildDictionary } from "./owner-review";

const loaders: Record<Locale, () => Promise<DeepPartial<Dictionary>>> = {
  en: () => Promise.resolve(en),
  ar: () => import("./dictionaries/ar").then((m) => m.default),
  ckb: () => import("./dictionaries/ckb").then((m) => m.default),
  kmr: () => import("./dictionaries/kmr").then((m) => m.default),
};

/** The full dictionary for a locale: English with the locale's translations laid over it (merge.ts), except the strings still held back for owner review (owner-review.ts). */
export async function getDictionary(locale: Locale): Promise<Dictionary> {
  if (locale === "en") return en;
  return buildDictionary(en, await loaders[locale]());
}
