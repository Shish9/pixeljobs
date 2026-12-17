import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement, type ReactNode } from "react";
import en from "../../src/i18n/dictionaries/en";
import ar from "../../src/i18n/dictionaries/ar";
import ckb from "../../src/i18n/dictionaries/ckb";
import { buildDictionary } from "../../src/i18n/owner-review";
import { JobList } from "../../src/components/jobs/JobList";
import { JobFilterForm } from "../../src/components/jobs/JobFilterForm";
import { JobDetail } from "../../src/components/jobs/JobDetail";
import { jobListRow, type JobListRow } from "../../src/lib/job-list";
import type { JobFilters } from "../../src/lib/job-filters";
import type { PublicJob } from "../../src/lib/jobs";

/**
 * Layout stress for the Jobs list and the Job page, using the real components with fixture rows. Nothing is
 * published and no database is touched: the rows are built here, rendered to HTML, and styled with the site's real CSS.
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
const fmt = { number: (n: number) => n.toLocaleString("en"), date: (d: string) => d.slice(0, 10) };

const job = (i: number, over: Partial<PublicJob> = {}): PublicJob => ({
  id: i, ref: `ref-${i}`, slug: `job-${i}`, job_title: `Accountant ${i}`, company_name: "Zagros Trading", company_website: null,
  job_type: "Full-time", remote_policy: "on-site", city: "erbil", category: "business", job_description: "Keep the books.\nReport monthly.",
  salary_min_iqd: 500000, salary_max_iqd: 900000, apply_url: "https://example.com/apply", contact_phone: "+964 750 123 4567",
  published_date: "2026-12-01T00:00:00Z", expires_at: "2027-01-01T00:00:00Z", approved_at: "2026-12-01T00:00:00Z", owner_id: "o",
  review_status: "published", source_name: null, source_url: null, ...over,
} as PublicJob);
const rows = (lang: L, jobs: PublicJob[]): JobListRow[] => jobs.map((j) => jobListRow(DICTS[lang], fmt, lang, j));
const many = <T,>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i + 1));

type ListCase = { name: string; jobs: PublicJob[]; failed?: boolean; filters?: JobFilters };
const LIST_CASES: ListCase[] = [
  { name: "90-character title, Pay not stated, Arabic-only employer, source label", jobs: [
    job(1, { job_title: LONG, company_name: ARABIC_EMPLOYER, salary_min_iqd: null, salary_max_iqd: null, source_name: "Kurdistan Jobs Group" }), job(2, { company_name: ARABIC_EMPLOYER }), job(3)] },
  { name: "40 Jobs", jobs: many(40, job) },
  { name: "1 Job", jobs: [job(1)] },
  { name: "one unbroken 90-character word", jobs: [job(1, { job_title: "W".repeat(90), company_name: "Q".repeat(60), source_name: "S".repeat(60) })] },
  { name: "empty, no filters", jobs: [] },
  { name: "empty city", jobs: [], filters: { city: "kirkuk" } },
  { name: "empty filters", jobs: [], filters: { city: "kirkuk", type: "Contract" } },
  { name: "failed read", jobs: [], failed: true },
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
    createElement("main", { id: "main" }, createElement("div", { className: "mx-auto w-full max-w-6xl px-4 sm:px-6 py-10" }, inner)),
  );
  await page.setContent(
    `<!doctype html><html lang="${lang}" dir="${DIR[lang]}" data-theme="${theme}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>fixture</title><style>${css}</style></head><body class="min-h-screen">${body}</body></html>`,
  );
}
const listPage = (page: Page, lang: L, theme: "light" | "dark", c: ListCase) =>
  setPage(page, lang, theme, createElement("div", { className: "max-w-4xl mx-auto" },
    createElement("h1", { className: "text-h1 font-extrabold" }, DICTS[lang].jobs.title),
    createElement("div", { className: "mt-8" }, createElement(JobFilterForm, { locale: lang, dict: DICTS[lang], filters: c.filters ?? {} })),
    createElement("div", { className: "mt-6" }, createElement(JobList, { locale: lang, dict: DICTS[lang], rows: rows(lang, c.jobs), failed: Boolean(c.failed), filters: c.filters ?? {} }))));

type DetailCase = { name: string; job: PublicJob };
const DETAIL_CASES: DetailCase[] = [
  { name: "typical Job", job: job(1) },
  { name: "90-character title, Arabic-only employer, Pay not stated, long text", job: job(2, { job_title: LONG, company_name: ARABIC_EMPLOYER, salary_min_iqd: null, salary_max_iqd: null, source_name: "Kurdistan Jobs Group", source_url: "https://example.com/g", job_description: "Long line of text. ".repeat(80) }) },
  { name: "phone only, no apply link, no end date", job: job(3, { apply_url: "", expires_at: null, city: null, category: null }) },
  { name: "one unbroken 90-character word", job: job(4, { job_title: "W".repeat(90), company_name: "Q".repeat(60), job_description: "D".repeat(300) }) },
];
const detailPage = (page: Page, lang: L, theme: "light" | "dark", c: DetailCase, report = true) =>
  setPage(page, lang, theme, createElement(JobDetail, {
    dict: DICTS[lang], fmt, job: c.job,
    save: createElement("a", { href: "/x", className: "inline-flex min-h-11 items-center text-sm font-semibold underline" }, DICTS[lang].jobs.signInToSave),
    report: report ? createElement("button", { type: "button", className: "min-h-11 font-semibold underline" }, "Report this Job") : null,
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
          await detailPage(page, lang, theme, { ...c });
          // axe wants a page with one h1: the Job's own title is it.
          expect(await overflow(page)).toBe(false);
          expect(await violations(page)).toEqual([]);
        });
      }
    }
  }
}

test("list rows show employer, city, type, pay, category, posted date and the source label", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await listPage(page, "en", "light", LIST_CASES[0]!);
  const first = page.locator("[data-jobs-list] li").first();
  await expect(first).toContainText("Kurdistan Jobs Group");
  await expect(first).toContainText("Pay not stated");
  await expect(first).toContainText("Posted 2026-12-01");
  await expect(first).toContainText("Erbil");
  await expect(first).toContainText("Full-time");
  await expect(first).toContainText(en.categories.business);
  await expect(page.locator("[data-jobs-list] li").nth(2)).toContainText("500,000 – 900,000 IQD");
});

test("an empty list names the city, offers all cities and posting a Job; a failed read says so instead", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await listPage(page, "en", "light", LIST_CASES.find((c) => c.name === "empty city")!);
  await expect(page.getByText("No Jobs in Kirkuk yet")).toBeVisible();
  await expect(page.getByRole("link", { name: "Show all cities" })).toHaveAttribute("href", "/en/jobs");
  await expect(page.getByRole("link", { name: "Post a job" })).toHaveAttribute("href", "/en/dashboard/jobs/new");
  await listPage(page, "en", "light", LIST_CASES.find((c) => c.name === "empty filters")!);
  await expect(page.getByText("No Jobs match these filters yet")).toBeVisible();
  await listPage(page, "en", "light", LIST_CASES.find((c) => c.name === "empty, no filters")!);
  await expect(page.getByText(en.jobs.empty)).toBeVisible();
  await expect(page.getByRole("link", { name: "Show all cities" })).toHaveCount(0);
  await listPage(page, "en", "light", LIST_CASES.find((c) => c.name === "failed read")!);
  await expect(page.getByText("This list could not be loaded.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Try again" })).toBeVisible();
  await expect(page.getByText(en.jobs.empty)).toHaveCount(0);
});

test("the filter form has a labelled Show button and a Clear link only when a filter is set", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await listPage(page, "en", "light", LIST_CASES[1]!);
  await expect(page.getByLabel("City")).toBeVisible();
  await expect(page.getByLabel("Category")).toBeVisible();
  await expect(page.getByLabel("Employment type")).toBeVisible();
  await expect(page.getByRole("button", { name: "Show jobs" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Clear filters" })).toHaveCount(0);
  await listPage(page, "en", "light", LIST_CASES.find((c) => c.name === "empty city")!);
  await expect(page.getByRole("link", { name: "Clear filters" })).toBeVisible();
});

test("on a phone the actions come right after the title; on a desktop they sit beside the text", async ({ page }) => {
  const c = DETAIL_CASES[0]!;
  await page.setViewportSize({ width: 390, height: 900 });
  await detailPage(page, "en", "light", c);
  const y = async (sel: string) => (await page.locator(sel).first().boundingBox())!.y;
  const title = await y("h1"), apply = await y("a:has-text('Apply')"), facts = await y("dl"), text = await y("text=Keep the books."), safety = await y("#job-safety");
  expect(title).toBeLessThan(apply);
  expect(apply).toBeLessThan(facts);
  expect(facts).toBeLessThan(text);
  expect(text).toBeLessThan(safety);
  await page.setViewportSize({ width: 1280, height: 900 });
  const a = (await page.locator("a:has-text('Apply')").boundingBox())!, t = (await page.locator("text=Keep the books.").boundingBox())!;
  expect(a.x).toBeGreaterThan(t.x + t.width - 1);
  expect(Math.abs(a.y - (await page.locator("h1").boundingBox())!.y)).toBeLessThan(60);
  // In right-to-left the side panel is on the left.
  await detailPage(page, "ar", "light", c);
  const a2 = (await page.locator("a[rel*=nofollow]").first().boundingBox())!, t2 = (await page.locator("dl").boundingBox())!;
  expect(a2.x).toBeLessThan(t2.x);
});

test("Apply, contact phone, Save, safety tips, Report, expiry and Pay not stated are all on the page", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await detailPage(page, "en", "light", DETAIL_CASES[1]!);
  await expect(page.getByRole("link", { name: /Apply/ })).toHaveAttribute("rel", /nofollow/);
  await expect(page.getByRole("link", { name: "+964 750 123 4567" })).toHaveAttribute("href", "tel:+9647501234567");
  await expect(page.getByText("Sign in to save jobs")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Stay safe" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Report this Job" })).toBeVisible();
  await expect(page.locator("dl")).toContainText("Closes");
  await expect(page.locator("dl")).toContainText("Pay not stated");
  await expect(page.getByRole("link", { name: "Kurdistan Jobs Group" })).toHaveAttribute("href", "https://example.com/g");
  await detailPage(page, "en", "light", DETAIL_CASES[2]!);
  await expect(page.getByRole("link", { name: /^Apply/ })).toHaveCount(0);
  await expect(page.locator("dl")).not.toContainText("Closes");
  await expect(page.getByRole("link", { name: "+964 750 123 4567" })).toBeVisible();
});

test("every action target is at least 44px tall", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await detailPage(page, "en", "light", DETAIL_CASES[0]!);
  for (const el of await page.locator("a, button").all()) {
    const box = await el.boundingBox();
    expect(box && box.height >= 43.5, `${await el.textContent()} is ${box?.height}px`).toBe(true);
  }
  await listPage(page, "en", "light", LIST_CASES[1]!);
  for (const el of await page.locator("form a, form button, form select, [data-jobs-list] a").all()) {
    const box = await el.boundingBox();
    expect(box && box.height >= 43.5, `${await el.textContent()} is ${box?.height}px`).toBe(true);
  }
});
