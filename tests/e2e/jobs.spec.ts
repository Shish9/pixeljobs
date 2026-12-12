import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Browser, type Page } from "@playwright/test";

/**
 * Jobs journey with two CONFIRMED, onboarded accounts against a real Supabase project:
 *   E2E_EMPLOYER_EMAIL (has the Employer mode switched on), E2E_MODERATOR_EMAIL (holds the "moderator" role),
 *   both with E2E_PASSWORD. See docs/testing.md. Desktop only, serial.
 * Covers: employer posts a Job (scam rules, contact) -> it waits for review -> staff reject with a reason
 * -> employer fixes it -> staff approve -> it is public -> edit sends it back to review -> close and reopen.
 * Also axe and no-overflow checks on the Jobs pages in all four languages.
 */
const E = process.env.E2E_EMPLOYER_EMAIL;
const M = process.env.E2E_MODERATOR_EMAIL;
const PW = process.env.E2E_PASSWORD;

test.describe.configure({ mode: "serial" });
test.skip(!E || !M || !PW, "jobs e2e credentials not set");
test.skip(({ isMobile }) => isMobile, "desktop only");

const stamp = Date.now().toString(36);
const TITLE = `Graphic designer ${stamp}`;
const DESCRIPTION = "We are looking for a graphic designer to join our studio in Erbil and work on brand identities and social media.";

async function signIn(browser: Browser, email: string): Promise<Page> {
  const page = await (await browser.newContext()).newPage();
  await page.goto("/en/sign-in");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password").fill(PW!);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/en\/dashboard/);
  return page;
}

