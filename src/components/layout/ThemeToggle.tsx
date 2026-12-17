"use client";

import { Moon, Sun } from "lucide-react";
import { applyTheme } from "@/lib/theme";

/**
 * Light / Dark. The label that shows is chosen by CSS from the page's data-theme (set before first paint), so the
 * server HTML is the same for everyone, there is no hydration mismatch and no flash. Without JavaScript nothing
 * sets data-theme, the page follows the device, and the button stays hidden because it could not do anything.
 */
export function ThemeToggle({ lightLabel, darkLabel }: { lightLabel: string; darkLabel: string }) {
  return (
    <button
      type="button"
      onClick={() => applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark")}
      className="no-theme:hidden inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-md px-2 text-[0.95rem] hover:bg-sunken"
    >
      {/* In light mode the button offers dark mode, and the other way round. */}
      <span className="theme-dark:hidden inline-flex items-center gap-2">
        <Moon aria-hidden="true" className="size-5" />
        <span className="sr-only md:not-sr-only">{darkLabel}</span>
      </span>
      <span className="hidden items-center gap-2 theme-dark:inline-flex">
        <Sun aria-hidden="true" className="size-5" />
        <span className="sr-only md:not-sr-only">{lightLabel}</span>
      </span>
    </button>
  );
}
