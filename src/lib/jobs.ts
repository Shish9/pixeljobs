import "server-only";
import type { Tables } from "@/lib/database.types";
import { createClient } from "@/lib/supabase/server";
import type { JobFilters } from "@/lib/job-filters";

/**
 * Jobs posted by Employers. Legacy imported rows have review_status NULL and are hidden by RLS and by every
 * query here. Public visibility = published AND not expired; the database policy enforces the same rule.
 */
export type Job = Tables<"jobs">;

const PUBLIC_COLUMNS =
  "id, ref, slug, job_title, company_name, company_website, job_type, remote_policy, city, category, job_description, " +
  "salary_min_iqd, salary_max_iqd, apply_url, contact_phone, published_date, expires_at, approved_at, owner_id, review_status, " +
  "source_name, source_url";

export type PublicJob = Pick<
  Job,
  | "id" | "ref" | "slug" | "job_title" | "company_name" | "company_website" | "job_type" | "remote_policy" | "city" | "category"
  | "job_description" | "salary_min_iqd" | "salary_max_iqd" | "apply_url" | "contact_phone" | "published_date" | "expires_at"
  | "approved_at" | "owner_id" | "review_status" | "source_name" | "source_url"
>;

const live = () => new Date().toISOString();

/** The Jobs list with an honest `failed` flag, so a page never says "no Jobs" when the read itself failed. */
export type JobList = { items: PublicJob[]; failed: boolean };

export async function listJobsResult(filters: JobFilters = {}): Promise<JobList> {
  const supabase = await createClient();
  if (!supabase) return { items: [], failed: true };
  let query = supabase
    .from("jobs")
    .select(PUBLIC_COLUMNS)
    .eq("review_status", "published")
    .gt("expires_at", live());
  if (filters.city) query = query.eq("city", filters.city);
  if (filters.category) query = query.eq("category", filters.category);
  if (filters.type) query = query.eq("job_type", filters.type);
  const { data, error } = await query.order("approved_at", { ascending: false }).limit(200);
  if (error) {
    console.error("[jobs] list failed", error.message);
    return { items: [], failed: true };
  }
  return { items: data as unknown as PublicJob[], failed: false };
}

export async function listJobs(filters: JobFilters = {}): Promise<PublicJob[]> {
  const supabase = await createClient();
  if (!supabase) return [];
  let query = supabase
    .from("jobs")
    .select(PUBLIC_COLUMNS)
    .eq("review_status", "published")
    .gt("expires_at", live());
  if (filters.city) query = query.eq("city", filters.city);
  if (filters.category) query = query.eq("category", filters.category);
  if (filters.type) query = query.eq("job_type", filters.type);
  const { data, error } = await query.order("approved_at", { ascending: false }).limit(200);
  if (error) {
    console.error("[jobs] list failed", error.message);
    return [];
  }
  return data as unknown as PublicJob[];
}

export async function getJob(slug: string): Promise<PublicJob | null> {
  if (!/^[a-z0-9-]{1,200}$/.test(slug)) return null;
  const supabase = await createClient();
  if (!supabase) return null;
  const { data } = await supabase
    .from("jobs")
    .select(PUBLIC_COLUMNS)
    .eq("slug", slug)
    .eq("review_status", "published")
    .gt("expires_at", live())
    .maybeSingle();
  return (data as unknown as PublicJob | null) ?? null;
}

const OWN_COLUMNS = `${PUBLIC_COLUMNS}, rejection_reason, created_at, updated_at`;
export type OwnJob = PublicJob & Pick<Job, "rejection_reason" | "created_at" | "updated_at">;

/** The signed-in Employer's own Jobs (RLS limits the rows; the filter keeps staff from seeing everyone's here). */
export async function myJobs(userId: string): Promise<OwnJob[]> {
  const supabase = await createClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("jobs")
    .select(OWN_COLUMNS)
    .eq("owner_id", userId)
    .not("review_status", "is", null)
    .order("created_at", { ascending: false })
    .limit(100);
  return (data ?? []) as unknown as OwnJob[];
}

export async function myJob(userId: string, id: number): Promise<OwnJob | null> {
  const supabase = await createClient();
  if (!supabase) return null;
  const { data } = await supabase.from("jobs").select(OWN_COLUMNS).eq("id", id).eq("owner_id", userId).maybeSingle();
  return (data as unknown as OwnJob | null) ?? null;
}

export type QueuedJob = PublicJob & { ownerName: string; earlierBad: number };

/**
 * Jobs waiting for review, oldest first, each with how many of the same Employer's OTHER Jobs staff earlier
 * rejected or hid (read from the moderation log, never from the Job itself, so a re-submitted Job is not counted
 * against itself). Staff only: RLS lets staff read every Job and the log.
 */