test("post, review, approve, edit, close and reopen a Job", async ({ browser }) => {
  test.setTimeout(180_000);
  const employer = await signIn(browser, E!);

  // The form refuses a missing contact and unchecked scam rules, and keeps what was typed.
  await employer.goto("/en/dashboard/jobs/new");
  await employer.getByLabel("Job title").fill(TITLE);
  await employer.getByLabel("City").selectOption("erbil");
  await employer.getByLabel("Category").selectOption("design");
  await employer.getByLabel("Employment type").selectOption("Full-time");
  await employer.getByLabel("Description").fill(DESCRIPTION);
  await employer.getByRole("button", { name: "Submit for review" }).click();
  await expect(employer.getByText("Add an apply link or a phone or WhatsApp number.")).toBeVisible();
  await expect(employer.getByText("Accept the rules to post a job.")).toBeVisible();
  await expect(employer.getByLabel("Job title")).toHaveValue(TITLE);

  // A valid Job waits for review and is not public yet.
  await employer.getByLabel("Apply link").fill("https://example.com/apply");
  await employer.getByLabel("Salary from (IQD)").fill("500000");
  await employer.getByLabel("Salary to (IQD)").fill("900000");
  await employer.getByLabel(/I agree to the job posting rules/).check();
  await employer.getByRole("button", { name: "Submit for review" }).click();
  await expect(employer).toHaveURL(/\/en\/dashboard\/jobs$/, { timeout: 15_000 });   // not /jobs/new: wait for the redirect
  const mine = employer.locator("li").filter({ hasText: TITLE });
  await expect(mine.getByText("Waiting for review")).toBeVisible();
  await employer.goto("/en/jobs");
  await expect(employer.getByText(TITLE)).toHaveCount(0);

  // Staff reject it with a reason (a reason is required).
  const staff = await signIn(browser, M!);
  await staff.goto("/en/admin/jobs");
  const queued = staff.locator("li").filter({ hasText: TITLE });
  await expect(queued).toBeVisible();
  // The count comes from the moderation log, so it depends on the account's history: read it, don't assume 0.
  const countText = queued.getByText(/Earlier rejected or hidden jobs: \d+/);
  await expect(countText).toBeVisible();
  const baseline = (await countText.innerText()).match(/\d+/)![0];
  await queued.getByRole("button", { name: "Reject" }).click();
  await expect(staff.getByText("Write a reason so the employer can fix the job.")).toBeVisible();
  await queued.getByLabel("Reason").fill("Please add the company name.");
  await queued.getByRole("button", { name: "Reject" }).click();
  await expect(staff.locator("li").filter({ hasText: TITLE })).toHaveCount(0);

  // The employer sees the reason, fixes the Job and it is back in the queue.
  await employer.goto("/en/dashboard/jobs");
  await expect(employer.locator("li").filter({ hasText: TITLE }).getByText("Please add the company name.")).toBeVisible();
  await employer.locator("li").filter({ hasText: TITLE }).getByRole("link", { name: "Edit" }).click();
  await employer.getByLabel("Company or organisation").fill("Studio Hewler");
  await employer.getByRole("button", { name: "Submit for review" }).click();
  await expect(employer.locator("li").filter({ hasText: TITLE }).getByText("Waiting for review")).toBeVisible();

  // Staff approve: it appears on the public list and has its own page with safety tips and the apply link.
  await staff.goto("/en/admin/jobs");
  const again = staff.locator("li").filter({ hasText: TITLE });
  await expect(again.getByText(`Earlier rejected or hidden jobs: ${baseline}`)).toBeVisible();   // the same job is not counted against itself
  await again.getByRole("button", { name: "Approve" }).click();
  await expect(staff.locator("li").filter({ hasText: TITLE })).toHaveCount(0);

  const visitor = await (await browser.newContext()).newPage();
  await visitor.goto("/en/jobs");
  await expect(visitor.getByRole("link", { name: new RegExp(TITLE) })).toBeVisible();
  await visitor.getByRole("link", { name: new RegExp(TITLE) }).click();
  await expect(visitor).toHaveURL(/\/en\/jobs\/job-/);   // wait for the Job's own page; the list also has this heading
  await expect(visitor.getByRole("heading", { name: TITLE })).toBeVisible();
  await expect(visitor.getByText("Studio Hewler", { exact: true })).toBeVisible();
  await expect(visitor.getByRole("link", { name: "Apply" })).toHaveAttribute("href", "https://example.com/apply");
  await expect(visitor.getByText(/Never pay to apply/)).toBeVisible();
  const url = visitor.url();

  // The legacy imported Jobs never show.
  await visitor.goto("/en/jobs");
  await expect(visitor.getByText("UI/UX Designer")).toHaveCount(0);

  // Editing a published Job sends it back to review, and it disappears from the public page.
  await employer.goto("/en/dashboard/jobs");
  await employer.locator("li").filter({ hasText: TITLE }).getByRole("link", { name: "Edit" }).click();
  await employer.getByLabel("Description").fill(`${DESCRIPTION} Portfolio required.`);
  await employer.getByRole("button", { name: "Submit for review" }).click();
  await expect(employer.locator("li").filter({ hasText: TITLE }).getByText("Waiting for review")).toBeVisible();
  const gone = await visitor.goto(url);
  expect(gone?.status()).toBe(404);

  // Approve again, then close and reopen it.
  await staff.goto("/en/admin/jobs");
  await staff.locator("li").filter({ hasText: TITLE }).getByRole("button", { name: "Approve" }).click();
  await expect(staff.locator("li").filter({ hasText: TITLE })).toHaveCount(0);   // wait for the approval to land
  await employer.goto("/en/dashboard/jobs");
  const row = employer.locator("li").filter({ hasText: TITLE });
  await expect(row.getByText("Live")).toBeVisible();
  await row.getByRole("button", { name: "Close job" }).click();
  await expect(row.getByText("Closed")).toBeVisible();
  expect((await visitor.goto(url))?.status()).toBe(404);
  await row.getByRole("button", { name: "Reopen" }).click();
  await expect(row.getByText("Live")).toBeVisible();
  expect((await visitor.goto(url))?.status()).toBe(200);

  // Non-staff cannot open the review queue.
  const denied = await employer.goto("/en/admin/jobs");
  expect(denied?.status()).toBe(404);
});

for (const lang of ["en", "ar", "ckb", "kmr"] as const) {
  test(`Jobs pages: no overflow and no serious axe violations in ${lang}`, async ({ browser }) => {
    const page = await (await browser.newContext()).newPage();
    for (const path of [`/${lang}/jobs`]) {
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      expect(results.violations.filter((v) => v.impact === "serious" || v.impact === "critical"), path).toEqual([]);
    }
    // The employer's own pages, in this language.
    const employer = await signIn(browser, E!);
    for (const path of [`/${lang}/dashboard/jobs`, `/${lang}/dashboard/jobs/new`]) {
      await employer.goto(path);
      expect(await employer.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), path).toBeLessThanOrEqual(0);
      const results = await new AxeBuilder({ page: employer }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      expect(results.violations.filter((v) => v.impact === "serious" || v.impact === "critical"), path).toEqual([]);
    }
    const staff = await signIn(browser, M!);
    await staff.goto(`/${lang}/admin/jobs`);
    expect(await staff.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    const results = await new AxeBuilder({ page: staff }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(results.violations.filter((v) => v.impact === "serious" || v.impact === "critical")).toEqual([]);
  });
}
