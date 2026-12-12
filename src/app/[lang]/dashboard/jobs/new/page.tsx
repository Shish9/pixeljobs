import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { requireOnboardedViewer } from "@/lib/auth";
import { Alert } from "@/components/ui/Alert";
import { DashShell } from "@/components/market/DashShell";
import { JobForm } from "@/components/jobs/JobForms";
import { pickJobMessages } from "@/components/jobs/messages";

export const metadata: Metadata = { robots: { index: false } };

export default async function NewJobPage({ params }: PageProps<"/[lang]/dashboard/jobs/new">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const viewer = await requireOnboardedViewer(lang, `/${lang}/dashboard/jobs/new`);
  const dict = await getDictionary(lang);
  return (
    <DashShell locale={lang} dict={dict} viewer={viewer} current="/jobs" title={dict.jobs.newJob} requires="employer">
      {!viewer.emailConfirmed && <Alert tone="warning" className="mb-6">{dict.errors.actionEmail}</Alert>}
      <div className="max-w-3xl"><JobForm locale={lang} m={pickJobMessages(dict)} companyDefault={viewer.profile.display_name} /></div>
    </DashShell>
  );
}
