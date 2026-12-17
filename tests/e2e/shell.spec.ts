import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { ALL_CITY_KEYS } from "../../src/lib/cities";

/**
 * Header and footer (#34): a slim top bar (language, Light/Dark, Sign in), then JOBS and FREELANCE and every city,
 * and a footer with the large wordmark and the policy links. Same checks in all four languages, light and dark,
 * on a phone (390) and a desktop (1280).
 */
test.beforeEach(({ page }, info) => {
  void page;
  test.skip(info.project.name !== "desktop", "sizes are set explicitly below");
});

const LOCALES = ["en", "ar", "ckb", "kmr"] as const;
const THEMES = ["light", "dark"] as const;
const SIZES = [
  { name: "phone", width: 390, height: 844 },
  { name: "desktop", width: 1280, height: 800 },
] as const;

async function open(page: Page, path: string, theme: "light" | "dark", width: number, height: number) {
  await page.setViewportSize({ width, height });
  await page.addInitScript((t) => localStorage.setItem("pj-theme", t), theme);
  await page.goto(path);
}
const noSideScroll = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);

for (const lang of LOCALES) {
  for (const theme of THEMES) {
    for (const size of SIZES) {
      for (const path of [`/${lang}`, `/${lang}/jobs`]) {
        test(`${path} ${theme} ${size.name}: no overflow, labelled navigation, axe clean`, async ({ page }) => {
          await open(page, path, theme, size.width, size.height);
          expect(await noSideScroll(page)).toBe(true);

          const header = page.locator("header");
          const nav = header.getByRole("navigation");
          await expect(nav).toHaveCount(1);
          await expect(nav).toHaveAttribute("aria-label", /\S/);
          // Jobs, Freelance, then one link per supported city.
          await expect(nav.getByRole("link")).toHaveCount(2 + ALL_CITY_KEYS.length);
          await expect(header.getByRole("link", { name: /PixelJobs/ })).toBeVisible();
          // The top bar is reachable on a phone: language, theme, sign in.
          await expect(header.getByRole("button", { name: /\S/ }).first()).toBeVisible();
          await expect(header.locator('a[href$="/sign-in"]')).toBeVisible();

          // Footer: wordmark and the four policy links.
          const footer = page.locator("footer");
          await expect(footer.locator("svg")).toBeVisible();
          for (const k of ["guidelines", "terms", "privacy", "safety"]) {
            await expect(footer.locator(`a[href="/${lang}/${k}"]`)).toBeVisible();
          }
          const dir = await page.locator("html").getAttribute("dir");
          expect(dir).toBe(lang === "en" ? "ltr" : "rtl");

          const results = await new AxeBuilder({ page }).analyze();
          expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`)).toEqual([]);
        });
      }
    }
  }
}

test("the skip link is the first thing a keyboard reaches and jumps to the content", async ({ page }) => {
  await open(page, "/en/jobs", "light", 1280, 800);
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to main content" });
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main$/);
});

test("the current section is marked, and a city replaces it", async ({ page }) => {
  await open(page, "/en/jobs", "light", 1280, 800);
  const nav = page.locator("header").getByRole("navigation");
  await expect(nav.locator('[aria-current="page"]')).toHaveText("Jobs");
  await open(page, "/en/services", "light", 1280, 800);
  await expect(nav.locator('[aria-current="page"]')).toHaveText("Freelance");
  await open(page, "/en/projects", "light", 1280, 800);
  await expect(nav.locator('[aria-current="page"]')).toHaveText("Freelance");
  await open(page, "/en/jobs?city=basra", "light", 1280, 800);
  await expect(nav.locator('[aria-current="page"]')).toHaveText("Basra");
  await open(page, "/en", "light", 1280, 800);
  await expect(nav.locator('[aria-current="page"]')).toHaveCount(0);
});

test("a city link opens the Jobs list filtered to that city", async ({ page }) => {
  await open(page, "/en", "light", 1280, 800);
  await page.locator("header").getByRole("link", { name: "Erbil", exact: true }).click();
  await expect(page).toHaveURL(/\/en\/jobs\?city=erbil$/);
  await expect(page.getByLabel("City")).toHaveValue("erbil");
});

test("while browsing Freelance, a city link filters Freelance instead", async ({ page }) => {
  await open(page, "/en/services", "light", 1280, 800);
  await page.locator("header").getByRole("link", { name: "Sulaymaniyah", exact: true }).click();
  await expect(page).toHaveURL(/\/en\/services\?city=sulaymaniyah$/);
  await expect(page.locator("header").locator('[aria-current="page"]')).toHaveText("Sulaymaniyah");
});

test("on a phone the nav row scrolls sideways, the page does not, and every link is 44px tall", async ({ page }) => {
  for (const lang of ["en", "ar"]) {
    await open(page, `/${lang}/jobs`, "light", 390, 844);
    const nav = page.locator("header").getByRole("navigation");
    const scrolls = await nav.evaluate((el) => el.scrollWidth > el.clientWidth);
    expect(scrolls).toBe(true);
    expect(await noSideScroll(page)).toBe(true);
    for (const box of await nav.getByRole("link").evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height))) {
      expect(box).toBeGreaterThanOrEqual(44);
    }
    // The last city can be reached.
    const last = nav.getByRole("link").last();
    await last.scrollIntoViewIfNeeded();
    await expect(last).toBeInViewport();
  }
});

test("top bar and footer targets are at least 44px", async ({ page }) => {
  await open(page, "/en", "light", 390, 844);
  for (const sel of ["header button", 'header a[href$="/sign-in"]', "footer a"]) {
    for (const h of await page.locator(sel).evaluateAll((els) => els.filter((e) => (e as HTMLElement).offsetParent).map((e) => e.getBoundingClientRect().height))) {
      expect(h, sel).toBeGreaterThanOrEqual(43.5);
    }
  }
});

test("the wordmark follows the accent token in light and dark", async ({ page }) => {
  const px = async () => page.locator("header svg rect").first().evaluate((el) => getComputedStyle(el).fill);
  await open(page, "/en", "light", 1280, 800);
  expect(await px()).toBe("rgb(36, 64, 176)");
  await open(page, "/en", "dark", 1280, 800);
  expect(await px()).toBe("rgb(154, 174, 255)");
});

test("Post a job stays reachable from the footer and sends a visitor to sign in", async ({ page }) => {
  await open(page, "/en", "light", 1280, 800);
  await page.locator("footer").getByRole("link", { name: "Post a job" }).click();
  await expect(page).toHaveURL(/\/en\/sign-in/);
});

test("a 320px viewport has no overflow in Sorani", async ({ page }) => {
  await open(page, "/ckb", "light", 320, 640);
  expect(await noSideScroll(page)).toBe(true);
});
