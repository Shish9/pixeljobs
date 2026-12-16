import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getFormatters } from "@/i18n/format-server";
import { latestJobs } from "@/lib/jobs";
import { latestServices } from "@/lib/market";
import { jobRow, serviceRow } from "@/lib/home-rows";
import { Alert } from "@/components/ui/Alert";
import { Container } from "@/components/ui/Card";
import { SearchSentence } from "@/components/search/SearchSentence";
import { HomeColumns } from "@/components/home/HomeColumns";
import { NoteStrip } from "@/components/home/NoteStrip";

export default async function HomePage({ params, searchParams }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const [dict, fmt, jobs, services] = await Promise.all([getDictionary(lang), getFormatters(lang), latestJobs(5), latestServices(5)]);
  const sp = await searchParams;

  return (
    <>
      {sp.signed_out === "1" && (
        <Container className="pt-6"><Alert tone="success">{dict.auth.signedOut}</Alert></Container>
      )}

      {/* Headline, then the sentence you complete: the search is the first thing to do. */}
      <Container className="pt-10 sm:pt-16">
        <h1 className="max-w-5xl text-[clamp(2.5rem,6.6vw,5.5rem)] leading-[1] font-extrabold tracking-[-0.035em] rtl:leading-[1.35] rtl:font-bold rtl:tracking-normal">
          {dict.home.headline}
        </h1>
        <p className="mt-5 max-w-2xl text-xl text-ink-muted sm:text-2xl">{dict.home.sub}</p>
        <div className="mt-8 sm:mt-10">
          <SearchSentence locale={lang} dict={dict} />
        </div>
      </Container>

      {/* Jobs and Freelance: equal columns of real, current entries. */}
      <Container className="mt-16 sm:mt-24">
        <HomeColumns
          locale={lang}
          dict={dict}
          fmt={fmt}
          jobs={{ rows: jobs.items.map((j) => jobRow(dict, fmt, lang, j)), total: jobs.total, failed: jobs.failed }}
          services={{ rows: services.items.map((s) => serviceRow(dict, fmt, lang, s)), total: services.total, failed: services.failed }}
        />
      </Container>

      <div className="mt-16 sm:mt-24">
        <NoteStrip dict={dict} num={(n) => fmt.number(n)} />
      </div>
    </>
  );
}
