/**
 * Strings the owner has not reviewed yet that PixelJobs must not show in a drafted translation.
 *
 * In Arabic, Sorani and Badini these show the ENGLISH text until the owner marks them reviewed. A draft by the agent
 * could change a rule, a payment term, a review or moderation promise, and nobody could tell. English is the text
 * that was written and checked, so it is the safe one to show.
 *
 * HOW TO MARK ONE REVIEWED: delete its line below. That is all. Its Arabic, Sorani and Badini text (already in
 * the dictionary files) is shown from then on. To mark everything reviewed, empty both lists.
 *
 * What goes here: a string that states a rule, a payment term, a review or moderation promise, or policy text.
 * What does not: buttons, navigation, form labels, headings that only name a page. Those stay in their drafts.
 * `tests/unit/owner-review.test.ts` checks that every line is a real English key, that each is listed in
 * `docs/needs-owner-review.md`, and that no English text that talks about guarantees or escrow is left out.
 */
import type { LegalKey } from "@/content/legal/types";
import { mergeDictionary, type DeepPartial } from "./merge";

export const HELD_BACK_KEYS: readonly string[] = [
  // Rules a person agrees to or must follow
  "jobs.acceptRules",
  "jobs.applyNote",
  "jobs.renewTooEarly",
  "jobs.safety1",
  "jobs.safety2",
  "jobs.safety3",
  "validation.rulesRequired",

  // Payment terms
  "footer.paymentsNote",
  "home.beforeBody",
  "home.note3",
  "home.note3h",
  "market.fBudgetIqdHint",
  "market.paymentGuaranteeNote",
  "market.paymentNote",
  "trust.payNote",

  // Review and moderation promises
  "home.note1",
  "home.note1h",
  "home.note2",
  "home.note2h",
  "home.noteTitle",
  "jobs.dashIntro",
  "jobs.emptyHelp",
  "jobs.reviewNote",
  "jobs.sourcedBy",
  "jobs.subtitle",
  "market.trustNoReviews",
  "market.trustReviewed",
  "onboarding.roleEmployerBody",
  "trust.blindNote",
  "trust.legalDraft",
  "trust.privacyNote",
  "trust.reportSent",
  "trust.reviewBodyHint",
  "trust.reviewSaved",
];

/** Policy pages (src/content/legal). Each shows the English page until it is removed from this list. */
export const HELD_BACK_LEGAL: readonly LegalKey[] = ["guidelines", "terms", "privacy", "safety"];

type Tree = { [key: string]: string | Tree };

/** Copy of `merged` in which each held key shows the English text from `base`. Unknown keys are ignored. */
export function holdBack<T extends object>(base: T, merged: T, keys: readonly string[] = HELD_BACK_KEYS): T {
  const out = structuredClone(merged) as unknown as Tree;
  for (const key of keys) {
    const parts = key.split(".");
    let from: string | Tree | undefined = base as unknown as Tree;
    let to: Tree | undefined = out;
    for (const part of parts.slice(0, -1)) {
      from = typeof from === "object" ? from[part] : undefined;
      to = to && typeof to[part] === "object" ? (to[part] as Tree) : undefined;
    }
    const last = parts[parts.length - 1] as string;
    const english = typeof from === "object" ? from[last] : undefined;
    if (to && typeof english === "string") to[last] = english;
  }
  return out as unknown as T;
}

/** English with a locale's drafts laid over it, minus the strings still waiting for owner review. */
export function buildDictionary<T extends object>(base: T, overlay: DeepPartial<T> | undefined, keys: readonly string[] = HELD_BACK_KEYS): T {
  return holdBack(base, mergeDictionary(base, overlay), keys);
}
