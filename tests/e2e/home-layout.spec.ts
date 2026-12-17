import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import en from "../../src/i18n/dictionaries/en";
import ar from "../../src/i18n/dictionaries/ar";
import ckb from "../../src/i18n/dictionaries/ckb";
import { buildDictionary } from "../../src/i18n/owner-review";
import { HomeColumns, type ColumnData } from "../../src/components/home/HomeColumns";
import { NoteStrip } from "../../src/components/home/NoteStrip";
import type { JobRow, ServiceRow } from "../../src/lib/home-rows";

/**
 * Layout stress for the home columns, using the real components with fixture rows. Nothing is published
 * and no database is touched: the rows are built here, rendered to HTML, and styled with the site's real CSS.
 */
test.beforeEach(({ page }, info) => {
  void page;
  test.skip(info.project.name !== "desktop", "sizes are set explicitly below");
});

const DICTS = { en, ar: buildDictionary(en, ar), ckb: buildDictionary(en, ckb) } as const;
const DIR = { en: "ltr", ar: "rtl", ckb: "rtl" } as const;
type L = keyof typeof DICTS;

const LONG = "Senior Accounting and Financial Reporting Officer for a Regional Construction Group ".slice(0, 90);
const ARABIC_EMPLOYER = "شركة زاگروس للمقاولات والتجارة العامة المحدودة";
const job = (i: number, over: Partial<JobRow> = {}): JobRow => ({
  href: `/en/jobs/j${i}`, title: `Accountant ${i}`, who: "Zagros Trading", meta: ["Erbil", "Full-time"], pay: "500,000 – 900,000 IQD", hasPay: true, ...over,
});
const svc = (i: number, over: Partial<ServiceRow> = {}): ServiceRow => ({
  href: `/en/services/s${i}`, title: `Logo design ${i}`, who: "Rezan", meta: ["Duhok"], from: "from 50,000 IQD", ...over,
});
const many = <T,>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i + 1));
const fmt = { number: (n: number) => n.toLocaleString("en") };

const CASES: { name: string; jobs: ColumnData<JobRow>; services: ColumnData<ServiceRow> }[] = [
  {
    name: "90-character title, Pay not stated, Arabic-only employer",
    jobs: { rows: [job(1, { title: LONG, who: ARABIC_EMPLOYER, pay: "Pay not stated", hasPay: false }), job(2, { who: ARABIC_EMPLOYER }), job(3)], total: 3, failed: false },
    services: { rows: [svc(1, { title: LONG })], total: 1, failed: false },
  },
  { name: "40 Jobs against 1 Service", jobs: { rows: many(40, job), total: 340, failed: false }, services: { rows: many(1, svc), total: 1, failed: false } },
  { name: "empty columns", jobs: { rows: [], total: 0, failed: false }, services: { rows: [], total: 0, failed: false } },
  { name: "failed Jobs, working Freelance", jobs: { rows: [], total: 0, failed: true }, services: { rows: many(5, svc), total: 12, failed: false } },
  { name: "one unbroken 90-character word", jobs: { rows: [job(1, { title: "W".repeat(90), who: "Q".repeat(60) })], total: 1, failed: false }, services: { rows: [svc(1, { title: "V".repeat(90) })], total: 1, failed: false } },
];

let css = "";
test.beforeAll(async ({ request }) => {
  const html = await (await request.get("/en")).text();
  const href = html.match(/href="(\/_next\/static\/[^"]+\.css)"/)?.[1];
  expect(href, "the site's stylesheet").toBeTruthy();
  css = await (await request.get(href as string)).text();
});

