import { Search } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { ANYWHERE } from "@/lib/cities";
import { CityPicker } from "./CityPicker";

export const SEARCH_SIDES = ["all", "jobs", "freelance"] as const;
export type SearchSide = (typeof SEARCH_SIDES)[number];
export const readSide = (v: unknown): SearchSide => (SEARCH_SIDES as readonly string[]).includes(v as string) ? (v as SearchSide) : "all";

/**
 * "I'm looking for [what] in [city]" with a Jobs / Freelance / All switch and a labelled Search button.
 * A plain GET form to /[lang]/search, so it works without JavaScript and reads as a sentence in every language.
 */
export function SearchSentence({
  locale,
  dict,
  q = "",
  city = ANYWHERE,
  side = "all",
  size = "lg",
}: {
  locale: Locale;
  dict: Dictionary;
  q?: string;
  city?: string;
  side?: SearchSide;
  size?: "lg" | "md";
}) {
  const s = dict.search;
  const text = size === "lg" ? "text-2xl sm:text-[1.75rem]" : "text-xl";
  const labels: Record<SearchSide, string> = { all: s.sideAll, jobs: s.sideJobs, freelance: s.sideFree };
  return (
    <form action={`/${locale}/search`} method="get" role="search" aria-label={s.title} className="border-y-2 border-ink py-5">
      <div className={`flex flex-wrap items-center gap-x-3 gap-y-3 font-semibold ${text}`}>
        <label htmlFor="q" className="shrink-0">
          {s.need}
        </label>
        <input
          id="q"
          name="q"
          type="search"
          defaultValue={q}
          maxLength={80}
          placeholder={s.placeholder}
          className="h-14 min-w-0 flex-[999_1_16rem] border-b-[3px] border-brand-600 bg-transparent px-1 font-medium text-ink outline-none placeholder:text-ink-subtle placeholder:font-normal focus-visible:border-ink"
        />
        <span id="city-label" className="shrink-0">
          {s.in}
        </span>
        <CityPicker
          name="city"
          value={city}
          cities={dict.cities}
          labelledBy="city-label"
          labels={{
            findCity: s.findCity,
            groupKurdistan: s.groupKurdistan,
            groupIraq: s.groupIraq,
            anywhere: s.anywhere,
            noCity: s.noCity,
            chooseCity: s.chooseCity,
          }}
        />
      </div>
      <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-stretch sm:justify-between">
        <fieldset className="min-w-0 sm:flex-1 sm:max-w-md">
          <legend className="sr-only">{s.side}</legend>
          <div className="grid grid-cols-3 border-2 border-ink text-base font-bold">
            {SEARCH_SIDES.map((v, i) => (
              <label key={v} className={`relative block ${i > 0 ? "border-s-2 border-ink" : ""}`}>
                <input type="radio" name="side" value={v} defaultChecked={v === side} className="peer absolute inset-0 m-0 cursor-pointer opacity-0" />
                <span className="flex min-h-11 items-center justify-center px-2 text-center peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:outline-[3px] peer-focus-visible:-outline-offset-[5px] peer-focus-visible:outline-brand-600">
                  {labels[v]}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <button
          type="submit"
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-brand-600 px-8 text-lg font-bold text-accent-ink hover:bg-brand-700 active:translate-y-px"
        >
          <Search className="size-5" aria-hidden="true" />
          {s.submit}
        </button>
      </div>
    </form>
  );
}
