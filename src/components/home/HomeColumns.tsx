import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { interpolate } from "@/i18n/translate";
import { visibleCount } from "@/lib/counts";
import type { JobRow, ServiceRow } from "@/lib/home-rows";
import { ButtonLink } from "@/components/ui/Button";

export type ColumnData<R> = { rows: R[]; total: number; failed: boolean };

type Fmt = { number: (n: number) => string };

/**
 * Jobs and Freelance as two columns of equal weight: the newest real entries, a button to add one's own,
 * and a link to the whole list. Jobs comes first, so on a phone it is Jobs, then Freelance.
 * Nothing here is sample data; an empty or failed list says so plainly.
 */
export function HomeColumns({
  locale,
  dict,
  fmt,
  jobs,
  services,
}: {
  locale: Locale;
  dict: Dictionary;
  fmt: Fmt;
  jobs: ColumnData<JobRow>;
  services: ColumnData<ServiceRow>;
}) {
  const h = dict.home;
  return (
    <div className="grid gap-x-12 gap-y-14 md:grid-cols-2">
      <Column
        id="home-jobs"
        title={dict.nav.jobs}
        lead={h.colJobs}
        data={jobs}
        fmt={fmt}
        retryHref={`/${locale}`}
        texts={{ empty: h.emptyJobs, emptyHelp: h.emptyJobsHelp, one: h.onlyOneJob, failedTitle: h.failedTitle, failedBody: h.failedBody, retry: h.retry }}
        action={{ href: `/${locale}/dashboard/jobs/new`, label: dict.jobs.newJob }}
        all={{ href: `/${locale}/jobs`, label: visibleCount(jobs.total) === null ? h.allJobs : interpolate(h.allNJobs, { count: fmt.number(jobs.total) }) }}
        renderRow={(r) => <JobItem row={r as JobRow} />}
      />
      <Column
        id="home-freelance"
        title={dict.nav.freelance}
        lead={h.colFree}
        data={services}
        fmt={fmt}
        retryHref={`/${locale}`}
        texts={{ empty: h.emptyServices, emptyHelp: h.emptyServicesHelp, one: h.onlyOneService, failedTitle: h.failedTitle, failedBody: h.failedBody, retry: h.retry }}
        action={{ href: `/${locale}/dashboard/services/new`, label: h.offerService }}
        all={{ href: `/${locale}/services`, label: visibleCount(services.total) === null ? h.allServices : interpolate(h.allNServices, { count: fmt.number(services.total) }) }}
        renderRow={(r) => <ServiceItem row={r as ServiceRow} />}
      />
    </div>
  );
}

function Column<R extends { href: string }>({
  id, title, lead, data, fmt, retryHref, texts, action, all, renderRow,
}: {
  id: string;
  title: string;
  lead: string;
  data: ColumnData<R>;
  fmt: Fmt;
  retryHref: string;
  texts: { empty: string; emptyHelp: string; one: string; failedTitle: string; failedBody: string; retry: string };
  action: { href: string; label: string };
  all: { href: string; label: string };
  renderRow: (r: R) => React.ReactNode;
}) {
  const count = visibleCount(data.total);
  return (
    <section aria-labelledby={id} className="min-w-0" data-column={id}>
      <div className="border-b-2 border-ink pb-3">
        <h2 id={id} className="text-h2 font-extrabold">
          {title}
          {count !== null && <span className="ms-3 text-xl font-semibold text-ink-subtle">{fmt.number(count)}</span>}
        </h2>
        <p className="mt-1 text-ink-muted">{lead}</p>
      </div>

      {data.failed ? (
        <div role="status" className="border-b border-line py-8">
          <p className="font-semibold">{texts.failedTitle}</p>
          <p className="mt-1 text-ink-muted">{texts.failedBody}</p>
          <Link href={retryHref} className="mt-3 inline-flex min-h-11 items-center font-bold underline underline-offset-4">{texts.retry}</Link>
        </div>
      ) : data.rows.length === 0 ? (
        <div className="border-b border-line py-8">
          <p className="font-semibold">{texts.empty}</p>
          <p className="mt-1 text-ink-muted">{texts.emptyHelp}</p>
        </div>
      ) : (
        <>
          <ul>
            {data.rows.map((r) => (
              <li key={r.href} className="border-b border-line">
                <Link href={r.href} className="group block min-w-0 py-4">{renderRow(r)}</Link>
              </li>
            ))}
          </ul>
          {data.rows.length === 1 && <p className="pt-3 text-ink-subtle">{texts.one}</p>}
        </>
      )}

      <div className="mt-6 flex flex-col items-start gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6">
        <ButtonLink href={action.href} size="lg" className="h-auto min-h-12 py-2 whitespace-normal text-center">
          <Plus className="size-5 shrink-0" aria-hidden="true" />
          {action.label}
        </ButtonLink>
        <Link href={all.href} className="inline-flex min-h-11 items-center gap-2 font-extrabold underline decoration-2 underline-offset-[6px] hover:text-brand-600">
          {all.label}
          <ArrowRight className="size-4 shrink-0 rtl:-scale-x-100" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

const meta = "mt-1 block break-words text-ink-subtle";

function JobItem({ row }: { row: JobRow }) {
  return (
    <>
      <span dir="auto" className="block text-lg leading-snug font-bold break-words group-hover:text-brand-600">{row.title}</span>
      <span className={meta}>
        <bdi>{row.who}</bdi>
        {row.meta.map((m) => <span key={m}> · {m}</span>)}
      </span>
      <span className={`mt-1 block font-semibold ${row.hasPay ? "" : "font-normal text-ink-subtle"}`}>{row.pay}</span>
    </>
  );
}

function ServiceItem({ row }: { row: ServiceRow }) {
  return (
    <>
      <span dir="auto" className="block text-lg leading-snug font-bold break-words group-hover:text-brand-600">{row.title}</span>
      <span className={meta}>
        {row.who && <bdi>{row.who}</bdi>}
        {row.meta.map((m) => <span key={m}>{row.who ? " · " : ""}{m}</span>)}
      </span>
      {row.from && <span className="mt-1 block font-semibold">{row.from}</span>}
    </>
  );
}