async function mount(page: Page, lang: L, theme: "light" | "dark", c: (typeof CASES)[number]) {
  const dict = DICTS[lang];
  const body = renderToStaticMarkup(
    createElement("main", { id: "main" },
      createElement("h1", { className: "sr-only" }, "PixelJobs"),
      createElement("div", { className: "mx-auto w-full max-w-6xl px-4 sm:px-6 mt-8" },
        createElement(HomeColumns, { locale: lang, dict, fmt, jobs: c.jobs, services: c.services })),
      createElement("div", { className: "mt-16" }, createElement(NoteStrip, { dict, num: (n: number) => String(n) }))),
  );
  await page.setContent(
    `<!doctype html><html lang="${lang}" dir="${DIR[lang]}" data-theme="${theme}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>fixture</title><style>${css}</style></head><body class="min-h-screen">${body}</body></html>`,
  );
}
const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);

for (const lang of Object.keys(DICTS) as L[]) {
  for (const theme of ["light", "dark"] as const) {
    for (const width of [390, 1280]) {
      for (const c of CASES) {
        test(`${c.name} · ${lang} ${theme} ${width}: no overflow, axe clean`, async ({ page }) => {
          await page.setViewportSize({ width, height: 900 });
          await mount(page, lang, theme, c);
          expect(await overflow(page)).toBe(false);
          const res = await new AxeBuilder({ page }).analyze();
          expect(res.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`)).toEqual([]);
        });
      }
    }
  }
}

test("columns stack Jobs then Freelance on a phone, and sit side by side at equal width on a desktop", async ({ page }) => {
  const c = CASES[1]!;
  await page.setViewportSize({ width: 390, height: 900 });
  await mount(page, "en", "light", c);
  const box = async (id: string) => (await page.locator(`[data-column="${id}"]`).boundingBox())!;
  const j = await box("home-jobs"), f = await box("home-freelance");
  expect(j.y).toBeLessThan(f.y);
  expect(Math.abs(j.x - f.x)).toBeLessThan(2);
  await page.setViewportSize({ width: 1280, height: 900 });
  const j2 = await box("home-jobs"), f2 = await box("home-freelance");
  expect(Math.abs(j2.y - f2.y)).toBeLessThan(2);
  expect(Math.abs(j2.width - f2.width)).toBeLessThan(2);
  // In right-to-left the Jobs column is on the right.
  await mount(page, "ar", "light", c);
  const j3 = await box("home-jobs"), f3 = await box("home-freelance");
  expect(j3.x).toBeGreaterThan(f3.x);
});

test("counts show only at 10 or more, and are never invented", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await mount(page, "en", "light", CASES[1]!);
  await expect(page.locator("#home-jobs")).toHaveText(/Jobs340/);
  await expect(page.getByRole("link", { name: "All 340 Jobs" })).toBeVisible();
  await expect(page.locator("#home-freelance")).toHaveText("Freelance");
  await expect(page.getByRole("link", { name: "All Services" })).toBeVisible();
  await mount(page, "en", "light", CASES[0]!);
  await expect(page.locator("#home-jobs")).toHaveText("Jobs");
  await expect(page.getByText("Only one Service so far.")).toBeVisible();
});

test("empty and failed columns say so honestly and keep their buttons", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await mount(page, "en", "light", CASES[2]!);
  await expect(page.getByText("No Jobs are listed yet.")).toBeVisible();
  await expect(page.getByText("No Services are listed yet.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Post a job" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Offer a Service" })).toBeVisible();
  await mount(page, "en", "light", CASES[3]!);
  await expect(page.getByText("This list could not be loaded.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Try again" })).toBeVisible();
  await expect(page.getByText("No Jobs are listed yet.")).toHaveCount(0);
});

test("Pay not stated is shown, and long text wraps instead of widening the row", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await mount(page, "en", "light", CASES[4]!);
  expect(await overflow(page)).toBe(false);
  await mount(page, "en", "light", CASES[0]!);
  await expect(page.getByText("Pay not stated")).toBeVisible();
});

test("every action target is at least 44px tall", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await mount(page, "ar", "light", CASES[0]!);
  for (const h of await page.locator("main a").evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height))) expect(h).toBeGreaterThanOrEqual(43.5);
});
