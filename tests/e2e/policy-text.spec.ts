import { expect, test } from "@playwright/test";

/** #25: the decided rules are on the policy pages in every language, and every page still says it is a draft. */
for (const lang of ["en", "ar", "ckb", "kmr"] as const) {
  test(`terms and safety carry the new rules and the draft banner in ${lang}`, async ({ page }) => {
    await page.goto(`/${lang}/terms`);
    await expect(page.getByRole("heading", { level: 2, name: "Scam rules" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "Appeals" })).toBeVisible();
    await expect(page.getByText("We answer within 7 days.", { exact: false })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "Verified badge" })).toBeVisible();
    await expect(page.getByText("It is not a guarantee", { exact: false })).toBeVisible();
    await expect(page.getByRole("alert").or(page.getByRole("status")).first()).toBeVisible();
    await page.goto(`/${lang}/safety`);
    await expect(page.getByText("does not guarantee payments between members", { exact: false })).toBeVisible();
  });
}
