/**
 * Light / Dark. A presentation setting, not an account setting.
 *
 * - Nothing saved: follow the device (`prefers-color-scheme`).
 * - A visitor's choice is kept in this browser's localStorage and wins over the device.
 * - `themeInitScript` runs in <head> before first paint, so the page never flashes the wrong theme.
 * - Without JavaScript the CSS follows the device on its own (see globals.css).
 */
export type Theme = "light" | "dark";

export const THEME_KEY = "pj-theme";

/** The page background of each theme; used for the browser's address-bar colour. Kept equal to --pj-paper (tested). */
export const THEME_COLOR: Record<Theme, string> = { light: "#ffffff", dark: "#0d0d0c" };

/**
 * Pure, and self-contained on purpose: its source is embedded in `themeInitScript`, so the rule exists once.
 * A saved "light" or "dark" wins; anything else (nothing, junk) follows the device.
 */
export function resolveTheme(stored: string | null | undefined, systemDark: boolean): Theme {
  if (stored === "light" || stored === "dark") return stored;
  return systemDark ? "dark" : "light";
}

/** The inline script for <head>. Runs against `window` and `document`, so it can be tested with fakes. */
export const themeInitScript = `
var resolve = ${resolveTheme.toString()};
var colors = ${JSON.stringify(THEME_COLOR)};
var stored = null;
try { stored = window.localStorage.getItem(${JSON.stringify(THEME_KEY)}); } catch (e) {}
var dark = false;
try { dark = window.matchMedia("(prefers-color-scheme: dark)").matches; } catch (e) {}
var theme = resolve(stored, dark);
var root = document.documentElement;
root.dataset.theme = theme;
root.style.colorScheme = theme;
var meta = document.querySelector('meta[name="theme-color"]');
if (meta) meta.content = colors[theme];
`;

/** The toggle: switch the page now and remember the choice (if storage is blocked, the page still switches). */
export function applyTheme(theme: Theme, win: Window = window, doc: Document = document): void {
  const root = doc.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  const meta = doc.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) meta.content = THEME_COLOR[theme];
  try {
    win.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Private mode or blocked storage: the choice lasts until the page is closed.
  }
}
