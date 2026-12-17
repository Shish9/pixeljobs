import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement, type ReactNode } from "react";
import en from "../../src/i18n/dictionaries/en";
import ar from "../../src/i18n/dictionaries/ar";
import ckb from "../../src/i18n/dictionaries/ckb";
import { buildDictionary } from "../../src/i18n/owner-review";
import { ServiceList } from "../../src/components/market/ServiceList";
import { ServiceDetail } from "../../src/components/market/ServiceDetail";
import { PageHead } from "../../src/components/market/atoms";
import { FilterBar } from "../../src/components/market/FilterBar";
import { serviceListRow, type ServiceListRow } from "../../src/lib/service-list";

/**
 * Layout stress for the Services list and the Service page, using the real components with fixture rows.
 * Nothing is published and no database is touched: the rows are built here, rendered to HTML, and styled with the site's real CSS.
 */
test.beforeEach(({ page }, info) => {
  void page;
  test.skip(info.project.name !== "desktop", "sizes are set explicitly below");
});

const DICTS = { en, ar: buildDictionary(en, ar), ckb: buildDictionary(en, ckb) } as const;
const DIR = { en: "ltr", ar: "rtl", ckb: "rtl" } as const;
type L = keyof typeof DICTS;

const LONG = "Professional Brand Identity, Logo and Packaging Design for Growing Local Businesses ".slice(0, 90);
const ARABIC_NAME = "ديلان أحمد للتصميم والإعلان";
const fmt = {
  number: (n: number, o?: Intl.NumberFormatOptions) => n.toLocaleString("en", o),
  date: (d: string) => d.slice(0, 10),
  money: (n: number, c: "IQD" | "USD") => `${n.toLocaleString("en")} ${c}`,
};

type Card = Parameters<typeof serviceListRow>[3];
const card = (i: number, over: Partial<Card> = {}): Card => ({
  id: `00000000-0000-4000-8000-${String(i).padStart(12, "0")}`, title: `Logo design ${i}`, category: "design", city: "erbil",
  owner: { display_name: "Dilan Ahmed" }, fromPrice: 50000, currency: "IQD", fastestDays: 3, rating: { avg: 4.5, count: 6 }, ...over,
});
const rows = (lang: L, cards: Card[]): ServiceListRow[] => cards.map((c) => serviceListRow(DICTS[lang], fmt, lang, c));
const many = <T,>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i + 1));

type ListCase = { name: string; cards: Card[]; failed?: boolean; filtered?: boolean };
const LIST_CASES: ListCase[] = [
  { name: "90-character title, Arabic-only name, no price, no rating", cards: [
    card(1, { title: LONG, owner: { display_name: ARABIC_NAME }, fromPrice: null, fastestDays: null, rating: null }), card(2, { owner: { display_name: ARABIC_NAME } }), card(3)] },
  { name: "40 Services", cards: many(40, card) },
  { name: "1 Service", cards: [card(1)] },
  { name: "one unbroken 90-character word", cards: [card(1, { title: "W".repeat(90), owner: { display_name: "Q".repeat(60) } })] },
  { name: "empty marketplace", cards: [] },
  { name: "empty filters", cards: [], filtered: true },
  { name: "failed read", cards: [], failed: true },
];

let css = "";
test.beforeAll(async ({ request }) => {
  const html = await (await request.get("/en")).text();
  const href = html.match(/href="(\/_next\/static\/[^"]+\.css)"/)?.[1];
  expect(href, "the site's stylesheet").toBeTruthy();
  css = await (await request.get(href as string)).text();
});

async function setPage(page: Page, lang: L, theme: "light" | "dark", inner: ReactNode) {
  const body = renderToStaticMarkup(
    createElement("main", { id: "main" }, createElement("div", { className: "mx-auto w-full max-w-5xl px-4 sm:px-6 py-10" }, inner)),
  );
  await page.setContent(
    `<!doctype html><html lang="${lang}" dir="${DIR[lang]}" data-theme="${theme}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>fixture</title><style>${css}</style></head><body class="min-h-screen">${body}</body></html>`,
  );
}
const listPage = (page: Page, lang: L, theme: "light" | "dark", c: ListCase) =>
  setPage(page, lang, theme, createElement("div", { className: "max-w-4xl mx-auto" },
    createElement(PageHead, { title: DICTS[lang].market.servicesTitle, intro: DICTS[lang].market.servicesIntro }),
    createElement("div", { className: "mt-8" }, createElement(FilterBar, { dict: DICTS[lang], action: `/${lang}/services`, values: {}, withPrice: true, withLanguage: true })),
    createElement("div", { className: "mt-6" }, createElement(ServiceList, { locale: lang, dict: DICTS[lang], rows: rows(lang, c.cards), failed: Boolean(c.failed), filtered: Boolean(c.filtered) }))));

