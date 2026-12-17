import type { Dictionary } from "@/i18n/dictionaries/en";
import { interpolate, translate } from "@/i18n/translate";
import { visibleCount } from "@/lib/counts";
import type { ServiceCard } from "@/lib/market";

type Fmt = {
  number: (n: number, o?: Intl.NumberFormatOptions) => string;
  date: (d: string) => string;
  money: (n: number, c: "IQD" | "USD") => string;
};

export type ServiceListRow = {
  href: string;
  title: string;
  who: string;
  /** The city, when known. */
  where: string[];
  category: string | null;
  price: string;
  hasPrice: boolean;
  days: string | null;
  /** Shown only once a Review exists. `text` is visual, `label` is what a screen reader hears. */
  rating: { text: string; label: string } | null;
};

/** What one Service shows in the Services list. No cover image: the list is text, like the Jobs list. */
export function serviceListRow(
  dict: Dictionary,
  fmt: Fmt,
  locale: string,
  s: Pick<ServiceCard, "id" | "title" | "category" | "city" | "fromPrice" | "currency" | "fastestDays" | "rating"> & { owner: { display_name: string } | null },
): ServiceListRow {
  const m = dict.market;
  const one = { minimumFractionDigits: 1, maximumFractionDigits: 1 };
  const hasPrice = s.fromPrice !== null;
  const city = s.city ? translate(dict, `cities.${s.city}`) : "";
  const category = translate(dict, `categories.${s.category}`);
  return {
    href: `/${locale}/services/${s.id}`,
    title: s.title,
    who: s.owner?.display_name || "—",
    where: city ? [city] : [],
    category: category || null,
    hasPrice,
    price: hasPrice
      ? interpolate(m.from, { price: fmt.money(s.fromPrice as number, s.currency === "USD" ? "USD" : "IQD") })
      : m.priceNotListed,
    days: s.fastestDays !== null ? interpolate(m.deliveryIn, { days: fmt.number(s.fastestDays) }) : null,
    rating:
      s.rating && s.rating.count > 0
        ? {
            text: `${fmt.number(s.rating.avg, one)} (${fmt.number(s.rating.count)})`,
            label: interpolate(dict.trust.ratingOutOf, { avg: fmt.number(s.rating.avg, one) }),
          }
        : null,
  };
}

/** "Results: 34", or null below the count threshold. */
export function serviceResultsLine(dict: Dictionary, fmt: Pick<Fmt, "number">, n: number): string | null {
  const shown = visibleCount(n);
  return shown === null ? null : interpolate(dict.market.resultsCount, { count: fmt.number(shown) });
}

/** An empty marketplace and empty filters are different news. */
export function serviceEmptyCopy(dict: Dictionary, filtered: boolean): string {
  return filtered ? dict.market.noServices : dict.market.noServicesYet;
}
