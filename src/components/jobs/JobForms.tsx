"use client";

import { useActionState } from "react";
import { translate } from "@/i18n/translate";
import { idleState, type ActionState } from "@/lib/action-state";
import { postSourcedJobAction, reviewJobAction, saveJobAction } from "@/lib/actions/jobs";
import { CATEGORY_KEYS } from "@/lib/taxonomy";
import { CITY_KEYS, JOB_TYPES } from "@/lib/validation";
import { Alert } from "@/components/ui/Alert";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";

import type { JobMessages } from "./messages";

const t = (m: JobMessages, key?: string, vars?: Record<string, string | number>) => (key ? translate(m, key, { min: 5, max: 5000, ...vars }) : undefined);
const Hidden = ({ name, value }: { name: string; value: string }) => <input type="hidden" name={name} value={value} />;

/** Echoed values (what was typed) win over the saved Job, so nobody loses text after a validation error. */
function pick(state: ActionState, key: string, saved?: string | number | null) {
  const echoed = state.values?.[key];
  return echoed !== undefined ? echoed : saved === null || saved === undefined ? "" : String(saved);
}

export type EditableJob = {
  id: number; job_title: string; company_name: string; city: string | null; category: string | null; job_type: string;
  job_description: string; apply_url: string; contact_phone: string | null; salary_min_iqd: number | null; salary_max_iqd: number | null;
};

/**
 * The Job form. "employer": an Employer posts or edits their own Job (goes to review, needs the scam rules).
 * "sourced": staff post a Job found elsewhere (live at once, needs a source name and link, company required).
 */
export function JobForm({ locale, m, job, companyDefault, variant = "employer" }: {
  locale: string; m: JobMessages; job?: EditableJob; companyDefault?: string; variant?: "employer" | "sourced";
}) {
  const sourced = variant === "sourced";
  const [state, action] = useActionState(sourced ? postSourcedJobAction : saveJobAction, idleState);
  const fe = state.fieldErrors ?? {};
  const j = m.jobs;
  const v = (key: string, saved?: string | number | null) => pick(state, key, saved);
  const failed = state.status === "error";
  return (
    <form action={action} noValidate className="space-y-5">
      <Hidden name="locale" value={locale} />
      {job && <Hidden name="id" value={String(job.id)} />}
      {failed && state.message && <Alert tone="danger">{t(m, state.message)}</Alert>}
      {failed && !state.message && Object.keys(fe).length > 0 && <Alert tone="danger">{m.errors.checkFields}</Alert>}
      {state.status === "success" && state.message && <Alert tone="success">{t(m, state.message)}</Alert>}
      <Field id="title" label={j.fTitle} error={t(m, fe.title, { min: 5, max: 120 })}>
        {(d, invalid) => <Input id="title" name="title" required minLength={5} maxLength={120} defaultValue={v("title", job?.job_title)} aria-describedby={d} aria-invalid={invalid} />}
      </Field>
      <Field id="company" label={j.fCompany} hint={sourced ? undefined : j.fCompanyHint} optionalLabel={sourced ? undefined : m.common.optional} error={t(m, fe.company, { max: 120 })}>
        {(d, invalid) => <Input id="company" name="company" maxLength={120} defaultValue={v("company", job?.company_name)} placeholder={companyDefault} aria-describedby={d} aria-invalid={invalid} />}
      </Field>
      <div className="grid gap-5 sm:grid-cols-3">
        <Field id="city" label={j.fCity} error={t(m, fe.city)}>
          {(d, invalid) => (
            <Select key={v("city", job?.city)} id="city" name="city" required defaultValue={v("city", job?.city)} aria-describedby={d} aria-invalid={invalid}>
              <option value="" disabled>{j.fCity}</option>
              {CITY_KEYS.map((k) => <option key={k} value={k}>{m.cities[k]}</option>)}
            </Select>
          )}
        </Field>
        <Field id="category" label={j.fCategory} error={t(m, fe.category)}>
          {(d, invalid) => (
            <Select key={v("category", job?.category)} id="category" name="category" required defaultValue={v("category", job?.category)} aria-describedby={d} aria-invalid={invalid}>
              <option value="" disabled>{j.fCategory}</option>
              {CATEGORY_KEYS.map((k) => <option key={k} value={k}>{m.categories[k]}</option>)}
            </Select>
          )}
        </Field>
        <Field id="jobType" label={j.fType} error={t(m, fe.jobType)}>
          {(d, invalid) => (
            <Select key={v("jobType", job?.job_type ?? "Full-time")} id="jobType" name="jobType" required defaultValue={v("jobType", job?.job_type ?? "Full-time")} aria-describedby={d} aria-invalid={invalid}>
              {JOB_TYPES.map((k) => <option key={k} value={k}>{translate(m, `jobs.type_${k.replace("-", "_")}`)}</option>)}
            </Select>
          )}
        </Field>
      </div>
      <Field id="description" label={j.fDescription} hint={j.fDescriptionHint} error={t(m, fe.description, { min: 50, max: 5000 })}>
        {(d, invalid) => <Textarea id="description" name="description" rows={8} required minLength={50} maxLength={5000} defaultValue={v("description", job?.job_description)} aria-describedby={d} aria-invalid={invalid} />}
      </Field>
      <fieldset className="space-y-5">
        <legend className="text-sm text-ink-subtle">{j.fContactHint}</legend>
        {fe.contact && <p className="text-sm font-medium text-danger-700" role="alert">{t(m, fe.contact)}</p>}
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="applyUrl" label={j.fApplyUrl} optionalLabel={m.common.optional} error={t(m, fe.applyUrl)}>
            {(d, invalid) => <Input id="applyUrl" name="applyUrl" type="url" inputMode="url" dir="ltr" maxLength={500} placeholder="https://" defaultValue={v("applyUrl", job?.apply_url)} aria-describedby={d} aria-invalid={invalid} />}
          </Field>
          <Field id="phone" label={j.fPhone} optionalLabel={m.common.optional} error={t(m, fe.phone)}>
            {(d, invalid) => <Input id="phone" name="phone" type="tel" inputMode="tel" dir="ltr" maxLength={20} defaultValue={v("phone", job?.contact_phone)} aria-describedby={d} aria-invalid={invalid} />}
          </Field>
        </div>
      </fieldset>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="salaryMin" label={j.fSalaryMin} optionalLabel={m.common.optional} error={t(m, fe.salaryMin)}>
          {(d, invalid) => <Input id="salaryMin" name="salaryMin" inputMode="numeric" dir="ltr" defaultValue={v("salaryMin", job?.salary_min_iqd)} aria-describedby={d} aria-invalid={invalid} />}
        </Field>
        <Field id="salaryMax" label={j.fSalaryMax} optionalLabel={m.common.optional} error={t(m, fe.salaryMax)}>
          {(d, invalid) => <Input id="salaryMax" name="salaryMax" inputMode="numeric" dir="ltr" defaultValue={v("salaryMax", job?.salary_max_iqd)} aria-describedby={d} aria-invalid={invalid} />}
        </Field>
      </div>
      {sourced ? (
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="sourceName" label={j.fSourceName} hint={j.fSourceHint} error={t(m, fe.sourceName, { max: 120 })}>
            {(d, invalid) => <Input id="sourceName" name="sourceName" required minLength={2} maxLength={120} defaultValue={v("sourceName")} aria-describedby={d} aria-invalid={invalid} />}
          </Field>
          <Field id="sourceUrl" label={j.fSourceUrl} error={t(m, fe.sourceUrl)}>
            {(d, invalid) => <Input id="sourceUrl" name="sourceUrl" type="url" inputMode="url" dir="ltr" required maxLength={500} placeholder="https://" defaultValue={v("sourceUrl")} aria-describedby={d} aria-invalid={invalid} />}
          </Field>
        </div>
      ) : (
      <div>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" name="acceptRules" defaultChecked={Boolean(job) || state.values?.acceptRules === "on"} aria-invalid={Boolean(fe.acceptRules)}
            aria-describedby={fe.acceptRules ? "acceptRules-error" : undefined} className="mt-1 size-5 shrink-0 accent-brand-600" />
          <span>{j.acceptRules}</span>
        </label>
        {fe.acceptRules && <p id="acceptRules-error" className="mt-1.5 text-sm font-medium text-danger-700">{t(m, fe.acceptRules)}</p>}
      </div>
      )}
      {!sourced && <p className="text-sm text-ink-subtle">{j.reviewNote}</p>}
      <div className="border-t border-ink pt-6"><SubmitButton pendingLabel={m.common.saving}>{sourced ? j.postSourced : j.submit}</SubmitButton></div>
    </form>
  );
}