const base = {
  id: "00000000-0000-4000-8000-000000000001", title: "Logo design", category: "design", city: "erbil", languages: ["ckb", "ar", "en"],
  status: "published", description: "I design a simple logo and a colour palette.\nYou get the source files.", requirements: "Your business name and two examples you like.",
  cover_path: null, faqs: [{ q: "Can I ask for changes?", a: "Yes, as many as the package lists." }],
};
const pkgs = [
  { tier: "basic", title: "One logo", price_minor: 50000, currency: "IQD", delivery_days: 3, revisions: 1, deliverables: ["PNG file", "SVG file"] },
  { tier: "standard", title: "Logo and palette", price_minor: 90000, currency: "IQD", delivery_days: 5, revisions: 3, deliverables: ["PNG file", "SVG file", "Colour palette"] },
  { tier: "premium", title: "Full identity", price_minor: 150000, currency: "IQD", delivery_days: 8, revisions: 5, deliverables: ["Everything above", "Business card"] },
];
const owner = { id: "o", display_name: "Dilan Ahmed", username: "dilan", avatar_path: null, city: "erbil", headline: "Designer", languages: ["ckb"] };

type DetailCase = { name: string; over?: Record<string, unknown>; packages?: typeof pkgs; owner?: typeof owner | null; rating?: { count: number; avg: number } | null; faqs?: boolean };
const DETAIL_CASES: DetailCase[] = [
  { name: "typical Service", rating: { count: 12, avg: 4.5 } },
  { name: "90-character title, Arabic-only name, long text, no Reviews", over: { title: LONG, description: "Long line of text. ".repeat(80) }, owner: { ...owner, display_name: ARABIC_NAME } },
  { name: "no packages, no FAQs, no requirements", over: { requirements: null, faqs: [] }, packages: [] },
  { name: "one unbroken 90-character word", over: { title: "W".repeat(90), description: "D".repeat(300) }, packages: [{ ...pkgs[0]!, title: "P".repeat(60), deliverables: ["D".repeat(80)] }] },
];
const detailPage = (page: Page, lang: L, theme: "light" | "dark", c: DetailCase, panel?: ReactNode) =>
  setPage(page, lang, theme, createElement(ServiceDetail, {
    locale: lang, dict: DICTS[lang], fmt, service: { ...base, ...(c.over ?? {}) } as never, packages: (c.packages ?? pkgs) as never,
    owner: (c.owner === undefined ? owner : c.owner) as never, rating: c.rating, ownerRating: c.rating, since: "2026-01-05T00:00:00Z",
    saveSlot: createElement("button", { type: "button", className: "min-h-11 font-semibold underline" }, DICTS[lang].market.save),
    panel: panel ?? createElement("form", { className: "space-y-3" },
      // Stands in for the guided request form (a client component with server actions); the signed-in journeys run the real one.
      createElement("label", { htmlFor: "pkg", className: "block text-sm font-semibold" }, DICTS[lang].market.packagesTitle),
      createElement("select", { id: "pkg", className: "h-11 w-full rounded-md border border-field bg-surface px-3" }, createElement("option", null, "Basic")),
      createElement("button", { type: "submit", className: "h-11 w-full rounded-md bg-ink px-5 font-semibold text-paper" }, DICTS[lang].market.signInToRequest)),
    reviews: createElement("p", { className: "py-4 text-ink-subtle" }, "No Reviews yet."),
    report: createElement("button", { type: "button", className: "min-h-11 font-semibold underline" }, "Report this Service"),
  }));
