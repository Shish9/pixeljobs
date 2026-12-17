import { expect, test } from "@playwright/test";
import en from "../../src/i18n/dictionaries/en";
import ar from "../../src/i18n/dictionaries/ar";

/**
 * Strings that state a rule, a payment term, a review or moderation promise, or policy text show the English text in
 * Arabic, Sorani and Badini until the owner marks them reviewed (src/i18n/owner-review.ts). Labels keep their drafts.
 */
for (const lang of ["ar", "ckb", "kmr"] as const) {
  test(`${lang}: the Jobs subtitle (a review promise) and the policy pages are English`, async ({ page }) => {
    await page.goto(`/${lang}/jobs`);
    await expect(page.getByText(en.jobs.subtitle, { exact: false })).toBeVisible();
    await page.goto(`/${lang}/terms`);
    await expect(page.getByText("We answer within 7 days.", { exact: false })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "Appeals" })).toBeVisible();
    await page.goto(`/${lang}/privacy`);
    await expect(page.locator("main")).toContainText(/privacy|data/i);
  });
}

test("ar: the home note about review, reviews and payment is English; the navigation stays Arabic", async ({ page }) => {
  await page.goto("/ar");
  await expect(page.getByText(en.home.note3, { exact: false })).toBeVisible();
  await expect(page.getByText(en.home.note1h, { exact: false })).toBeVisible();
  await expect(page.getByRole("link", { name: ar.nav?.freelance as string }).first()).toBeVisible();
  await expect(page.getByText(en.nav.freelance, { exact: true })).toHaveCount(0);
});
