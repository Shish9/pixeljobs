import type { Dictionary } from "@/i18n/dictionaries/en";
import { interpolate, translate } from "@/i18n/translate";
import type { PublicJob } from "@/lib/jobs";
import type { ServiceCard } from "@/lib/market";

type Fmt = { number: (n: number) => string };

export type JobRow = { href: string; title: string; who: string; meta: string[]; pay: string; hasPay: boolean };
export type ServiceRow = { href: string; title: string; who: string; meta: string[]; from: string | null };

/** What one Job shows on the home page. A Job with no salary says so, instead of leaving a gap. */
export function jobRow(
  dict: Dictionary,
  fmt: Fmt,
  locale: string,
  job: Pick<PublicJob, "slug" | "job_title" | "company_name" | "job_type" | "city" | "salary_min_iqd" | "salary_max_iqd">,
): JobRow {
  const hasPay = job.salary_min_iqd !== null && job.salary_max_iqd !== null;
  const city = job.city ? ((dict.cities as Record<string, string>)[job.city] ?? "") : "";
  const type = translate(dict, `jobs.type_${job.job_type.replace("-", "_")}`) || job.job_type;
  return {
    href: `/${locale}/jobs/${job.slug}`,
    title: job.job_title,
    who: job.company_name,
    meta: [city, type].filter(Boolean),
    hasPay,
    pay: hasPay
      ? interpolate(dict.jobs.salaryRange, { min: fmt.number(job.salary_min_iqd as number), max: fmt.number(job.salary_max_iqd as number) })
      : dict.jobs.payNotStated,
  };
}

/** What one Service shows on the home page: no delivery time, because the site does not promise one. */
export function serviceRow(
  dict: Dictionary,
  fmt: Fmt & { money: (n: number, c: "IQD" | "USD") => string },
  locale: string,
  s: Pick<ServiceCard, "id" | "title" | "city" | "owner" | "fromPrice" | "currency">,
): ServiceRow {
  const city = s.city ? ((dict.cities as Record<string, string>)[s.city] ?? "") : "";
  const cur = s.currency === "USD" ? "USD" : "IQD";
  return {
    href: `/${locale}/services/${s.id}`,
    title: s.title,
    who: s.owner?.display_name ?? "",
    meta: city ? [city] : [],
    from: s.fromPrice === null ? null : interpolate(dict.market.from, { price: fmt.money(s.fromPrice, cur) }),
  };
}
