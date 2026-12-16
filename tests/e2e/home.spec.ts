import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

/**
 * Home page (#35): headline, the sentence search with its Jobs / Freelance / All switch, Jobs and Freelance
 * as two equal columns of real entries, and the three-part note. Same checks in four languages, light and dark,
 * on a phone (390) and a desktop (1280). Stress cases (long titles, 1 or 40 rows, empty and failed lists)
 * are in home-layout.spec.ts.
 */
test.beforeEach(({ page }, info) => {
  void page;
  test.skip(info.project.name !== "desktop", "sizes are set explicitly below");
});

const LOCALES = ["en", "ar", "ckb", "kmr"] as const;
const SIZES = [390, 1280] as const;

async function open(page: Page, path: string, theme: "light" | "dark", width: number) {
  await page.setViewportSize({ width, height: 900 });
  await page.addInitScript((t) => localStorage.setItem("pj-theme", t), theme);
  await page.goto(path);
}
const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);

for (const lang of LOCALES) {
  for (const theme of ["light", "dark"] as const) {
    for (const width of SIZES) {
      test(`/${lang} ${theme} ${width}: structure, no overflow, axe clean`, async ({ page }) => {
        await open(page, `/${lang}`, theme, width);
        expect(await overflow(page)).toBe(false);

        await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
        const search = page.getByRole("search");
        await expect(search.getByRole("radio")).toHaveCount(3);
        await expect(search.getByRole("button", { name: /\S/ }).last()).toBeVisible(); // a labelled Search button, not an icon
        expect(((await search.getByRole("button", { name: /\S/ }).last().innerText()) ?? "").trim().length).toBeGreaterThan(0);

        // Two columns, Jobs first, both with a heading, an add button and an "all" link.
        const cols = page.locator("[data-column]");
        await expect(cols).toHaveCount(2);
        await expect(cols.nth(0)).toHaveAttribute("data-column", "home-jobs");
        await expect(cols.nth(0).locator('a[href$="/dashboard/jobs/new"]')).toBeVisible();
        await expect(cols.nth(1).locator('a[href$="/dashboard/services/new"]')).toBeVisible();
        await expect(cols.nth(0).locator('a[href$="/jobs"]')).toBeVisible();
        await expect(cols.nth(1).locator('a[href$="/services"]')).toBeVisible();

        // The three-part note.
        await expect(page.locator("#home-note")).toBeVisible();
        await expect(page.locator("#home-note").locator("xpath=..").getByRole("listitem")).toHaveCount(3);

        const results = await new AxeBuilder({ page }).analyze();
        expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`)).toEqual([]);
      });
    }
  }
}

test("columns stack Jobs then Freelance on a phone and sit side by side, equal, on a desktop", async ({ page }) => {
  await open(page, "/en", "light", 390);
  const box = async (id: string) => (await page.locator(`[data-column="${id}"]`).boundingBox())!;
  expect((await box("home-jobs")).y).toBeLessThan((await box("home-freelance")).y);
  await page.setViewportSize({ width: 1280, height: 900 });
  const [j, f] = [await box("home-jobs"), await box("home-freelance")];
  expect(Math.abs(j.y - f.y)).toBeLessThan(2);
  expect(Math.abs(j.width - f.width)).toBeLessThan(2);
});

test("English headline and sentence, and no delivery-time promise or placeholder text", async ({ page }) => {
  await open(page, "/en", "light", 1280);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Jobs and freelance work, from Duhok to Basra.");
  await expect(page.getByLabel("I’m looking for")).toBeVisible();
  const text = await page.locator("main").innerText();
  expect(text).not.toMatch(/lorem|sample|placeholder|within \d+ ?(hours|days)|delivered in/i);
});

test("a count only appears when it is 10 or more", async ({ page }) => {
  await open(page, "/en", "light", 1280);
  for (const id of ["home-jobs", "home-freelance"]) {
    const t = (await page.locator(`#${id}`).innerText()).trim();
    const n = t.match(/\d[\d,]*/)?.[0];
    if (n) expect(Number(n.replace(/,/g, ""))).toBeGreaterThanOrEqual(10);
  }
});

test("the switch narrows the search: Jobs only, Freelance only, or both", async ({ page }) => {
  await open(page, "/en", "light", 1280);
  await page.getByLabel("I’m looking for").fill("design");
  await page.getByRole("radio", { name: "Jobs" }).check({ force: true });
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page).toHaveURL(/side=jobs/);
  await expect(page.getByRole("heading", { level: 2, name: /^Jobs/ })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: /^Freelance/ })).toHaveCount(0);
  await expect(page.getByRole("radio", { name: "Jobs" })).toBeChecked();

  await page.getByRole("radio", { name: "Freelance" }).check({ force: true });
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page).toHaveURL(/side=freelance/);
  await expect(page.getByRole("heading", { level: 2, name: /^Freelance/ })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: /^Jobs/ })).toHaveCount(0);

  await page.getByRole("radio", { name: "All" }).check({ force: true });
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page.getByRole("heading", { level: 2, name: /^Freelance/ })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: /^Jobs/ })).toBeVisible();
});

