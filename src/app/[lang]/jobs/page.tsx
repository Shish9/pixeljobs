import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MapPin } from "lucide-react";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getFormatters } from "@/i18n/format-server";
import { interpolate } from "@/i18n/translate";
import { listJobs } from "@/lib/jobs";
import { Badge, Card, Container, EmptyState } from "@/components/ui/Card";
import { SourceLabel, cityLabel, salaryLabel, typeLabel } from "@/components/jobs/JobParts";

export async function generateMetadata({ params }: PageProps<"/[lang]/jobs">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = await getDictionary(lang);
  return { title: dict.jobs.title, description: dict.jobs.subtitle, alternates: { canonical: `/${lang}/jobs` } };
}

export default async function JobsPage({ params }: PageProps<"/[lang]/jobs">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const [dict, jobs, fmt] = await Promise.all([getDictionary(lang), listJobs(), getFormatters(lang)]);

  return (
    <Container className="max-w-4xl py-10 sm:py-14">
      <h1 className="text-3xl font-extrabold tracking-tight">{dict.jobs.title}</h1>
      <p className="mt-2 max-w-2xl text-ink-muted">{dict.jobs.subtitle}</p>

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
