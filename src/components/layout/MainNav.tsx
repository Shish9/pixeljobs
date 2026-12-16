"use client";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { buildMainNav } from "@/lib/main-nav";

type Props = {
  locale: string;
  label: string;
  citiesLabel: string;
  sideLabels: { jobs: string; freelance: string };
  cityLabels: Record<string, string>;
};

/**
 * JOBS and FREELANCE, then every city. One row; on phones it scrolls sideways (the start of the row
 * stays in view, in either text direction) and every link is at least 44px tall.
 */
export function MainNav({ locale, label, citiesLabel, sideLabels, cityLabels }: Props) {
  const pathname = usePathname() ?? `/${locale}`;
  const city = useSearchParams()?.get("city") ?? undefined;
  const { sides, cities } = buildMainNav({ locale, pathname, city, cityLabels });
  const cur = (on: boolean) => (on ? ("page" as const) : undefined);

  return (
    <nav aria-label={label} className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none] sm:-mx-6 sm:px-6 [&::-webkit-scrollbar]:hidden">
      <div className="flex w-max min-w-full items-center gap-x-5">
        {sides.map((s) => (
          <Link
            key={s.key}
            href={s.href}
            aria-current={cur(s.current)}
            className={`inline-flex min-h-12 items-center border-b-4 text-[0.95rem] font-extrabold tracking-wide whitespace-nowrap uppercase rtl:text-[1.05rem] rtl:tracking-normal rtl:normal-case ${
              s.current ? "border-brand-600 text-ink" : "border-transparent text-ink hover:border-line"
            }`}
          >
            {s.key === "jobs" ? sideLabels.jobs : sideLabels.freelance}
          </Link>
        ))}
        <span aria-hidden="true" className="h-6 w-px shrink-0 bg-line" />
        <ul aria-label={citiesLabel} className="flex items-center gap-x-4">
          {cities.map((c) => (
            <li key={c.key}>
              <Link
                href={c.href}
                aria-current={cur(c.current)}
                className={`inline-flex min-h-12 items-center border-b-4 whitespace-nowrap rtl:text-[1.05rem] ${
                  c.current ? "border-brand-600 font-bold text-ink" : "border-transparent text-ink-muted hover:border-line hover:text-ink"
                }`}
              >
                {c.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
