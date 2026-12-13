import { CATEGORY_KEYS } from "@/lib/taxonomy";
import { CITY_KEYS, JOB_TYPES } from "@/lib/validation";

/** The Jobs list filters. They live in the URL (?city=…&category=…&type=…) so a filtered list can be shared. */
export type JobFilters = { city?: string; category?: string; type?: string };

const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);
const allow = <T extends string>(list: readonly T[], v: string | undefined): T | undefined => list.find((x) => x === v);

/** Only values on the allowed lists get through, so nothing from a link reaches the query unchecked. */
export function jobFiltersFromSearchParams(sp: Record<string, string | string[] | undefined>): JobFilters {
  const out: JobFilters = {};
  const city = allow(CITY_KEYS, one(sp.city));
  const category = allow(CATEGORY_KEYS, one(sp.category));
  const type = allow(JOB_TYPES, one(sp.type));
  if (city) out.city = city;
  if (category) out.category = category;
  if (type) out.type = type;
  return out;
}

export function jobFiltersToQuery(f: JobFilters): string {
  const q = new URLSearchParams();
  if (f.city) q.set("city", f.city);
  if (f.category) q.set("category", f.category);
  if (f.type) q.set("type", f.type);
  return q.toString();
}
