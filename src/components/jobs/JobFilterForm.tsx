import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import type { JobFilters } from "@/lib/job-filters";
import { CATEGORY_KEYS } from "@/lib/taxonomy";
import { CITY_KEYS, JOB_TYPES } from "@/lib/validation";
import { Select } from "@/components/ui/Field";
import { buttonClasses } from "@/components/ui/Button";
import { typeLabel } from "@/components/jobs/JobParts";

/**
 * A plain GET form: the filters live in the URL, so a filtered list can be shared and works without scripts.
 * Every control has a visible label; the button says what it does and the Clear link appears only when something is set.
 */
export function JobFilterForm({ locale, dict, filters }: { locale: Locale; dict: Dictionary; filters: JobFilters }) {
  const j = dict.jobs;
  const filtered = Object.keys(filters).length > 0;
  return (
    <form method="get" action={`/${locale}/jobs`} aria-label={j.filterLabel} className="grid gap-4 border-y border-ink py-5 sm:grid-cols-2 lg:grid-cols-[repeat(3,1fr)_auto] lg:items-end">
      <div className="min-w-0 space-y-1.5">
        <label htmlFor="f-city" className="text-sm font-semibold">{j.fCity}</label>
        <Select id="f-city" name="city" defaultValue={filters.city ?? ""}>
          <option value="">{j.filterAny}</option>
          {CITY_KEYS.map((k) => <option key={k} value={k}>{dict.cities[k as keyof typeof dict.cities]}</option>)}
        </Select>
      </div>
      <div className="min-w-0 space-y-1.5">
        <label htmlFor="f-category" className="text-sm font-semibold">{j.fCategory}</label>
        <Select id="f-category" name="category" defaultValue={filters.category ?? ""}>
          <option value="">{j.filterAny}</option>
          {CATEGORY_KEYS.map((k) => <option key={k} value={k}>{dict.categories[k]}</option>)}
        </Select>
      </div>
      <div className="min-w-0 space-y-1.5">
        <label htmlFor="f-type" className="text-sm font-semibold">{j.fType}</label>
        <Select id="f-type" name="type" defaultValue={filters.type ?? ""}>
          <option value="">{j.filterAny}</option>
          {JOB_TYPES.map((k) => <option key={k} value={k}>{typeLabel(dict, k)}</option>)}
        </Select>
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 sm:col-span-2 lg:col-span-1">
        <button type="submit" className={buttonClasses("dark", "md", "px-6")}>{j.filterShow}</button>
        {filtered && (
          <Link href={`/${locale}/jobs`} className="inline-flex min-h-11 items-center text-sm font-bold underline underline-offset-4">{j.filterClear}</Link>
        )}
      </div>
    </form>
  );
}
