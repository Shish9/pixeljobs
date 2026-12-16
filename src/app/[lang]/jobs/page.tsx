import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getFormatters } from "@/i18n/format-server";
import { listJobsResult } from "@/lib/jobs";
import { jobListRow, resultsLine } from "@/lib/job-list";
import { jobFiltersFromSearchParams, jobFiltersToQuery } from "@/lib/job-filters";
import { Container } from "@/components/ui/Card";
import { JobFilterForm } from "@/components/jobs/JobFilterForm";
import { JobList } from "@/components/jobs/JobList";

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
  const [dict, list, fmt] = await Promise.all([getDictionary(lang), listJobsResult(filters), getFormatters(lang)]);
  const rows = list.items.map((job) => jobListRow(dict, fmt, lang, job));
  // The results line follows the count rule: a number shows only at 10 or more.
  const line = list.failed ? null : resultsLine(dict, fmt, rows.length);

  return (
    <Container className="max-w-4xl py-10 sm:py-14">
      <h1 className="text-h1 font-extrabold tracking-tight break-words">{dict.jobs.title}</h1>
      <p className="mt-2 max-w-2xl text-lg text-ink-muted">{dict.jobs.subtitle}</p>
      <div className="mt-8"><JobFilterForm locale={lang} dict={dict} filters={filters} /></div>
      {line && <p className="mt-6 text-sm text-ink-subtle" aria-live="polite">{line}</p>}
      <div className={line ? "mt-2" : "mt-6"}>
        <JobList locale={lang} dict={dict} rows={rows} failed={list.failed} filters={filters} />
      </div>
    </Container>
  );
}