export async function reviewQueue(): Promise<QueuedJob[]> {
  const supabase = await createClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("jobs")
    .select(PUBLIC_COLUMNS)
    .eq("review_status", "pending_review")
    .order("updated_at", { ascending: true })
    .limit(100);
  const jobs = (data ?? []) as unknown as PublicJob[];
  if (jobs.length === 0) return [];

  const owners = [...new Set(jobs.map((j) => j.owner_id).filter((x): x is string => Boolean(x)))];
  const [{ data: people }, { data: theirs }] = await Promise.all([
    supabase.from("profiles").select("id, display_name").in("id", owners),
    supabase.from("jobs").select("ref, owner_id").in("owner_id", owners).not("review_status", "is", null),
  ]);
  const refs = (theirs ?? []).map((j) => j.ref);
  const { data: actions } = refs.length
    ? await supabase.from("moderation_actions").select("target_id, action").eq("target_type", "job").in("action", ["reject", "suspend"]).in("target_id", refs)
    : { data: [] as { target_id: string; action: string }[] };

  const ownerOf = new Map((theirs ?? []).map((j) => [j.ref, j.owner_id]));
  const bad = new Map<string, Set<string>>();   // owner -> distinct Job refs that were rejected or hidden
  for (const a of actions ?? []) {
    const owner = ownerOf.get(a.target_id);
    if (owner) bad.set(owner, (bad.get(owner) ?? new Set()).add(a.target_id));
  }
  const names = new Map((people ?? []).map((p) => [p.id, p.display_name]));
  return jobs.map((j) => ({
    ...j,
    ownerName: (j.owner_id && names.get(j.owner_id)) || "",
    earlierBad: [...(bad.get(j.owner_id ?? "") ?? [])].filter((ref) => ref !== j.ref).length,
  }));
}

/** Whether the dashboard menu shows "My jobs": Employer mode is on, or the Member still has Jobs they posted. */
export async function showsJobsNav(userId: string, isEmployer: boolean): Promise<boolean> {
  if (isEmployer) return true;
  const supabase = await createClient();
  if (!supabase) return false;
  const { count } = await supabase.from("jobs").select("id", { count: "exact", head: true }).eq("owner_id", userId).not("review_status", "is", null);
  return (count ?? 0) > 0;
}

/** Staff view of Jobs found elsewhere (#20), newest first. Only staff reach the page that calls this. */
/** Jobs that are not found elsewhere and that staff (or 3 different reporters) hid; staff restore them here. */
export async function hiddenJobs(): Promise<PublicJob[]> {
  const supabase = await createClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("jobs")
    .select(PUBLIC_COLUMNS)
    .eq("review_status", "suspended")
    .is("source_name", null)
    .order("updated_at", { ascending: false })
    .limit(50);
  return (data ?? []) as unknown as PublicJob[];
}

export async function sourcedJobs(): Promise<PublicJob[]> {
  const supabase = await createClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("jobs")
    .select(PUBLIC_COLUMNS)
    .not("source_name", "is", null)
    .order("approved_at", { ascending: false })
    .limit(50);
  return (data ?? []) as unknown as PublicJob[];
}

/** The Jobs a Member saved. Reads go through RLS, so a Job that was hidden, closed or has expired simply isn't returned. */
export async function savedJobs(userId: string): Promise<PublicJob[]> {
  const supabase = await createClient();
  if (!supabase) return [];
  const { data: rows } = await supabase.from("saved_items").select("item_id, created_at").eq("user_id", userId).eq("item_type", "job").order("created_at", { ascending: false });
  const refs = (rows ?? []).map((r) => r.item_id);
  if (refs.length === 0) return [];
  const { data } = await supabase.from("jobs").select(PUBLIC_COLUMNS).in("ref", refs).eq("review_status", "published").gt("expires_at", live());
  const byRef = new Map(((data ?? []) as unknown as PublicJob[]).map((j) => [j.ref, j]));
  return refs.flatMap((r) => byRef.get(r) ?? []);
}

/** The newest published Jobs for the home page, with the real total. `failed` is true when the read itself failed, so a page never says "no Jobs" during an outage. */
export type Latest<T> = { items: T[]; total: number; failed: boolean };

export async function latestJobs(limit = 5): Promise<Latest<PublicJob>> {
  const supabase = await createClient();
  if (!supabase) return { items: [], total: 0, failed: true };
  const { data, count, error } = await supabase
    .from("jobs")
    .select(PUBLIC_COLUMNS, { count: "exact" })
    .eq("review_status", "published")
    .gt("expires_at", live())
    .order("approved_at", { ascending: false })
    .limit(limit);
  if (error) {
    console.error("[jobs] latest failed", error.message);
    return { items: [], total: 0, failed: true };
  }
  return { items: data as unknown as PublicJob[], total: count ?? (data?.length ?? 0), failed: false };
}
