"use client";

import { useActionState } from "react";
import { translate } from "@/i18n/translate";
import { idleState } from "@/lib/action-state";
import { setModeratorAction } from "@/lib/actions/trust";
import { Alert } from "@/components/ui/Alert";
import type { Dictionary } from "@/i18n/dictionaries/en";

export type RoleMessages = Pick<Dictionary, "admin" | "errors" | "validation" | "common">;

/** Make moderator / Remove moderator for one person. Shown to admins only, and never on their own row. */
export function RoleControl({ locale, userId, isModerator, m }: { locale: string; userId: string; isModerator: boolean; m: RoleMessages }) {
  const [state, action] = useActionState(setModeratorAction, idleState);
  const error = state.status === "error" && state.message ? translate(m, state.message) : undefined;
  return (
    <form action={action} className="flex flex-col items-end gap-2">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="userId" value={userId} />
      <input type="hidden" name="op" value={isModerator ? "revoke" : "grant"} />
      <button type="submit" className="min-h-11 rounded-md border border-ink px-4 text-sm font-semibold hover:bg-sunken">
        {isModerator ? m.admin.removeModerator : m.admin.makeModerator}
      </button>
      {error && <Alert tone="danger">{error}</Alert>}
    </form>
  );
}
