import type { Dictionary } from "@/i18n/dictionaries/en";

export type JobMessages = Pick<Dictionary, "jobs" | "errors" | "validation" | "common" | "categories" | "cities">;

/** Only ship the dictionary sections the Job forms use. (Not in the "use client" file: server pages call it.) */
export function pickJobMessages(d: Dictionary): JobMessages {
  return { jobs: d.jobs, errors: d.errors, validation: d.validation, common: d.common, categories: d.categories, cities: d.cities };
}
