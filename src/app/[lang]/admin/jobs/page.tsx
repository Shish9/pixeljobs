import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getFormatters } from "@/i18n/format-server";
import { interpolate } from "@/i18n/translate";
import { requireStaff } from "@/lib/auth";
import { closeJobAction, moderateJobAction, renewJobAction } from "@/lib/actions/jobs";
import { hiddenJobs, reviewQueue, sourcedJobs } from "@/lib/jobs";
import { AdminShell } from "@/components/admin/AdminShell";
import { EmptyState } from "@/components/ui/Card";
import { JobForm, JobReviewForm } from "@/components/jobs/JobForms";
import { pickJobMessages } from "@/components/jobs/messages";
import { StatusBadge } from "@/components/market/parts";
import { canRenew, cityLabel, jobStatusTone, ownStatus, salaryLabel, typeLabel } from "@/components/jobs/JobParts";
import { translate } from "@/i18n/translate";

export const metadata: Metadata = { robots: { index: false } };

export default async function AdminJobsPage({ params }: PageProps<"/[lang]/admin/jobs">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const viewer = await requireStaff(lang);
  const [dict, fmt, queue, sourced, hiddenList] = await Promise.all([getDictionary(lang), getFormatters(lang), reviewQueue(), sourcedJobs(), hiddenJobs()]);
  const btn = "inline-flex h-9 items-center rounded-md border border-ink px-3 text-sm font-semibold hover:bg-sunken";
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

      <section aria-labelledby="hidden-title" className="mt-14">
        <h2 id="hidden-title" className="text-xl font-extrabold">{j.hiddenTitle}</h2>
        <p className="mt-1 max-w-2xl text-ink-muted">{j.hiddenIntro}</p>
        {hiddenList.length === 0 ? (
          <div className="mt-6"><EmptyState title={j.hiddenEmpty} /></div>
        ) : (
          <ul className="mt-6 border-t border-ink">
            {hiddenList.map((job) => (
              <li key={job.ref} className="flex flex-wrap items-start justify-between gap-3 border-b border-line py-5">
                <div className="min-w-0">
                  <h3 className="text-lg font-semibold" dir="auto">{job.job_title}</h3>
                  <p className="mt-1 text-sm text-ink-subtle" dir="auto">{[job.company_name, cityLabel(dict, job.city)].filter(Boolean).join(" · ")}</p>
                </div>
                <form action={moderateJobAction}>
                  <input type="hidden" name="locale" value={lang} />
                  <input type="hidden" name="ref" value={job.ref} />
                  <input type="hidden" name="action" value="restore" />
                  <button type="submit" className={btn}>{j.restore}</button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="sourced-title" className="mt-14">
        <h2 id="sourced-title" className="text-xl font-extrabold">{j.sourcedTitle}</h2>
        <p className="mt-1 max-w-2xl text-ink-muted">{j.sourcedIntro}</p>
        <div className="mt-6 max-w-3xl"><JobForm locale={lang} m={m} variant="sourced" /></div>
      </section>

      <section aria-labelledby="sourced-list" className="mt-14">
        <h2 id="sourced-list" className="text-xl font-extrabold">{j.sourcedList}</h2>
        {sourced.length === 0 ? (
          <div className="mt-6"><EmptyState title={j.sourcedEmpty} /></div>
        ) : (
          <ul className="mt-6 border-t border-ink">
            {sourced.map((job) => {
              const status = ownStatus(job);
              const mine = job.owner_id === viewer.user.id;
              const hidden = (name: string, value: string) => <input type="hidden" name={name} value={value} />;
              return (
                <li key={job.ref} className="border-b border-line py-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-lg font-semibold" dir="auto">{job.job_title}</h3>
                      <p className="mt-1 text-sm text-ink-subtle" dir="auto">{[job.company_name, cityLabel(dict, job.city), job.source_name].filter(Boolean).join(" · ")}</p>
                    </div>
                    <StatusBadge tone={jobStatusTone(status)}>{translate(dict, `jobs.st_${status}`)}</StatusBadge>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {mine && job.review_status === "published" && (
                      <form action={closeJobAction}>{hidden("locale", lang)}{hidden("id", String(job.id))}<button type="submit" className={btn}>{j.close}</button></form>
                    )}
                    {mine && canRenew(job) && (
                      <form action={renewJobAction}>{hidden("locale", lang)}{hidden("id", String(job.id))}
                        <button type="submit" className={btn}>{status === "archived" ? j.reopen : j.renew}</button></form>
                    )}
                    {viewer.roles.includes("admin") && (job.review_status === "published" || job.review_status === "suspended") && (
                      <form action={moderateJobAction}>{hidden("locale", lang)}{hidden("ref", job.ref)}
                        {hidden("action", job.review_status === "suspended" ? "restore" : "suspend")}
                        <button type="submit" className={btn}>{job.review_status === "suspended" ? j.restore : j.hide}</button></form>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </AdminShell>
  );
}
