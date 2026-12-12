import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getFormatters } from "@/i18n/format-server";
import { interpolate } from "@/i18n/translate";
import { requireStaff } from "@/lib/auth";
import { reviewQueue } from "@/lib/jobs";
import { AdminShell } from "@/components/admin/AdminShell";
import { EmptyState } from "@/components/ui/Card";
import { JobReviewForm } from "@/components/jobs/JobForms";
import { pickJobMessages } from "@/components/jobs/messages";
import { cityLabel, salaryLabel, typeLabel } from "@/components/jobs/JobParts";

export const metadata: Metadata = { robots: { index: false } };

export default async function AdminJobsPage({ params }: PageProps<"/[lang]/admin/jobs">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  await requireStaff(lang);
  const [dict, fmt, queue] = await Promise.all([getDictionary(lang), getFormatters(lang), reviewQueue()]);
  const j = dict.jobs;
  const m = pickJobMessages(dict);
  return (
    <AdminShell locale={lang} dict={dict} current="/jobs">
      <h2 className="text-xl font-extrabold">{j.queueTitle}</h2>
      <p className="mt-1 max-w-2xl text-ink-muted">{j.queueIntro}</p>
      {queue.length === 0 ? (
        <div className="mt-6"><EmptyState title={j.queueEmpty} /></div>
      ) : (
        <ul className="mt-6 border-t border-ink">
          {queue.map((job) => {
            const salary = salaryLabel(dict, fmt, job);
            return (
              <li key={job.ref} className="border-b border-line py-6">
                <h3 className="text-lg font-semibold" dir="auto">{job.job_title}</h3>
                <p className="mt-1 text-sm text-ink-subtle" dir="auto">
                  {[job.company_name, cityLabel(dict, job.city), job.category ? dict.categories[job.category as keyof typeof dict.categories] : null, typeLabel(dict, job.job_type), salary]
                    .filter(Boolean).join(" · ")}
                </p>
                <p className="mt-1 text-sm text-ink-subtle" dir="auto">{interpolate(j.postedBy, { name: job.ownerName })}</p>
                <p className="mt-1 text-sm font-semibold">{interpolate(j.earlier, { count: fmt.number(job.earlierBad) })}</p>
                <p className="mt-3 whitespace-pre-line text-ink-muted" dir="auto">{job.job_description}</p>
                <dl className="mt-3 grid gap-1 text-sm" dir="auto">
                  {job.apply_url && <div><dt className="inline font-semibold">{j.fApplyUrl}: </dt><dd className="inline break-all" dir="ltr">{job.apply_url}</dd></div>}
                  {job.contact_phone && <div><dt className="inline font-semibold">{j.fPhone}: </dt><dd className="inline" dir="ltr">{job.contact_phone}</dd></div>}
                </dl>
                <JobReviewForm locale={lang} jobRef={job.ref} m={m} />
              </li>
            );
          })}
        </ul>
      )}
    </AdminShell>
  );
}
