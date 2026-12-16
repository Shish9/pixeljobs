/** Which side of PixelJobs a search covers: everything, only Jobs, or only Freelance (Services and Projects). */
export const SEARCH_SIDES = ["all", "jobs", "freelance"] as const;
export type SearchSide = (typeof SEARCH_SIDES)[number];

/** The side from a URL value. Anything unknown, repeated or missing means "all". */
export function readSide(value: unknown): SearchSide {
  return typeof value === "string" && (SEARCH_SIDES as readonly string[]).includes(value) ? (value as SearchSide) : "all";
}
