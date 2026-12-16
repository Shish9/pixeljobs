import { describe, expect, it } from "vitest";
import { THEME_COLOR, THEME_KEY, applyTheme, resolveTheme, themeInitScript } from "@/lib/theme";

/** Just enough of a browser for the theme code: the <html> element, <meta name=theme-color>, storage and matchMedia. */
function fakeBrowser(opts: { stored?: string | null; systemDark?: boolean; storageThrows?: boolean }) {
  const store = new Map<string, string>();
  if (opts.stored != null) store.set(THEME_KEY, opts.stored);
  const meta = { content: "" };
  const html = { dataset: {} as Record<string, string>, style: {} as Record<string, string> };
  const win = {
    localStorage: {
      getItem(k: string) {
        if (opts.storageThrows) throw new Error("blocked");
        return store.get(k) ?? null;
      },
      setItem(k: string, v: string) {
        if (opts.storageThrows) throw new Error("blocked");
        store.set(k, v);
      },
    },
    matchMedia: (q: string) => ({ matches: q.includes("dark") ? !!opts.systemDark : false }),
  };
  const doc = { documentElement: html, querySelector: (s: string) => (s.includes("theme-color") ? meta : null) };
  return { win, doc, html, meta, store };
}

describe("resolveTheme", () => {
  it("follows the device when nothing is saved", () => {
    expect(resolveTheme(null, false)).toBe("light");
    expect(resolveTheme(undefined, true)).toBe("dark");
  });
  it("a saved choice beats the device, both ways", () => {
    expect(resolveTheme("dark", false)).toBe("dark");
    expect(resolveTheme("light", true)).toBe("light");
  });
  it("ignores anything that is not light or dark", () => {
    expect(resolveTheme("sepia", true)).toBe("dark");
    expect(resolveTheme("", false)).toBe("light");
  });
});

describe("themeInitScript (runs in <head> before first paint)", () => {
  const run = (b: ReturnType<typeof fakeBrowser>) => new Function("window", "document", themeInitScript)(b.win, b.doc);

  it("sets the theme from the device when nothing is saved", () => {
    const b = fakeBrowser({ systemDark: true });
    run(b);
    expect(b.html.dataset.theme).toBe("dark");
    expect(b.html.style.colorScheme).toBe("dark");
    expect(b.meta.content).toBe(THEME_COLOR.dark);
  });
  it("uses the saved choice over the device", () => {
    const b = fakeBrowser({ stored: "light", systemDark: true });
    run(b);
    expect(b.html.dataset.theme).toBe("light");
    expect(b.meta.content).toBe(THEME_COLOR.light);
  });
  it("still works when storage is blocked (private mode)", () => {
    const b = fakeBrowser({ systemDark: true, storageThrows: true });
    expect(() => run(b)).not.toThrow();
    expect(b.html.dataset.theme).toBe("dark");
  });
});

describe("applyTheme (the toggle)", () => {
  it("sets the theme and remembers it", () => {
    const b = fakeBrowser({});
    applyTheme("dark", b.win as unknown as Window, b.doc as unknown as Document);
    expect(b.html.dataset.theme).toBe("dark");
    expect(b.store.get(THEME_KEY)).toBe("dark");
    expect(b.meta.content).toBe(THEME_COLOR.dark);
  });
  it("still switches the page when storage is blocked", () => {
    const b = fakeBrowser({ storageThrows: true });
    expect(() => applyTheme("light", b.win as unknown as Window, b.doc as unknown as Document)).not.toThrow();
    expect(b.html.dataset.theme).toBe("light");
  });
});
