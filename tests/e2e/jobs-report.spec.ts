import { expect, test, type Browser, type Page } from "@playwright/test";

/**
 * Reporting a Job (#21) with E2E_EMPLOYER_EMAIL and E2E_MODERATOR_EMAIL (see jobs.spec.ts), both with E2E_PASSWORD.
 * Covers: the Report button shows for signed-in Members who don't own the Job, not for its owner or visitors
 * -> the report reaches the moderation queue as a "Job" with a copy of the Job -> staff hide it (logged)
 * -> it is gone from the public page -> staff restore it from the Jobs tab (logged) -> it is public again.
 * The auto-hide at 3 different reporters needs three Members and is covered by supabase/tests/rls_reports_jobs.sql.
 */
const E = process.env.E2E_EMPLOYER_EMAIL;
const M = process.env.E2E_MODERATOR_EMAIL;
const PW = process.env.E2E_PASSWORD;

test.describe.configure({ mode: "serial" });
test.skip(!E || !M || !PW, "jobs e2e credentials not set");
test.skip(({ isMobile }) => isMobile, "desktop only");

const stamp = Date.now().toString(36);
const TITLE = `Shop assistant ${stamp}`;

async function signIn(browser: Browser, email: string): Promise<Page> {
  const page = await (await browser.newContext()).newPage();
  await page.goto("/en/sign-in");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password").fill(PW!);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/en\/dashboard/);
  return page;
}

test("report a Job, hide it from the queue, restore it", async ({ browser }) => {
  test.setTimeout(150_000);

  // An approved Job by the employer.
  const employer = await signIn(browser, E!);
  await employer.goto("/en/dashboard/jobs/new");
  await employer.getByLabel("Job title").fill(TITLE);
  await employer.getByLabel("Company or organisation").fill("Bazar Duhok");
  await employer.getByLabel("City").selectOption("duhok");
  await employer.getByLabel("Category").selectOption("business");
  await employer.getByLabel("Employment type").selectOption("Part-time");
  await employer.getByLabel("Description").fill("Help customers in a busy clothes shop in Duhok bazaar, afternoons and evenings, six days a week.");
  await employer.getByLabel("Apply link").fill("https://example.com/apply");
  await employer.getByLabel(/I agree to the job posting rules/).check();
  await employer.getByRole("button", { name: "Submit for review" }).click();
  await expect(employer).toHaveURL(/\/en\/dashboard\/jobs$/, { timeout: 15_000 });

  const staff = await signIn(browser, M!);
  await staff.goto("/en/admin/jobs");
  await staff.locator("li").filter({ hasText: TITLE }).getByRole("button", { name: "Approve" }).click();
  await expect(staff.locator("li").filter({ hasText: TITLE })).toHaveCount(0);

  // Visitors and the owner get no Report button.
  const visitor = await (await browser.newContext()).newPage();
  await visitor.goto("/en/jobs");
  await visitor.getByRole("link", { name: new RegExp(TITLE) }).click();
  await expect(visitor).toHaveURL(/\/en\/jobs\/job-/);
  await expect(visitor.getByRole("heading", { name: TITLE })).toBeVisible();
  const url = visitor.url();
  await expect(visitor.getByText("Report", { exact: true })).toHaveCount(0);
  await employer.goto(url);
  await expect(employer.getByRole("heading", { name: TITLE })).toBeVisible();
  await expect(employer.getByText("Report", { exact: true })).toHaveCount(0);

  // Another Member reports it.
  await staff.goto(url);
  await staff.getByText("Report", { exact: true }).click();
  await staff.getByLabel("Reason").selectOption("scam");
  await staff.getByLabel("Details").fill(`Job report ${stamp}`);
  await staff.getByRole("button", { name: "Send report" }).click();
  await expect(staff.getByText("A moderator will look at it.", { exact: false })).toBeVisible();

  // It reaches the queue as a Job, with a copy of the Job and a link to it; staff hide it.
  await staff.goto("/en/admin/reports");
  const report = staff.locator("li").filter({ hasText: `Job report ${stamp}` });
  await expect(report.getByText("Job", { exact: true })).toBeVisible();
  await expect(report.getByText("Currently: visible", { exact: false })).toBeVisible();
  await expect(report.locator("blockquote")).toContainText(TITLE);
  await expect(report.getByRole("link", { name: "Open" })).toHaveAttribute("href", new URL(url).pathname);
  await report.getByLabel("Note for the log (optional)").fill(`hide ${stamp}`);
  await report.getByRole("button", { name: "Hide" }).click();
  await expect(staff.locator("li").filter({ hasText: `Job report ${stamp}` })).toHaveCount(0);
  expect((await visitor.goto(url))?.status()).toBe(404);
  await employer.goto("/en/dashboard/jobs");
  await expect(employer.locator("li").filter({ hasText: TITLE }).getByText("Hidden by staff")).toBeVisible();

  // Staff restore it from the Jobs tab; both decisions are in the log.
  await staff.goto("/en/admin/jobs");
  const hidden = staff.getByRole("region", { name: "Hidden jobs" }).locator("li").filter({ hasText: TITLE });
  await hidden.getByRole("button", { name: "Restore" }).click();
  await expect(staff.getByRole("region", { name: "Hidden jobs" }).locator("li").filter({ hasText: TITLE })).toHaveCount(0);
  expect((await visitor.goto(url))?.status()).toBe(200);
  await expect(visitor.getByRole("heading", { name: TITLE })).toBeVisible();

  await staff.goto("/en/admin/log");
  const hideRow = staff.locator("li").filter({ hasText: `hide ${stamp}` });
  await expect(hideRow.getByText("Job", { exact: false }).first()).toBeVisible();
  await expect(hideRow.getByText("trust.", { exact: false })).toHaveCount(0);   // no raw dictionary keys
});
