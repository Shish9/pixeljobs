import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { MapPin } from "lucide-react";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getFormatters } from "@/i18n/format-server";
import { interpolate } from "@/i18n/translate";
import { listJobs } from "@/lib/jobs";
import { jobFiltersFromSearchParams, jobFiltersToQuery } from "@/lib/job-filters";
import { CITY_KEYS, JOB_TYPES } from "@/lib/validation";
import { CATEGORY_KEYS } from "@/lib/taxonomy";
import { Select } from "@/components/ui/Field";
import { Badge, Card, Container, EmptyState } from "@/components/ui/Card";
import { SourceLabel, cityLabel, salaryLabel, typeLabel } from "@/components/jobs/JobParts";

export async function generateMetadata({ params }: PageProps<"/[lang]/jobs">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = await getDictionary(lang);
  return { title: dict.jobs.title, description: dict.jobs.subtitle, alternates: { canonical: `/${lang}/jobs` } };
}

export default async function JobsPage({ params, searchParams }: PageProps<"/[lang]/jobs">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const sp = await searchParams;
  const filters = jobFiltersFromSearchParams(sp);
  // The form sends "Any" as an empty value; send the visitor to the clean, shareable address (also drops unknown values).
  const clean = jobFiltersToQuery(filters);
  if (Object.keys(sp).length > 0 && clean !== new URLSearchParams(Object.entries(sp).flatMap(([k, v]) => (typeof v === "string" ? [[k, v]] : []))).toString()) {
    redirect(`/${lang}/jobs${clean ? `?${clean}` : ""}`);
  }
  const [dict, jobs, fmt] = await Promise.all([getDictionary(lang), listJobs(filters), getFormatters(lang)]);
  const filtered = Object.keys(filters).length > 0;
  const j = dict.jobs;

  return (
    <Container className="max-w-4xl py-10 sm:py-14">
      <h1 className="text-3xl font-extrabold tracking-tight">{dict.jobs.title}</h1>
      <p className="mt-2 max-w-2xl text-ink-muted">{dict.jobs.subtitle}</p>

      {/* A plain GET form: the filters live in the URL, so a filtered list can be shared and works without scripts. */}
      <form method="get" action={`/${lang}/jobs`} aria-label={j.filterLabel} className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-[repeat(3,1fr)_auto] lg:items-end">
        <div className="space-y-1.5">
          <label htmlFor="f-city" className="text-sm font-semibold">{j.fCity}</label>
          <Select id="f-city" name="city" defaultValue={filters.city ?? ""}>
            <option value="">{j.filterAny}</option>
            {CITY_KEYS.map((k) => <option key={k} value={k}>{dict.cities[k as keyof typeof dict.cities]}</option>)}
          </Select>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="f-category" className="text-sm font-semibold">{j.fCategory}</label>
          <Select id="f-category" name="category" defaultValue={filters.category ?? ""}>
            <option value="">{j.filterAny}</option>
            {CATEGORY_KEYS.map((k) => <option key={k} value={k}>{dict.categories[k]}</option>)}
          </Select>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="f-type" className="text-sm font-semibold">{j.fType}</label>
          <Select id="f-type" name="type" defaultValue={filters.type ?? ""}>
            <option value="">{j.filterAny}</option>
            {JOB_TYPES.map((k) => <option key={k} value={k}>{typeLabel(dict, k)}</option>)}
          </Select>
        </div>
        <div className="flex items-center gap-4">
          <button type="submit" className="inline-flex min-h-11 items-center rounded-md bg-ink px-5 text-sm font-semibold text-paper hover:bg-ink/90">{j.filterShow}</button>
          {filtered && <Link href={`/${lang}/jobs`} className="text-sm font-semibold underline underline-offset-4">{j.filterClear}</Link>}
        </div>
      </form>

      <p className="mt-8 text-sm text-ink-subtle" aria-live="polite">
        {interpolate(dict.jobs.results, { count: fmt.number(jobs.length) })}
      </p>
      {jobs.length === 0 ? (
        <div className="mt-4"><EmptyState title={dict.jobs.empty} /></div>
      ) : (
        <ul className="mt-4 space-y-3">
          {jobs.map((job) => {
            const city = cityLabel(dict, job.city);
            const salary = salaryLabel(dict, fmt, job);
            return (
              <li key={job.id}>
                <Card className="transition-colors hover:border-line-strong">
                  <Link href={`/${lang}/jobs/${job.slug}`} className="block p-5" dir="auto">
                    <p className="text-sm text-ink-subtle">{job.company_name}</p>
                    <h2 className="mt-0.5 font-semibold">{job.job_title}</h2>
                    {job.source_name && <div className="mt-1"><SourceLabel dict={dict} job={job} /></div>}
                    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                      {job.category && <Badge>{dict.categories[job.category as keyof typeof dict.categories]}</Badge>}
                      <Badge>{typeLabel(dict, job.job_type)}</Badge>
                      {salary && <Badge tone="warning">{salary}</Badge>}
                      {city && <span className="inline-flex items-center gap-1 text-ink-subtle"><MapPin className="size-3.5" aria-hidden="true" />{city}</span>}
                      <span className="ms-auto text-ink-subtle">{interpolate(dict.jobs.posted, { date: fmt.date(job.published_date) })}</span>
                    </div>
                  </Link>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </Container>
  );
}
