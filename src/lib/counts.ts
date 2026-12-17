/**
 * Counts are shown next to a heading only when they are real and big enough to mean something.
 * Below this a count reads like an empty shop ("3 Jobs"), so the page shows no number at all.
 * This is the single place the threshold is set.
 */
export const COUNT_MIN = 10;

/** The number to show, or null when it should be hidden (unknown, negative, or below COUNT_MIN). */
export function visibleCount(n: number | null | undefined): number | null {
  if (typeof n !== "number" || !Number.isFinite(n)) return null;
  return n >= COUNT_MIN ? Math.floor(n) : null;
}
