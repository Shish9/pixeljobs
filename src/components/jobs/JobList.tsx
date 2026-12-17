import Link from "next/link";
import { Plus } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import type { JobFilters } from "@/lib/job-filters";
import { emptyCopy, type JobListRow } from "@/lib/job-list";
import { ButtonLink } from "@/components/ui/Button";
import { SourceLabel } from "@/components/jobs/JobParts";

const meta = "mt-1 block break-words text-ink-subtle";

/**
 * The Jobs list as ruled rows, the same family as the home columns. It tells three situations apart:
 * the read failed (never "no Jobs"), nothing matches (named city or filters, with ways forward), and rows.
 */
export function JobList({
  locale, dict, rows, failed, filters,
}: {
  locale: Locale;
  dict: Dictionary;
  rows: JobListRow[];
  failed: boolean;
  filters: JobFilters;
}) {
  const h = dict.home;
  if (failed) {
    return (
      <div role="status" className="border-b border-line py-8" data-jobs-state="failed">
        <p className="font-semibold">{h.failedTitle}</p>
        <p className="mt-1 text-ink-muted">{h.failedBody}</p>
        <Link href={`/${locale}/jobs`} className="mt-3 inline-flex min-h-11 items-center font-bold underline underline-offset-4">{h.retry}</Link>
      </div>
    );
  }
  if (rows.length === 0) {
    const copy = emptyCopy(dict, filters);
    const filtered = Object.keys(filters).length > 0;
    return (
      <div className="border-b border-line py-8" data-jobs-state="empty">
        <p className="font-semibold">{copy.title}</p>
        <p className="mt-1 text-ink-muted">{copy.help}</p>
        <div className="mt-5 flex flex-col items-start gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6">
          {filtered && (
            <Link href={`/${locale}/jobs`} className="inline-flex min-h-11 items-center font-bold underline underline-offset-4">{dict.jobs.allCities}</Link>
          )}
          <ButtonLink href={`/${locale}/dashboard/jobs/new`} size="md" className="h-auto min-h-11 py-2 whitespace-normal text-center">
            <Plus className="size-5 shrink-0" aria-hidden="true" />
            {dict.jobs.newJob}
          </ButtonLink>
        </div>
      </div>
    );
  }
  return (
    <ul data-jobs-list>
      {rows.map((r) => (
        <li key={r.href} className="border-b border-line">
          <Link href={r.href} className="group block min-w-0 py-5" dir="auto">
            <span className="block text-lg leading-snug font-bold break-words group-hover:text-brand-600">{r.title}</span>
            <span className={meta}>
              <bdi>{r.who}</bdi>
              {r.where.map((m) => <span key={m}> · {m}</span>)}
            </span>
            <span className={`mt-1 block font-semibold ${r.hasPay ? "" : "font-normal text-ink-subtle"}`}>{r.pay}</span>
            <span className={`${meta} text-sm`}>
              {r.category && <span>{r.category} · </span>}
              {r.posted}
            </span>
            {r.sourceName && (
              <span className="mt-1 block"><SourceLabel dict={dict} job={{ source_name: r.sourceName, source_url: null }} inline /></span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}
