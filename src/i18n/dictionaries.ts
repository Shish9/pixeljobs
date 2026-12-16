import "server-only";
import type { Locale } from "./config";
import en, { type Dictionary } from "./dictionaries/en";
import { mergeDictionary, type DeepPartial } from "./merge";

const loaders: Record<Locale, () => Promise<DeepPartial<Dictionary>>> = {
  en: () => Promise.resolve(en),
  ar: () => import("./dictionaries/ar").then((m) => m.default),
  ckb: () => import("./dictionaries/ckb").then((m) => m.default),
  kmr: () => import("./dictionaries/kmr").then((m) => m.default),
};

/** The full dictionary for a locale: English with the locale's translations laid over it (see merge.ts). */
export async function getDictionary(locale: Locale): Promise<Dictionary> {
  if (locale === "en") return en;
  return mergeDictionary(en, await loaders[locale]());
}
