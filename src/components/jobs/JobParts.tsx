import type { Dictionary } from "@/i18n/dictionaries/en";
import { interpolate, translate } from "@/i18n/translate";
import type { PublicJob } from "@/lib/jobs";

type Fmt = { number: (n: number) => string; date: (d: string) => string };

/** "500,000 – 900,000 IQD", or null when the Job lists no salary. */
export function salaryLabel(dict: Dictionary, fmt: Fmt, job: Pick<PublicJob, "salary_min_iqd" | "salary_max_iqd">): string | null {
  if (job.salary_min_iqd === null || job.salary_max_iqd === null) return null;
  return interpolate(dict.jobs.salaryRange, { min: fmt.number(job.salary_min_iqd), max: fmt.number(job.salary_max_iqd) });
}

export function typeLabel(dict: Dictionary, jobType: string): string {
  return translate(dict, `jobs.type_${jobType.replace("-", "_")}`) || jobType;
}

export function cityLabel(dict: Dictionary, city: string | null): string | null {
  if (!city) return null;
  return (dict.cities as Record<string, string>)[city] ?? null;
}

/** What an Employer sees on their own Job: the lifecycle state, with "expired" derived from the end date. */
export function ownStatus(job: Pick<PublicJob, "review_status" | "expires_at">): string {
  if (job.review_status === "published" && job.expires_at && new Date(job.expires_at).getTime() <= Date.now()) return "expired";
  return job.review_status ?? "archived";
}

export function jobStatusTone(status: string): "green" | "amber" | "red" | "neutral" {
  if (status === "published") return "green";
  if (status === "pending_review") return "amber";
  if (status === "rejected" || status === "suspended") return "red";
  return "neutral";
}

/** Reopen (closed) or renew (live with 7 days or fewer left, or expired). Only for content staff already approved. */
export function canRenew(job: Pick<PublicJob, "review_status" | "expires_at" | "approved_at">): boolean {
  if (!job.approved_at) return false;
  const status = ownStatus(job);
  if (status === "archived" || status === "expired") return true;
  if (status !== "published" || !job.expires_at) return false;
  return new Date(job.expires_at).getTime() - Date.now() <= 7 * 86_400_000;
}
