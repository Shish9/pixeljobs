"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { defaultLocale, isLocale, type Locale } from "@/i18n/config";
import type { ActionState } from "@/lib/action-state";
import { getViewer } from "@/lib/auth";
import { dbErrorKey } from "@/lib/db-errors";
import { createClient } from "@/lib/supabase/server";
import { fieldErrors, jobSchema, sourcedJobSchema } from "@/lib/validation";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function localeFrom(fd: FormData): Locale {
  const v = fd.get("locale");
  return isLocale(v) ? v : defaultLocale;
}
const str = (fd: FormData, key: string) => {
  const v = fd.get(key);
  return typeof v === "string" ? v : undefined;
};
function jobIdFrom(fd: FormData): number | null {
  const v = str(fd, "id");
  return v && /^\d{1,15}$/.test(v) ? Number(v) : null;
}
function echo(fd: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const key of new Set(fd.keys())) {
    if (key.startsWith("$") || key === "locale") continue;
    const all = fd.getAll(key).filter((v): v is string => typeof v === "string");
    if (all.length) out[key] = all.join(",");
  }
  return out;
}

/** Signed-in, active Member + per-request client. The database (RLS + triggers) stays the final authority. */
async function ctx() {
  const [viewer, supabase] = await Promise.all([getViewer(), createClient()]);
  if (!viewer || !supabase || viewer.profile.account_status !== "active") return null;
  return { viewer, supabase, userId: viewer.user.id };
}
const forbidden: ActionState = { status: "error", message: "errors.forbidden" };

/** Create a Job (needs the Employer mode, enforced by RLS) or edit one of your own. Either way it goes to review. */
export async function saveJobAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const c = await ctx();
  if (!c) return forbidden;
  const values = echo(fd);
  const locale = localeFrom(fd);
  const id = jobIdFrom(fd);
  const parsed = jobSchema.safeParse({
    title: str(fd, "title"),
    company: str(fd, "company"),
    description: str(fd, "description"),
    city: str(fd, "city"),
    category: str(fd, "category"),
    jobType: str(fd, "jobType"),
    salaryMin: str(fd, "salaryMin"),
    salaryMax: str(fd, "salaryMax"),
    applyUrl: str(fd, "applyUrl"),
    phone: str(fd, "phone"),
    acceptRules: str(fd, "acceptRules"),
  });
  if (!parsed.success) return { status: "error", fieldErrors: fieldErrors(parsed.error), values };
  const d = parsed.data;
  const fields = {
    job_title: d.title,
    company_name: d.company,
    job_type: d.jobType,
    city: d.city,
    category: d.category,
    job_description: d.description,
    salary_min_iqd: d.salaryMin,
    salary_max_iqd: d.salaryMax,
    apply_url: d.applyUrl,
    contact_phone: d.phone,
  };
  if (id) {
    const { data: mine } = await c.supabase.from("jobs").select("id").eq("id", id).eq("owner_id", c.userId).maybeSingle();
    if (!mine) return forbidden;
    const { error } = await c.supabase.from("jobs").update(fields).eq("id", id);
    if (error) return { status: "error", message: dbErrorKey(error), values };
  } else {
    // An empty company name falls back to the poster's display name in the database trigger.
    const { error } = await c.supabase.from("jobs").insert({ ...fields, rules_accepted_at: new Date().toISOString() });
    if (error) return { status: "error", message: dbErrorKey(error), values };
  }
  revalidatePath(`/${locale}`, "layout");
  redirect(`/${locale}/dashboard/jobs`);
}

/** Close a Job (leave the public list, keep the record). */
export async function closeJobAction(fd: FormData): Promise<void> {
  const c = await ctx();
  const id = jobIdFrom(fd);
  if (!c || !id) return;
  await c.supabase.from("jobs").update({ review_status: "archived" }).eq("id", id).eq("owner_id", c.userId);
  revalidatePath(`/${localeFrom(fd)}`, "layout");
}

/** Reopen a closed Job, or renew one that is about to expire or has expired. Content must already be approved. */
export async function renewJobAction(fd: FormData): Promise<void> {
  const c = await ctx();
  const id = jobIdFrom(fd);
  if (!c || !id) return;
  await c.supabase.rpc("renew_job", { p_job_id: id });
  revalidatePath(`/${localeFrom(fd)}`, "layout");
}

