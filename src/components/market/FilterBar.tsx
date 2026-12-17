import Link from "next/link";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { translate } from "@/i18n/translate";
import { Input, Select } from "@/components/ui/Field";
import { ALL_CITY_KEYS } from "@/lib/cities";
import { CATEGORY_KEYS, LANG_KEYS } from "@/lib/taxonomy";

/** GET filter form for browse pages. Works without JavaScript; every control is labelled. */
export function FilterBar({
  dict,
  action,
  values,
  withPrice,
  withLanguage,
}: {
  dict: Dictionary;
  action: string;
  values: { q?: string; category?: string; city?: string; lang?: string; max?: string };
  withPrice?: boolean;
  withLanguage?: boolean;
}) {
  const m = dict.market;
  const label = "mb-1.5 block text-sm font-semibold";
  return (
    <form action={action} method="get" className="grid gap-4 border-y border-ink py-5 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_auto] lg:items-end">
      <div className="min-w-0">
        <label htmlFor="f-q" className={label}>{dict.search.title}</label>
        <Input id="f-q" name="q" type="search" defaultValue={values.q} maxLength={80} placeholder={dict.search.placeholder} />
      </div>
      <div className="min-w-0">
        <label htmlFor="f-category" className={label}>{m.filterCategory}</label>
        <Select id="f-category" name="category" defaultValue={values.category ?? ""}>
          <option value="">{m.filterAll}</option>
          {CATEGORY_KEYS.map((k) => <option key={k} value={k}>{dict.categories[k]}</option>)}
        </Select>
      </div>
      <div className="min-w-0">
        <label htmlFor="f-city" className={label}>{m.filterCity}</label>
        <Select id="f-city" name="city" defaultValue={values.city ?? ""}>
          <option value="">{m.filterAll}</option>
          {ALL_CITY_KEYS.map((k) => <option key={k} value={k}>{translate(dict, `cities.${k}`)}</option>)}
        </Select>
      </div>
      {withLanguage && (
        <div>
          <label htmlFor="f-lang" className={label}>{m.filterLanguage}</label>
          <Select id="f-lang" name="lang" defaultValue={values.lang ?? ""}>
            <option value="">{m.filterAll}</option>
            {LANG_KEYS.map((k) => <option key={k} value={k}>{translate(dict, `market.lang_${k}`)}</option>)}
          </Select>
        </div>
      )}
      {withPrice && (
        <div>
          <label htmlFor="f-max" className={label}>{m.filterMaxPrice}</label>
          <Input id="f-max" name="max" inputMode="numeric" dir="ltr" defaultValue={values.max} />
        </div>
      )}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 sm:col-span-2 lg:col-span-1">
        <button type="submit" className="h-11 rounded-md bg-ink px-6 font-semibold text-paper hover:bg-ink-hover">{m.filterApply}</button>
        <Link href={action} className="inline-flex min-h-11 items-center text-sm font-bold underline underline-offset-4">{m.filterClear}</Link>
      </div>
    </form>
  );
}