const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
const violations = async (page: Page) => (await new AxeBuilder({ page }).analyze()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`);

for (const lang of Object.keys(DICTS) as L[]) {
  for (const theme of ["light", "dark"] as const) {
    for (const width of [390, 1280]) {
      for (const c of LIST_CASES) {
        test(`list · ${c.name} · ${lang} ${theme} ${width}: no overflow, axe clean`, async ({ page }) => {
          await page.setViewportSize({ width, height: 900 });
          await listPage(page, lang, theme, c);
          expect(await overflow(page)).toBe(false);
          expect(await violations(page)).toEqual([]);
        });
      }
      for (const c of DETAIL_CASES) {
        test(`page · ${c.name} · ${lang} ${theme} ${width}: no overflow, axe clean`, async ({ page }) => {
          await page.setViewportSize({ width, height: 900 });
          await detailPage(page, lang, theme, c);
          expect(await overflow(page)).toBe(false);
          expect(await violations(page)).toEqual([]);
        });
      }
    }
  }
}

test("list rows show who, city, from-price, category, delivery and rating, and no picture", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await listPage(page, "en", "light", LIST_CASES[0]!);
  const rowsLoc = page.locator("[data-services-list] li");
  await expect(rowsLoc.first()).toContainText("Price not listed");
  await expect(rowsLoc.nth(2)).toContainText("Dilan Ahmed");
  await expect(rowsLoc.nth(2)).toContainText("Erbil");
  await expect(rowsLoc.nth(2)).toContainText("from 50,000 IQD");
  await expect(rowsLoc.nth(2)).toContainText("3-day delivery");
  await expect(rowsLoc.nth(2)).toContainText("4.5 (6)");
  await expect(page.locator("[data-services-list] img")).toHaveCount(0);
});

test("the list itself prints no count (the page decides, at ten or more)", async ({ page }) => {
  // The count line belongs to the page, not the component; the rule itself is unit-tested. Here: no number is printed in the list.
  await page.setViewportSize({ width: 390, height: 900 });
  await listPage(page, "en", "light", LIST_CASES[2]!);
  await expect(page.getByText(/^Results:/)).toHaveCount(0);
});

test("empty and failed lists say different things", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await listPage(page, "en", "light", LIST_CASES.find((c) => c.name === "empty marketplace")!);
  await expect(page.getByText(en.market.noServicesYet)).toBeVisible();
  await expect(page.getByRole("link", { name: "Clear filters" })).toHaveCount(1); // only the filter bar's own link
  await listPage(page, "en", "light", LIST_CASES.find((c) => c.name === "empty filters")!);
  await expect(page.getByText(en.market.noServices)).toBeVisible();
  await expect(page.getByRole("link", { name: "Clear filters" })).toHaveCount(2);
  await listPage(page, "en", "light", LIST_CASES.find((c) => c.name === "failed read")!);
  await expect(page.getByText("This list could not be loaded.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Try again" })).toBeVisible();
  await expect(page.getByText(en.market.noServicesYet)).toHaveCount(0);
});

test("trust details, packages, payment note and the request form are all on the page", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await detailPage(page, "en", "light", DETAIL_CASES[0]!);
  await expect(page.getByRole("heading", { name: en.market.trustTitle })).toBeVisible();
  await expect(page.getByText(en.market.paymentNote, { exact: false })).toBeVisible();
  await expect(page.getByText(en.market.paymentGuaranteeNote, { exact: false })).toBeVisible();
  await expect(page.getByRole("heading", { name: en.market.packagesTitle })).toBeVisible();
  await expect(page.getByText("Logo and palette")).toBeVisible();
  await expect(page.locator("[data-service-panel] form")).toBeVisible();
  await expect(page.getByRole("button", { name: "Report this Service" })).toBeVisible();
  await expect(page.getByRole("button", { name: en.market.save })).toBeVisible();
  await expect(page.locator("img")).toHaveCount(0);
});

test("on a phone the request panel follows the packages and precedes the FAQs and Reviews; on a desktop it sits beside the text", async ({ page }) => {
  const c = DETAIL_CASES[0]!;
  await page.setViewportSize({ width: 390, height: 900 });
  await detailPage(page, "en", "light", c);
  const y = async (sel: string) => (await page.locator(sel).first().boundingBox())!.y;
  const pk = await y("#pkgs"), panel = await y("[data-service-panel]"), faq = await y("#faqs"), rv = await y("#reviews");
  expect(pk).toBeLessThan(panel);
  expect(panel).toBeLessThan(faq);
  expect(faq).toBeLessThan(rv);
  await page.setViewportSize({ width: 1280, height: 900 });
  const p = (await page.locator("[data-service-panel]").boundingBox())!, h = (await page.locator("#pkgs").boundingBox())!;
  expect(p.x).toBeGreaterThan(h.x + h.width - 1);
  // In right-to-left the side panel is on the left.
  await detailPage(page, "ar", "light", c);
  const p2 = (await page.locator("[data-service-panel]").boundingBox())!, h2 = (await page.locator("#pkgs").boundingBox())!;
  expect(p2.x).toBeLessThan(h2.x);
});

test("every action target on the Service page and the list is at least 44px tall", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await detailPage(page, "en", "light", DETAIL_CASES[0]!);
  for (const el of await page.locator("main a, main button, main select, main input:not([type=hidden]):not([type=radio]):not([type=checkbox])").all()) {
    const box = await el.boundingBox();
    expect(box && box.height >= 43.5, `${await el.textContent()} is ${box?.height}px`).toBe(true);
  }
  await listPage(page, "en", "light", LIST_CASES[1]!);
  for (const el of await page.locator("form a, form button, form select, form input, [data-services-list] a").all()) {
    const box = await el.boundingBox();
    expect(box && box.height >= 43.5, `${await el.textContent()} is ${box?.height}px`).toBe(true);
  }
});

test("every filter control shows a focus indicator (the page ring is not switched off)", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await listPage(page, "en", "light", LIST_CASES[1]!);
  for (const el of await page.locator("form input, form select, form button, form a").all()) {
    await el.focus();
    const s = await el.evaluate((e) => { const c = getComputedStyle(e); return { outline: c.outlineStyle, w: c.outlineWidth, ring: c.boxShadow !== "none", border: c.borderColor }; });
    expect(s.outline !== "none" || s.ring, `${await el.getAttribute("id") ?? await el.textContent()} has no focus indicator`).toBe(true);
  }
});
