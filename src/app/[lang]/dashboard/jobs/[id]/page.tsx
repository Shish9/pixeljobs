import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { requireOnboardedViewer } from "@/lib/auth";
import { myJob } from "@/lib/jobs";
import { DashShell } from "@/components/market/DashShell";
import { JobForm } from "@/components/jobs/JobForms";
import { pickJobMessages } from "@/components/jobs/messages";

export const metadata: Metadata = { robots: { index: false } };

export default async function EditJobPage({ params }: PageProps<"/[lang]/dashboard/jobs/[id]">) {
  const { lang, id } = await params;
  if (!isLocale(lang) || !/^\d{1,15}$/.test(id)) notFound();
  const viewer = await requireOnboardedViewer(lang, `/${lang}/dashboard/jobs/${id}`);
  const [dict, job] = await Promise.all([getDictionary(lang), myJob(viewer.user.id, Number(id))]);
  if (!job || job.review_status === null || job.review_status === "suspended") notFound();
  return (
    <DashShell locale={lang} dict={dict} viewer={viewer} current="/jobs" title={dict.jobs.editJob}>
      <div className="max-w-3xl"><JobForm locale={lang} m={pickJobMessages(dict)} job={job} companyDefault={viewer.profile.display_name} /></div>
    </DashShell>
  );
}
