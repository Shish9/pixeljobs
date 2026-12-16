import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { THEME_COLOR } from "@/lib/theme";

/**
 * The colour tokens live in src/app/globals.css. These tests read that file, so a token change that breaks contrast
 * (or lets the light, dark and no-JavaScript sets drift apart) fails here, not in production.
 */
const css = readFileSync("src/app/globals.css", "utf8");

function block(startsWith: string, from = 0): string {
  const i = css.indexOf(startsWith, from);
  if (i < 0) throw new Error(`no block starting with ${startsWith}`);
  const open = css.indexOf("{", i);
  let depth = 0;
  for (let j = open; j < css.length; j++) {
    if (css[j] === "{") depth++;
    if (css[j] === "}" && --depth === 0) return css.slice(open + 1, j);
  }
  throw new Error("unbalanced braces");
}

const decls = (body: string) => Object.fromEntries([...body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1]!, m[2]!.trim()]));

const light = decls(block(":root {"));
const dark = decls(block(':root[data-theme="dark"]'));
const noJs = decls(block(":root:not([data-theme])"));
const theme = decls(block("@theme inline {"));
/** Shades derived from the accent: plain hex by default, color-mix where the browser supports it. */
const derivedFrom = css.indexOf("/* derived-tokens");
const derivedDefault = decls(block("html {", derivedFrom));
const derivedMixed = decls(block("@supports (color: color-mix"));

type RGB = [number, number, number];
const hex = (h: string): RGB => {
  const s = h.replace("#", "");
  const f = s.length === 3 ? s.replace(/./g, "$&$&") : s;
  return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16)) as RGB;
};

/** Evaluate a token: a hex, var(--x), or color-mix(in srgb, A p%, B), against the theme's variable set. */
function colour(expr: string, vars: Record<string, string>): RGB {
  const e = expr.trim();
  if (e.startsWith("#")) return hex(e);
  const v = e.match(/^var\((--[\w-]+)\)$/);
  if (v) {
    const next = vars[v[1]!] ?? theme[v[1]!];
    if (!next) throw new Error(`unknown token ${v[1]}`);
    return colour(next, vars);
  }
  const m = e.match(/^color-mix\(in srgb,\s*(.+)\)$/);
  if (m) {
    const parts: string[] = [];
    let depth = 0;
    let cur = "";
    for (const ch of m[1]!) {
      if (ch === "(") depth++;
      if (ch === ")") depth--;
      if (ch === "," && depth === 0) {
        parts.push(cur);
        cur = "";
      } else cur += ch;
    }
    parts.push(cur);
    const side = (s: string) => {
      const pm = s.trim().match(/^(.*?)(?:\s+(\d+(?:\.\d+)?)%)?$/)!;
      return { c: colour(pm[1]!, vars), p: pm[2] === undefined ? undefined : Number(pm[2]) / 100 };
    };
    const a = side(parts[0]!);
    const b = side(parts[1]!);
    const pa = a.p ?? (b.p === undefined ? 0.5 : 1 - b.p);
    return a.c.map((x, i) => x * pa + b.c[i]! * (1 - pa)) as RGB;
  }
  throw new Error(`cannot evaluate ${expr}`);
}

const lum = ([r, g, b]: RGB) => {
  const f = (c: number) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const ratio = (a: RGB, b: RGB) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
};

