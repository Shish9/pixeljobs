import type { Dictionary } from "@/i18n/dictionaries/en";
import { interpolate, translate } from "@/i18n/translate";
import { visibleCount } from "@/lib/counts";
import type { JobFilters } from "@/lib/job-filters";
import type { PublicJob } from "@/lib/jobs";

type Fmt = { number: (n: number) => string; date: (d: string) => string };

export type JobListRow = {
  href: string;
  title: string;
  who: string;
  /** City then employment type; an unknown city is left out. */
  where: string[];
  category: string | null;
  pay: string;
  hasPay: boolean;
  sourceName: string | null;
  posted: string;
};

/** What one Job shows in the Jobs list. A Job with no salary says so instead of leaving a gap. */
export function jobListRow(
  dict: Dictionary,
  fmt: Fmt,
  locale: string,
  job: Pick<PublicJob, "slug" | "job_title" | "company_name" | "job_type" | "city" | "category" | "salary_min_iqd" | "salary_max_iqd" | "published_date" | "source_name">,
): JobListRow {
  const hasPay = job.salary_min_iqd !== null && job.salary_max_iqd !== null;
  const city = job.city ? ((dict.cities as Record<string, string>)[job.city] ?? "") : "";
  const type = translate(dict, `jobs.type_${job.job_type.replace("-", "_")}`) || job.job_type;
  const category = job.category ? ((dict.categories as Record<string, string>)[job.category] ?? null) : null;
  return {
    href: `/${locale}/jobs/${job.slug}`,
    title: job.job_title,
    who: job.company_name,
    where: [city, type].filter(Boolean),
    category,
    hasPay,
    pay: hasPay
      ? interpolate(dict.jobs.salaryRange, { min: fmt.number(job.salary_min_iqd as number), max: fmt.number(job.salary_max_iqd as number) })
      : dict.jobs.payNotStated,
    sourceName: job.source_name,
    posted: interpolate(dict.jobs.posted, { date: fmt.date(job.published_date) }),
  };
}

/** "34 jobs", or null below the count threshold (a small number reads like an empty shop). */
export function resultsLine(dict: Dictionary, fmt: Pick<Fmt, "number">, n: number): string | null {
  const shown = visibleCount(n);
  return shown === null ? null : interpolate(dict.jobs.results, { count: fmt.number(shown) });
}

/** The honest words for a list with nothing in it: a city alone is named, other filters are not guessed at. */
export function emptyCopy(dict: Dictionary, filters: JobFilters): { title: string; help: string } {
  const j = dict.jobs;
  const others = Boolean(filters.category || filters.type);
  if (filters.city && !others) {
    const city = (dict.cities as Record<string, string>)[filters.city] ?? filters.city;
    return { title: interpolate(j.emptyCity, { city }), help: j.emptyHelp };
  }
  if (filters.city || others) return { title: j.emptyFiltered, help: j.emptyHelp };
  return { title: j.empty, help: j.emptyHelp };
}
