import type { ReactNode } from "react";
import { ExternalLink, Phone } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries/en";
import type { PublicJob } from "@/lib/jobs";
import { safeExternalUrl } from "@/lib/text";
import { buttonClasses } from "@/components/ui/Button";
import { SourceLabel, cityLabel, salaryLabel, typeLabel } from "@/components/jobs/JobParts";

type Fmt = { number: (n: number) => string; date: (d: string) => string };

/**
 * One Job: the headline, the actions, a facts list, the text, safety tips and Report.
 * On a phone the actions come right after the title; on a desktop the actions, tips and Report sit beside the text.
 * `save` and `report` are slots because they depend on who is signed in.
 */
export function JobDetail({
  dict, fmt, job, save, report,
}: {
  dict: Dictionary;
  fmt: Fmt;
  job: PublicJob;
  save: ReactNode;
  report: ReactNode;
}) {
  const j = dict.jobs;
  const applyUrl = job.apply_url ? safeExternalUrl(job.apply_url) : null;
  const phoneHref = job.contact_phone ? `tel:${job.contact_phone.replace(/[^+0-9]/g, "")}` : null;
  const city = cityLabel(dict, job.city);
  const category = job.category ? ((dict.categories as Record<string, string>)[job.category] ?? null) : null;
  const pay = salaryLabel(dict, fmt, job);

  const facts: { label: string; value: ReactNode; muted?: boolean }[] = [
    { label: j.factEmployer, value: <bdi>{job.company_name}</bdi> },
    ...(city ? [{ label: j.fCity, value: city }] : []),
    { label: j.fType, value: typeLabel(dict, job.job_type) },
    ...(category ? [{ label: j.fCategory, value: category }] : []),
    { label: j.factPay, value: pay ?? j.payNotStated, muted: pay === null },
    { label: j.factPosted, value: fmt.date(job.published_date) },
    ...(job.expires_at ? [{ label: j.factEnds, value: fmt.date(job.expires_at) }] : []),
  ];

  return (
    <div className="grid gap-x-12 gap-y-8 md:grid-cols-[minmax(0,1fr)_20rem]">
      <header className="min-w-0 md:col-start-1" dir="auto">
        <p className="text-lg text-ink-muted break-words"><bdi>{job.company_name}</bdi></p>
        <h1 className="mt-1 text-h1 font-extrabold tracking-tight break-words">{job.job_title}</h1>
        {job.source_name && <div className="mt-3"><SourceLabel dict={dict} job={job} link /></div>}
      </header>

      {/* On a phone this group's children join the page flow (display: contents) so the order below applies. */}
      <div className="max-md:contents md:col-start-2 md:row-span-4 md:row-start-1 md:space-y-6 md:self-start">
        <section aria-label={j.apply} className="min-w-0 border-y border-ink py-5 max-md:order-1 md:border-b-0 md:pb-0">
          {applyUrl && (
            <a href={applyUrl} target="_blank" rel="noopener noreferrer nofollow" className={buttonClasses("primary", "lg", "w-full")}>
              {j.apply} <ExternalLink className="size-4" aria-hidden="true" />
            </a>
          )}
          {phoneHref && job.contact_phone && (
            <p className={applyUrl ? "mt-5" : ""}>
              <span className="text-sm font-semibold">{j.contactTitle}</span>
              <a href={phoneHref} dir="ltr" className="mt-1 flex min-h-11 items-center gap-2 text-lg font-bold underline underline-offset-4">
                <Phone className="size-4 shrink-0" aria-hidden="true" /> {job.contact_phone}
              </a>
            </p>
          )}
          <p className="mt-4 text-sm text-ink-subtle">{j.applyNote}</p>
          <div className="mt-4 border-t border-line pt-4">{save}</div>
        </section>
        <section aria-labelledby="job-safety" className="min-w-0 max-md:order-4">
          <h2 id="job-safety" className="text-lg font-extrabold">{j.safetyTitle}</h2>
          <ul className="mt-2 list-disc space-y-2 ps-5 text-ink-muted">
            <li>{j.safety1}</li>
            <li>{j.safety2}</li>
            <li>{j.safety3}</li>
          </ul>
        </section>
        {report && <div className="max-md:order-5">{report}</div>}
      </div>

      <dl className="min-w-0 border-t-2 border-ink md:col-start-1 max-md:order-2" aria-label={j.factsLabel}>
        {facts.map((f) => (
          <div key={f.label} className="border-b border-line py-3 sm:grid sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-4">
            <dt className="text-sm font-semibold text-ink-subtle">{f.label}</dt>
            <dd className={`mt-0.5 break-words sm:mt-0 ${f.muted ? "text-ink-subtle" : "font-semibold"}`}>{f.value}</dd>
          </div>
        ))}
      </dl>

      <div className="min-w-0 md:col-start-1 max-md:order-3" dir="auto">
        <p className="whitespace-pre-line text-lg leading-relaxed break-words text-ink-muted">{job.job_description}</p>
      </div>
    </div>
  );
}