/** [foreground token, background token] — text pairs need 4.5:1. Names are Tailwind colour names (--color-*). */
const TEXT: [string, string][] = [
  ["ink", "paper"], ["ink", "surface"], ["ink", "sunken"],
  ["ink-muted", "paper"], ["ink-muted", "sunken"],
  ["ink-subtle", "paper"], ["ink-subtle", "surface"], ["ink-subtle", "sunken"],
  ["paper", "ink"], // text on a solid ink button
  ["accent-ink", "brand-600"], // text on the accent button
  ["accent-ink", "brand-700"], // ...on its hover colour
  ["brand-600", "paper"], ["brand-600", "surface"], ["brand-600", "sunken"], ["brand-600", "brand-50"], // accent as text
  ["brand-700", "paper"], ["brand-700", "brand-50"], ["brand-700", "brand-100"],
  ["ink", "accent-100"], ["ink", "accent-200"], ["accent-800", "accent-100"], // highlight chips (prices)
  ["paper", "ink-hover"], // text on the hover colour of a solid ink button
  ["success-700", "paper"], ["success-700", "success-50"],
  ["warning-700", "paper"], ["warning-700", "warning-50"],
  ["danger-700", "paper"], ["danger-700", "danger-50"],
  ["info-700", "paper"], ["info-700", "info-50"],
  ["on-danger", "danger-700"], ["on-danger", "danger-800"], // text on the danger button and its hover
];

/** Borders of form controls need 3:1 against the surface they sit on (WCAG 1.4.11). */
const CONTROL: [string, string][] = [["field", "paper"], ["field", "surface"]];

describe.each([
  ["light", light],
  ["dark", dark],
] as const)("colour tokens, %s", (_name, themeVars) => {
  describe.each([
    ["with color-mix", derivedMixed],
    ["without color-mix (hex fallback)", derivedDefault],
  ] as const)("%s", (_path, derived) => {
    const vars = { ...themeVars, ...derived };
    const get = (token: string) => {
      const raw = theme[`--color-${token}`];
      if (!raw) throw new Error(`no --color-${token} in @theme`);
      return colour(raw, vars);
    };

    it.each(TEXT)("text %s on %s is at least 4.5:1", (fg, bg) => {
      expect(ratio(get(fg), get(bg))).toBeGreaterThanOrEqual(4.5);
    });

    it.each(CONTROL)("control border %s on %s is at least 3:1", (fg, bg) => {
      expect(ratio(get(fg), get(bg))).toBeGreaterThanOrEqual(3);
    });
  });

  it("every precomputed hex fallback matches what color-mix produces (so a changed accent cannot leave stale fallbacks)", () => {
    const mixedVars = { ...themeVars, ...derivedMixed };
    for (const key of Object.keys(derivedMixed)) {
      const fallback = colour(themeVars[key.replace("--pj-", "--pj-fb-")]!, themeVars);
      const mixed = colour(derivedMixed[key]!, mixedVars);
      fallback.forEach((c, i) => expect(Math.abs(c - mixed[i]!), `${key} channel ${i}`).toBeLessThanOrEqual(1));
    }
  });
});

describe("token sets stay in step", () => {
  it("the dark set and the no-JavaScript dark set are identical", () => {
    expect(noJs).toEqual(dark);
  });
  it("light and dark define the same tokens", () => {
    expect(Object.keys(dark).sort()).toEqual(Object.keys(light).sort());
  });
  it("the browser theme colour matches the page background", () => {
    expect(light["--pj-paper"]).toBe(THEME_COLOR.light);
    expect(dark["--pj-paper"]).toBe(THEME_COLOR.dark);
  });
  it("the accent is one token: every brand shade is mixed from it, and 600 is the accent itself", () => {
    const shades = Object.entries(derivedMixed).filter(([k]) => k.startsWith("--pj-brand-"));
    expect(shades.length).toBeGreaterThanOrEqual(9);
    for (const [k, v] of shades) expect(v, k).toMatch(/--pj-accent\)/);
    expect(theme["--color-brand-600"]).toBe("var(--pj-accent)");
  });
  it("every derived token has a fallback in every theme set", () => {
    for (const key of Object.keys(derivedMixed)) {
      const fb = key.replace("--pj-", "--pj-fb-");
      for (const set of [light, dark, noJs]) expect(set[fb], fb).toMatch(/^#[0-9a-f]{6}$/);
      expect(derivedDefault[key], key).toBe(`var(${fb})`);
    }
  });
});