test("an unknown side falls back to All", async ({ page }) => {
  await page.goto("/en/search?side=nonsense");
  await expect(page.getByRole("radio", { name: "All" })).toBeChecked();
});

test("categories stay reachable after leaving the home page: Jobs list and Services list both filter by category", async ({ page }) => {
  await page.goto("/en/jobs");
  const jobsCat = page.getByLabel("Category");
  await expect(jobsCat).toBeVisible();
  expect(await jobsCat.locator("option").count()).toBeGreaterThanOrEqual(9);
  await page.goto("/en/services");
  const svcCat = page.getByLabel("Category");
  await expect(svcCat).toBeVisible();
  expect(await svcCat.locator("option").count()).toBeGreaterThanOrEqual(9);
  await page.goto("/en/services?category=design");
  await expect(page.getByLabel("Category")).toHaveValue("design");
});

test("the note strip states only the rules the app applies", async ({ page }) => {
  await open(page, "/en", "light", 1280);
  const note = page.locator("#home-note").locator("xpath=..");
  await expect(note).toContainText("A member of staff reads each Job before it is listed");
  await expect(note).toContainText("three different Members report a Job, it is hidden until staff have looked at it");
  await expect(note).toContainText("only after the work is marked complete");
  await expect(note).toContainText("or after 14 days");
  await expect(note).toContainText("does not hold money and does not guarantee payment");
  await expect(note).not.toContainText(/verified|escrow|protected|insured/i);
});

// #36: the placeholder is a real example in each language, and it covers both sides.
const PLACEHOLDERS: Record<string, string> = {
  en: "cashier, menu translation, logo design…",
  ar: "كاشير، ترجمة قائمة طعام، تصميم شعار…",
  ckb: "کاشێر، وەرگێڕانی مێنیو، دیزاینی لۆگۆ…",
};
for (const [lang, text] of Object.entries(PLACEHOLDERS)) {
  test(`the search field has a real example placeholder in ${lang}`, async ({ page }) => {
    await page.goto(`/${lang}`);
    await expect(page.locator("#q")).toHaveAttribute("placeholder", text);
  });
}
test("Badini keeps a placeholder of its own and shows no English or empty text", async ({ page }) => {
  await page.goto("/kmr");
  const ph = await page.locator("#q").getAttribute("placeholder");
  expect(ph && ph.trim().length > 0 && !/[A-Za-z]/.test(ph)).toBe(true);
});

test("no stray text on the search results page, for any side or language", async ({ page }) => {
  for (const lang of LOCALES) {
    for (const side of ["all", "jobs", "freelance"]) {
      await page.goto(`/${lang}/search?q=design&city=erbil&side=${side}`);
      const text = await page.locator("main").innerText();
      expect(text, `${lang}/${side}`).not.toMatch(/undefined|\bnull\b|\[object|NaN|\{[a-zA-Z]+\}/);
      // The search carries over into the form.
      await expect(page.locator("#q")).toHaveValue("design");
      await expect(page.getByRole("radio", { checked: true })).toHaveAttribute("value", side);
    }
  }
});

test("search section headings show a count only at 10 or more", async ({ page }) => {
  await page.goto("/en/search?q=zzzznothing&side=all");
  for (const h of await page.getByRole("heading", { level: 2 }).allInnerTexts()) expect(h.trim()).not.toMatch(/\d/);
  await page.goto("/en/search?q=zzzznothing&side=jobs");
  await expect(page.getByRole("heading", { level: 2, name: "Jobs" })).toBeVisible();
});
