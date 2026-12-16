/** `k` marks a section added after the translations were drafted; other languages show the English one until it is translated. */
export type LegalSection = { h: string; p: string[]; k?: string };
export type LegalDoc = { intro: string; sections: LegalSection[] };
export type LegalKey = "guidelines" | "terms" | "privacy" | "safety";
export type LegalSet = Record<LegalKey, LegalDoc>;
export const LEGAL_KEYS: LegalKey[] = ["guidelines", "terms", "privacy", "safety"];
/** Date the drafts were last edited (shown on each page). */
export const LEGAL_UPDATED = "2026-12-13";
