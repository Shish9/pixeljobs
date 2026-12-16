"use client";

import { useActionState, useState } from "react";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { translate } from "@/i18n/translate";
import { idleState } from "@/lib/action-state";
import { toggleSavedJobAction } from "@/lib/actions/jobs";
import { Alert } from "@/components/ui/Alert";
import type { JobMessages } from "./messages";

const base = "inline-flex min-h-11 items-center gap-2 rounded-md border border-ink px-4 text-sm font-semibold hover:bg-sunken";

/**
 * Save / unsave a Job. A Member without Job seeker mode who taps Save is told why it can't save yet and offered one tap
 * that turns the mode on and saves. Errors from the server are shown, never swallowed.
 */
export function SaveJobButton({ locale, jobRef, saved, jobSeeker, m }: { locale: string; jobRef: string; saved: boolean; jobSeeker: boolean; m: JobMessages }) {
  const [state, action] = useActionState(toggleSavedJobAction, idleState);
  const [asking, setAsking] = useState(false);
  const j = m.jobs;
  const error = state.status === "error" && state.message ? translate(m, state.message) : undefined;
  const hidden = (op: string) => (
    <>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="ref" value={jobRef} />
      <input type="hidden" name="op" value={op} />
    </>
  );

  return (
    <div className="space-y-3">
      {saved ? (
        <form action={action}>
          {hidden("unsave")}
          <button type="submit" aria-pressed="true" className={`${base} bg-sunken`}><BookmarkCheck className="size-4" aria-hidden="true" />{j.saved}</button>
        </form>
      ) : jobSeeker ? (
        <form action={action}>
          {hidden("save")}
          <button type="submit" aria-pressed="false" className={base}><Bookmark className="size-4" aria-hidden="true" />{j.save}</button>
        </form>
      ) : (
        <button type="button" aria-pressed="false" aria-expanded={asking} onClick={() => setAsking(true)} className={base}>
          <Bookmark className="size-4" aria-hidden="true" />{j.save}
        </button>
      )}
      {!saved && !jobSeeker && asking && (
        <form action={action} className="space-y-3 border-s-[3px] border-ink ps-4" aria-live="polite">
          {hidden("enable_and_save")}
          <p className="font-semibold">{j.needJobSeeker}</p>
          <p className="text-sm text-ink-muted">{j.needJobSeekerHint}</p>
          <button type="submit" className="inline-flex min-h-11 items-center rounded-md bg-brand-600 px-4 text-sm font-semibold text-accent-ink hover:bg-brand-700">{j.enableAndSave}</button>
        </form>
      )}
      {error && <Alert tone="danger">{error}</Alert>}
    </div>
  );
}
