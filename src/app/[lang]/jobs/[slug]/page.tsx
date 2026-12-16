import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getFormatters } from "@/i18n/format-server";
import { getViewer } from "@/lib/auth";
import { getJob } from "@/lib/jobs";
import { Container } from "@/components/ui/Card";
import { JobDetail } from "@/components/jobs/JobDetail";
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

  return (
    <Container className="py-10 sm:py-14">
      <Link href={`/${lang}/jobs`} className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-ink-muted hover:text-ink">
        <ArrowLeft className="size-4 rtl:-scale-x-100" aria-hidden="true" /> {j.back}
      </Link>
      <div className="mt-4">
        <JobDetail
          dict={dict}
          fmt={fmt}
          job={job}
          save={
            viewer ? (
              <SaveJobButton locale={lang} jobRef={job.ref} saved={saved} jobSeeker={viewer.profile.is_job_seeker} m={pickJobMessages(dict)} />
            ) : (
              <Link href={`/${lang}/sign-in?next=${encodeURIComponent(`/${lang}/jobs/${slug}`)}`} className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">{j.signInToSave}</Link>
            )
          }
          report={tm ? <ReportButton locale={lang} m={tm} targetType="job" targetId={job.ref} /> : null}
        />
      </div>
    </Container>
  );
}
