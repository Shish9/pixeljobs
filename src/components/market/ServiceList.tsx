import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { serviceEmptyCopy, type ServiceListRow } from "@/lib/service-list";

const meta = "mt-1 block break-words text-ink-subtle";

/**
 * The Services list as ruled rows, the same family as the Jobs list. Three situations stay apart:
 * the read failed (never "no Services"), nothing matches, and rows. There are no cover thumbnails.
 */
export function ServiceList({
  locale, dict, rows, failed, filtered,
}: {
  locale: Locale;
  dict: Dictionary;
  rows: ServiceListRow[];
  failed: boolean;
  filtered: boolean;
}) {
  const h = dict.home;
  if (failed) {
    return (
      <div role="status" className="border-b border-line py-8" data-services-state="failed">
        <p className="font-semibold">{h.failedTitle}</p>
        <p className="mt-1 text-ink-muted">{h.failedBody}</p>
        <Link href={`/${locale}/services`} className="mt-3 inline-flex min-h-11 items-center font-bold underline underline-offset-4">{h.retry}</Link>
      </div>
    );
  }
  if (rows.length === 0) {
    return (
      <div className="border-b border-line py-8" data-services-state="empty">
        <p className="font-semibold">{serviceEmptyCopy(dict, filtered)}</p>
        {filtered && (
          <Link href={`/${locale}/services`} className="mt-3 inline-flex min-h-11 items-center font-bold underline underline-offset-4">{dict.market.filterClear}</Link>
        )}
      </div>
    );
  }
  return (
    <ul data-services-list aria-label={dict.market.servicesListLabel}>
      {rows.map((r) => (
        <li key={r.href} className="border-b border-line">
          <Link href={r.href} className="group block min-w-0 py-5" dir="auto">
            <span className="block text-lg leading-snug font-bold break-words group-hover:text-brand-600">{r.title}</span>
            <span className={meta}>
              <bdi>{r.who}</bdi>
              {r.where.map((m) => <span key={m}> · {m}</span>)}
            </span>
            <span className={`mt-1 block font-semibold ${r.hasPrice ? "" : "font-normal text-ink-subtle"}`}>{r.price}</span>
            <span className={`${meta} text-sm`}>
              {r.category && <span>{r.category}</span>}
              {r.days && <span>{r.category ? " · " : ""}{r.days}</span>}
              {r.rating && (
                <span>
                  {r.category || r.days ? " · " : ""}
                  <span aria-hidden="true">★ {r.rating.text}</span>
                  <span className="sr-only">{r.rating.label}</span>
                </span>
              )}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