/** Staff decision on a Job in the review queue. Rejecting needs a reason the Employer will read. */
export async function reviewJobAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const c = await ctx();
  if (!c || !c.viewer.isStaff) return forbidden;
  const ref = str(fd, "ref") ?? "";
  const action = str(fd, "action");
  const note = (str(fd, "note") ?? "").trim().slice(0, 1000);
  if (!UUID.test(ref) || (action !== "approve" && action !== "reject")) return forbidden;
  if (action === "reject" && !note) return { status: "error", fieldErrors: { note: "jobs.reasonRequired" }, values: { note } };
  const { error } = await c.supabase.rpc("moderate", {
    p_target_type: "job",
    p_target_id: ref,
    p_action: action,
    p_note: note || null,
    p_report_id: null,
  });
  if (error) return { status: "error", message: dbErrorKey(error), values: { note } };
  revalidatePath(`/${localeFrom(fd)}`, "layout");
  return { status: "success" };
}

/** Staff post a Job found elsewhere. It is live at once and labelled with its source (database function, staff only). */
export async function postSourcedJobAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const c = await ctx();
  if (!c || !c.viewer.isStaff) return forbidden;
  const values = echo(fd);
  const parsed = sourcedJobSchema.safeParse({
    title: str(fd, "title"),
    company: str(fd, "company"),
    description: str(fd, "description"),
    city: str(fd, "city"),
    category: str(fd, "category"),
    jobType: str(fd, "jobType"),
    salaryMin: str(fd, "salaryMin"),
    salaryMax: str(fd, "salaryMax"),
    applyUrl: str(fd, "applyUrl"),
    phone: str(fd, "phone"),
    sourceName: str(fd, "sourceName") ?? "",
    sourceUrl: str(fd, "sourceUrl") ?? "",
  });
  if (!parsed.success) return { status: "error", fieldErrors: fieldErrors(parsed.error), values };
  const d = parsed.data;
  const { error } = await c.supabase.rpc("post_sourced_job", {
    p_title: d.title, p_company: d.company, p_city: d.city, p_category: d.category, p_job_type: d.jobType,
    p_description: d.description, p_apply_url: d.applyUrl, p_phone: d.phone, p_salary_min: d.salaryMin,
    p_salary_max: d.salaryMax, p_source_name: d.sourceName, p_source_url: d.sourceUrl,
  });
  if (error) return { status: "error", message: dbErrorKey(error), values };
  revalidatePath(`/${localeFrom(fd)}`, "layout");
  return { status: "success", message: "jobs.sourcedPosted" };
}

/** Staff hide or restore a Job outside the reports queue. moderate() decides who may: admins for any sourced Job, and the usual own/protected rules otherwise. */
export async function moderateJobAction(fd: FormData): Promise<void> {
  const c = await ctx();
  if (!c || !c.viewer.isStaff) return;
  const ref = str(fd, "ref") ?? "";
  const action = str(fd, "action");
  if (!UUID.test(ref) || (action !== "suspend" && action !== "restore")) return;
  await c.supabase.rpc("moderate", { p_target_type: "job", p_target_id: ref, p_action: action, p_note: null, p_report_id: null });
  revalidatePath(`/${localeFrom(fd)}`, "layout");
}

/**
 * Save or unsave a Job for the signed-in Member. Saving needs Job seeker mode (the database enforces it too).
 * "enable_and_save" is the one-tap path for a Member without the mode: they tapped a button that says so, so the mode is
 * switched on first and the Job saved. Every failure comes back as a message the page shows; nothing fails silently.
 */
export async function toggleSavedJobAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const c = await ctx();
  if (!c) return forbidden;
  const ref = str(fd, "ref") ?? "";
  const op = str(fd, "op");
  if (!UUID.test(ref) || (op !== "save" && op !== "unsave" && op !== "enable_and_save")) return forbidden;

  if (op === "unsave") {
    const { error } = await c.supabase.from("saved_items").delete().eq("user_id", c.userId).eq("item_type", "job").eq("item_id", ref);
    if (error) return { status: "error", message: dbErrorKey(error) };
  } else {
    if (!c.viewer.profile.is_job_seeker) {
      if (op === "save") return { status: "error", message: "jobs.needJobSeeker" };
      const { error } = await c.supabase.from("profiles").update({ is_job_seeker: true }).eq("id", c.userId);
      if (error) return { status: "error", message: dbErrorKey(error) };
    }
    const { error } = await c.supabase.from("saved_items").insert({ item_type: "job", item_id: ref });
    if (error && error.code !== "23505") {   // 23505: already saved, which is the state they asked for
      return { status: "error", message: error.code === "42501" ? "jobs.saveUnavailable" : dbErrorKey(error) };
    }
  }
  revalidatePath(`/${localeFrom(fd)}`, "layout");
  return { status: "success" };
}
