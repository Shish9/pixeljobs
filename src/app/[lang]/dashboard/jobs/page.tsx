import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getFormatters } from "@/i18n/format-server";
import { interpolate, translate } from "@/i18n/translate";
import { requireOnboardedViewer } from "@/lib/auth";
import { closeJobAction, renewJobAction } from "@/lib/actions/jobs";
import { myJobs } from "@/lib/jobs";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/Card";
import { DashShell } from "@/components/market/DashShell";
import { StatusBadge } from "@/components/market/parts";
import { canRenew, cityLabel, jobStatusTone, ownStatus, salaryLabel, typeLabel } from "@/components/jobs/JobParts";

export const metadata: Metadata = { robots: { index: false } };

export default async function DashJobsPage({ params }: PageProps<"/[lang]/dashboard/jobs">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const viewer = await requireOnboardedViewer(lang, `/${lang}/dashboard/jobs`);
  const [dict, fmt, jobs] = await Promise.all([getDictionary(lang), getFormatters(lang), myJobs(viewer.user.id)]);
  const j = dict.jobs;
  const hidden = "inline-flex h-9 items-center rounded-md border border-ink px-3 text-sm font-semibold hover:bg-sunken";
  // An Employer whose Hiring mode is off can still look after Jobs they already posted; only new posting is gated.
  const canPost = viewer.profile.is_employer;
  return (
    <DashShell locale={lang} dict={dict} viewer={viewer} current="/jobs" title={j.navJobs} intro={j.dashIntro}
      action={canPost ? <ButtonLink href={`/${lang}/dashboard/jobs/new`} variant="dark">{j.newJob}</ButtonLink> : undefined}
      requires={jobs.length === 0 ? "employer" : undefined}>
      {jobs.length === 0 ? (
        <EmptyState title={j.dashEmpty} action={<ButtonLink href={`/${lang}/dashboard/jobs/new`}>{j.newJob}</ButtonLink>} />
      ) : (
        <ul className="border-t border-ink">
          {jobs.map((job) => {
            const status = ownStatus(job);
            const salary = salaryLabel(dict, fmt, job);
            return (
              <li key={job.id} className="border-b border-line py-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="text-lg font-semibold" dir="auto">{job.job_title}</h2>
                    <p className="mt-1 text-sm text-ink-subtle">
                      {[job.company_name, cityLabel(dict, job.city), typeLabel(dict, job.job_type), salary].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  <StatusBadge tone={jobStatusTone(status)}>{translate(dict, `jobs.st_${status}`)}</StatusBadge>
                </div>
                {job.review_status === "rejected" && job.rejection_reason && (
                  <p className="mt-2 rounded-md bg-danger-50 px-3 py-2 text-sm text-danger-700" dir="auto">
                    {interpolate(j.rejectedReason, { reason: job.rejection_reason })}
                  </p>
                )}
                {job.review_status === "published" && job.expires_at && (
                  <p className="mt-2 text-sm text-ink-subtle">{interpolate(j.endsOn, { date: fmt.date(job.expires_at) })}</p>
                )}
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {job.review_status !== "suspended" && <Link href={`/${lang}/dashboard/jobs/${job.id}`} className={hidden}>{j.edit}</Link>}
                  {job.review_status === "published" && status !== "expired" && (
                    <Link href={`/${lang}/jobs/${job.slug}`} className={hidden}>{j.view}</Link>
                  )}
                  {(job.review_status === "published" || job.review_status === "pending_review") && (
                    <form action={closeJobAction}>
                      <input type="hidden" name="locale" value={lang} /><input type="hidden" name="id" value={job.id} />
                      <button type="submit" className={hidden}>{j.close}</button>
                    </form>
                  )}
                  {canRenew(job) && (
                    <form action={renewJobAction}>
                      <input type="hidden" name="locale" value={lang} /><input type="hidden" name="id" value={job.id} />
                      <button type="submit" className={hidden}>{status === "archived" ? j.reopen : j.renew}</button>
                    </form>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </DashShell>
  );
}
