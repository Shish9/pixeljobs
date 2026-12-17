import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getFormatters } from "@/i18n/format-server";
import { getViewer } from "@/lib/auth";
import { readFilters } from "@/lib/filters";
import { listServicesResult } from "@/lib/market";
import { serviceListRow, serviceResultsLine } from "@/lib/service-list";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Card";
import { FilterBar } from "@/components/market/FilterBar";
import { FreelanceTabs } from "@/components/market/FreelanceTabs";
import { ServiceList } from "@/components/market/ServiceList";
import { PageHead } from "@/components/market/parts";

export async function generateMetadata({ params }: PageProps<"/[lang]/services">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const d = await getDictionary(lang);
  return { title: d.market.servicesTitle, description: d.market.servicesIntro, alternates: { canonical: `/${lang}/services` } };
}

export default async function ServicesPage({ params, searchParams }: PageProps<"/[lang]/services">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const f = readFilters(await searchParams);
  const [dict, fmt, list, viewer] = await Promise.all([
    getDictionary(lang),
    getFormatters(lang),
    listServicesResult({ q: f.q, category: f.category, city: f.city, lang: f.lang, maxPrice: f.maxPrice }),
    getViewer(),
  ]);
  const m = dict.market;
  const rows = list.items.map((s) => serviceListRow(dict, fmt, lang, s));
  // The count rule: a number shows only at 10 or more.
  const line = list.failed ? null : serviceResultsLine(dict, fmt, rows.length);
  const filtered = Object.values(f.raw).some(Boolean);
  return (
    <Container className="max-w-4xl py-10 sm:py-14">
      <FreelanceTabs locale={lang} label={dict.nav.freelance} services={m.servicesTitle} projects={m.projectsTitle} current="services" />
      <PageHead
        title={m.servicesTitle}
        intro={m.servicesIntro}
        action={viewer?.profile.is_freelancer ? <ButtonLink href={`/${lang}/dashboard/services/new`} variant="dark">{m.newService}</ButtonLink> : undefined}
      />
      <div className="mt-8">
        <FilterBar dict={dict} action={`/${lang}/services`} values={f.raw} withPrice withLanguage />
      </div>
      {line && <p className="mt-6 text-sm text-ink-subtle" aria-live="polite">{line}</p>}
      <div className={line ? "mt-2" : "mt-6"}>
        <ServiceList locale={lang} dict={dict} rows={rows} failed={list.failed} filtered={filtered} />
      </div>
    </Container>
  );
}
