import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

/**
 * Light / Dark (#33). A visitor sees: the device's setting until they choose, their choice remembered, no flash,
 * readable pages in both modes, and Arabic font files fetched only by pages that contain Arabic script.
 */
const LIGHT_BG = "rgb(255, 255, 255)";
const DARK_BG = "rgb(13, 13, 12)";

const bodyBg = (page: Page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
const theme = (page: Page) => page.locator("html").getAttribute("data-theme");

test.describe("follows the device until a choice is made", () => {
  test.describe("device is dark", () => {
    test.use({ colorScheme: "dark" });
    test("dark page, nothing saved", async ({ page }) => {
      await page.goto("/en");
      expect(await theme(page)).toBe("dark");
      expect(await bodyBg(page)).toBe(DARK_BG);
    });
  });
  test.describe("device is light", () => {
    test.use({ colorScheme: "light" });
    test("light page, nothing saved", async ({ page }) => {
      await page.goto("/en");
      expect(await theme(page)).toBe("light");
      expect(await bodyBg(page)).toBe(LIGHT_BG);
    });
  });
});

test.describe("the toggle", () => {
  test.use({ colorScheme: "light" });

  test("switches the page, is remembered across a reload, and beats the device setting", async ({ page }) => {
    await page.goto("/en");
    await page.getByRole("button", { name: "Dark mode" }).click();
    expect(await theme(page)).toBe("dark");
    expect(await bodyBg(page)).toBe(DARK_BG);

    await page.reload();
    expect(await theme(page)).toBe("dark");
    expect(await bodyBg(page)).toBe(DARK_BG);

    // The button now offers the other mode; choosing it also sticks, even though the device is light only by default.
    await page.getByRole("button", { name: "Light mode" }).click();
    await page.reload();
    expect(await theme(page)).toBe("light");
  });

  test("the choice carries to other pages and other languages", async ({ page }) => {
    await page.goto("/en");
    await page.getByRole("button", { name: "Dark mode" }).click();
    await page.goto("/ar/jobs");
    expect(await theme(page)).toBe("dark");
    await expect(page.getByRole("button", { name: "الوضع الفاتح" })).toBeVisible();
  });

  test("is at least 44px tall and 44px wide (phone tap target)", async ({ page }) => {
    await page.goto("/en");
    const box = await page.getByRole("button", { name: "Dark mode" }).boundingBox();
    expect(box?.height).toBeGreaterThanOrEqual(44);
    expect(box?.width).toBeGreaterThanOrEqual(44);
  });
});

test.describe("no flash of the wrong theme", () => {
  test.use({ colorScheme: "light" });

  test("a saved dark choice is applied before any app JavaScript runs", async ({ page }) => {
    await page.addInitScript(() => window.localStorage.setItem("pj-theme", "dark"));
    // Block every app script: only the tiny inline script in <head> and the CSS can have set the theme.
    await page.route(/\/_next\/static\/.*\.js(\?.*)?$/, (route) => route.abort());
    await page.goto("/en");
    expect(await theme(page)).toBe("dark");
    expect(await bodyBg(page)).toBe(DARK_BG);
  });

  test("a device dark setting is applied before any app JavaScript runs", async ({ browser }) => {
    const ctx = await browser.newContext({ colorScheme: "dark" });
    const page = await ctx.newPage();
    await page.route(/\/_next\/static\/.*\.js(\?.*)?$/, (route) => route.abort());
    await page.goto("/en");
    expect(await bodyBg(page)).toBe(DARK_BG);
    await ctx.close();
  });

  test("with JavaScript off entirely, a dark device still gets a dark page", async ({ browser }) => {
    const ctx = await browser.newContext({ colorScheme: "dark", javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto("/en");
    expect(await bodyBg(page)).toBe(DARK_BG);
    // The toggle could do nothing without JavaScript, so it is hidden rather than left dead.
    await expect(page.getByRole("button", { name: /mode$/ })).toBeHidden();
    await ctx.close();
  });
});

test.describe("older browsers without color-mix", () => {
  test("tinted backgrounds fall back to plain hex values", async ({ page }) => {
    // Make the stylesheet's `@supports (color: color-mix(...))` test fail, as it does in an older Android browser.
    await page.route("**/_next/static/**/*.css", async (route) => {
      const res = await route.fetch();
      const css = (await res.text()).replace(/@supports\s*\(color:\s*color-mix\(in srgb,\s*red 50%,\s*blue\)\)/g, "@supports (color:not-a-real-function(1))");
      await route.fulfill({ response: res, body: css });
    });
    await page.goto("/en");
    const probe = await page.evaluate(() => {
      const el = document.createElement("div");
      el.style.backgroundColor = "var(--pj-brand-50)";
      document.body.append(el);
      return { bg: getComputedStyle(el).backgroundColor, raw: getComputedStyle(document.documentElement).getPropertyValue("--pj-brand-50").trim() };
    });
    expect(probe.raw).not.toContain("color-mix");
    expect(probe.bg).toBe("rgb(237, 240, 249)"); // #edf0f9, the light fallback of brand-50
  });

  test("with color-mix the same shade is computed from the accent", async ({ page }) => {
    await page.goto("/en");
    const raw = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--pj-brand-50").trim());
    expect(raw).toContain("color-mix");
  });
});

test.describe("fonts", () => {
  const loadedFamilies = (page: Page) =>
    page.evaluate(async () => {
      await document.fonts.ready;
      return [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family);
    });

  test("an English page downloads no Arabic font files", async ({ page }) => {
    await page.goto("/en");
    const loaded = await loadedFamilies(page);
    expect(loaded.some((f) => /Archivo/i.test(f))).toBe(true);
    expect(loaded.filter((f) => /Vazirmatn|Kufi/i.test(f))).toEqual([]);
  });

  test("an Arabic page uses Vazirmatn for text and Noto Kufi Arabic for headlines", async ({ page }) => {
    await page.goto("/ar");
    const loaded = await loadedFamilies(page);
    expect(loaded.some((f) => /Vazirmatn/i.test(f))).toBe(true);
    expect(loaded.some((f) => /Kufi/i.test(f))).toBe(true);
  });

  test("Sorani letters render in the page font, not a fallback", async ({ page }) => {
    await page.goto("/ckb");
    const ok = await page.evaluate(async () => {
      await document.fonts.ready;
      return document.fonts.check('16px "Vazirmatn", sans-serif', "ڕ ڵ ۆ ێ ە") || [...document.fonts].some((f) => /Vazirmatn/i.test(f.family) && f.status === "loaded");
    });
    expect(ok).toBe(true);
  });
});

test.describe("accessibility in both modes (axe, WCAG 2.1 AA)", () => {
  const paths = ["/en", "/ckb", "/ar/sign-in", "/en/sign-up", "/kmr/forgot-password", "/en/jobs", "/ar/search?q=logo&city=erbil", "/en/services", "/ckb/projects", "/en/guidelines", "/ar/privacy"];
  for (const mode of ["light", "dark"] as const) {
    test.describe(`${mode} mode`, () => {
      test.use({ colorScheme: mode });
      for (const path of paths) {
        test(`no serious violations on ${path}`, async ({ page }) => {
          await page.goto(path);
          expect(await theme(page)).toBe(mode);
          const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
          const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
          expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
        });
      }
    });
  }
});
