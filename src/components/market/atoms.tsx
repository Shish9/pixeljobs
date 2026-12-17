import type { ReactNode } from "react";
import { avatarUrl } from "@/lib/profile";
import { cn } from "@/lib/cn";

// Plain presentational pieces with no server actions, so they can render anywhere (and in layout tests).
export type AtomFmt = { number: (n: number, o?: Intl.NumberFormatOptions) => string; date: (d: string) => string; money: (n: number, c: "IQD" | "USD") => string };

export function money(fmt: AtomFmt, amount: number, currency: string) {
  return fmt.money(amount, currency === "USD" ? "USD" : "IQD");
}

const TONES = {
  neutral: "bg-sunken text-ink-muted",
  green: "bg-brand-50 text-brand-700",
  amber: "bg-accent-100 text-accent-800",
  red: "bg-danger-50 text-danger-700",
} as const;

export function StatusBadge({ children, tone = "neutral" }: { children: ReactNode; tone?: keyof typeof TONES }) {
  return <span className={cn("inline-flex items-center rounded-sm px-2 py-0.5 text-xs font-bold", TONES[tone])}>{children}</span>;
}

export function statusTone(status: string): keyof typeof TONES {
  if (["published", "open", "accepted", "completed", "shortlisted", "in_progress", "assigned"].includes(status)) return "green";
  if (["pending", "submitted", "in_review", "draft", "pending_review"].includes(status)) return "amber";
  if (["suspended", "rejected", "declined", "cancelled"].includes(status)) return "red";
  return "neutral";
}

export function Person({ person, fallback, size = "md" }: { person: { display_name: string; avatar_path: string | null } | null; fallback: string; size?: "sm" | "md" | "lg" }) {
  const name = person?.display_name || fallback;
  const src = avatarUrl(person?.avatar_path);
  const box = size === "lg" ? "size-20 text-2xl" : size === "sm" ? "size-7 text-xs" : "size-10 text-sm";
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element -- user avatar from Supabase storage
    <img src={src} alt="" className={cn("shrink-0 rounded-full border border-line object-cover", box)} />
  ) : (
    <span aria-hidden="true" className={cn("grid shrink-0 place-items-center rounded-full bg-brand-50 font-bold text-brand-700", box)}>
      {(name.trim()[0] ?? "?").toUpperCase()}
    </span>
  );
}

export function PageHead({ title, intro, action }: { title: string; intro?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-h1 font-extrabold tracking-tight break-words rtl:tracking-normal max-sm:text-[2rem]">{title}</h1>
        {intro && <p className="mt-2 max-w-2xl text-lg text-ink-muted">{intro}</p>}
      </div>
      {action}
    </div>
  );
}
