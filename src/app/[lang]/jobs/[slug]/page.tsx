import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, Phone } from "lucide-react";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getFormatters } from "@/i18n/format-server";
import { interpolate } from "@/i18n/translate";
import { getViewer } from "@/lib/auth";
import { getJob } from "@/lib/jobs";
import { safeExternalUrl } from "@/lib/text";
import { buttonClasses } from "@/components/ui/Button";
import { Badge, Card, Container } from "@/components/ui/Card";
import { SourceLabel, cityLabel, salaryLabel, typeLabel } from "@/components/jobs/JobParts";
import { savedSet } from "@/lib/market";
import { SaveJobButton } from "@/components/jobs/SaveJobButton";
import { pickJobMessages } from "@/components/jobs/messages";
import { ReportButton } from "@/components/trust/TrustForms";
import { pickTrustMessages } from "@/components/trust/messages";

export async function generateMetadata({ params }: PageProps<"/[lang]/jobs/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const job = await getJob(slug);
  if (!job) return {};
  return { title: `${job.job_title} — ${job.company_name}`, alternates: { canonical: `/${lang}/jobs/${slug}` } };
}

export default async function JobPage({ params }: PageProps<"/[lang]/jobs/[slug]">) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const [dict, job, fmt, viewer] = await Promise.all([getDictionary(lang), getJob(slug), getFormatters(lang), getViewer()]);
  if (!job) notFound();

  const j = dict.jobs;
  // Signed-in Members who don't own the Job may report it (3 different reporters hide it until staff decide).
  const tm = viewer && viewer.user.id !== job.owner_id ? pickTrustMessages(dict) : undefined;
  const saved = viewer ? (await savedSet(viewer.user.id)).has(`job:${job.ref}`) : false;
  const applyUrl = job.apply_url ? safeExternalUrl(job.apply_url) : null;
  const city = cityLabel(dict, job.city);
  const salary = salaryLabel(dict, fmt, job);
  const phoneHref = job.contact_phone ? `tel:${job.contact_phone.replace(/[^+0-9]/g, "")}` : null;

  return (
    <Container className="max-w-4xl py-10 sm:py-14">
      <Link href={`/${lang}/jobs`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-muted hover:text-ink">
        <ArrowLeft className="size-4 rtl:-scale-x-100" aria-hidden="true" /> {j.back}
      </Link>
      <div className="mt-6 grid gap-8 md:grid-cols-[1fr_300px]">
        <article dir="auto">
          <p className="text-ink-subtle">{job.company_name}</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight">{job.job_title}</h1>
          {job.source_name && <div className="mt-2"><SourceLabel dict={dict} job={job} link /></div>}
          <div className="mt-4 flex flex-wrap gap-2">
            {job.category && <Badge>{dict.categories[job.category as keyof typeof dict.categories]}</Badge>}
            <Badge>{typeLabel(dict, job.job_type)}</Badge>
            {city && <Badge>{city}</Badge>}
            {salary && <Badge tone="warning">{salary}</Badge>}
          </div>
          <p className="mt-8 whitespace-pre-line leading-relaxed text-ink-muted">{job.job_description}</p>
        </article>
        <aside className="space-y-4">
          <Card className="p-5">
            <p className="text-sm text-ink-subtle">{interpolate(j.posted, { date: fmt.date(job.published_date) })}</p>
            {job.expires_at && <p className="mt-1 text-sm text-ink-subtle">{interpolate(j.endsOn, { date: fmt.date(job.expires_at) })}</p>}
            {applyUrl && (
              <a href={applyUrl} target="_blank" rel="noopener noreferrer nofollow" className={buttonClasses("primary", "md", "mt-4 w-full")}>
                {j.apply} <ExternalLink className="size-4" aria-hidden="true" />
              </a>
            )}
            {phoneHref && job.contact_phone && (
              <p className="mt-4 text-sm">
                <span className="font-semibold">{j.contactTitle}</span>
                <a href={phoneHref} dir="ltr" className="mt-1 flex items-center gap-2 text-base font-semibold underline underline-offset-4">
                  <Phone className="size-4" aria-hidden="true" /> {job.contact_phone}
                </a>
              </p>
            )}
            <p className="mt-3 text-xs text-ink-subtle">{j.applyNote}</p>
            <div className="mt-4 border-t border-line pt-4">
              {viewer ? (
                <SaveJobButton locale={lang} jobRef={job.ref} saved={saved} jobSeeker={viewer.profile.is_job_seeker} m={pickJobMessages(dict)} />
              ) : (
                <Link href={`/${lang}/sign-in?next=${encodeURIComponent(`/${lang}/jobs/${slug}`)}`} className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">{j.signInToSave}</Link>
              )}
            </div>
          </Card>
          <Card className="p-5">
            <h2 className="font-bold">{j.safetyTitle}</h2>
            <ul className="mt-2 list-disc space-y-2 ps-5 text-sm text-ink-muted">
              <li>{j.safety1}</li>
              <li>{j.safety2}</li>
              <li>{j.safety3}</li>
            </ul>
          </Card>
          {tm && <ReportButton locale={lang} m={tm} targetType="job" targetId={job.ref} />}
        </aside>
      </div>
    </Container>
  );
}