/** One row of the staff queue: approve, or reject with a reason the Employer will read. */
export function JobReviewForm({ locale, jobRef, m }: { locale: string; jobRef: string; m: JobMessages }) {
  const [state, action] = useActionState(reviewJobAction, idleState);
  const j = m.jobs;
  const inputId = `reason-${jobRef}`;
  const error = state.fieldErrors?.note;
  return (
    <form action={action} className="mt-4 space-y-2">
      <Hidden name="locale" value={locale} />
      <Hidden name="ref" value={jobRef} />
      {state.status === "error" && state.message && <Alert tone="danger">{t(m, state.message)}</Alert>}
      <label htmlFor={inputId} className="text-sm font-semibold">{j.reasonField}</label>
      <input id={inputId} name="note" maxLength={1000} defaultValue={state.values?.note ?? ""} aria-invalid={Boolean(error)} aria-describedby={error ? `${inputId}-error` : undefined}
        className="block h-10 w-full rounded-md border border-field bg-surface px-3 text-sm" />
      {error && <p id={`${inputId}-error`} className="text-sm font-medium text-danger-700">{t(m, error)}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="submit" name="action" value="approve" className="inline-flex h-10 items-center rounded-md bg-brand-600 px-3 text-sm font-semibold text-accent-ink hover:bg-brand-700">{j.approve}</button>
        <button type="submit" name="action" value="reject" className="inline-flex h-10 items-center rounded-md bg-danger-700 px-3 text-sm font-semibold text-on-danger hover:bg-danger-800">{j.reject}</button>
      </div>
    </form>
  );
}
