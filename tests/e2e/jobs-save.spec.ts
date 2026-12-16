import { expect, test, type Browser, type Page } from "@playwright/test";

/**
 * Find and save Jobs (#22) with E2E_EMPLOYER_EMAIL and E2E_MODERATOR_EMAIL (see jobs.spec.ts), both with E2E_PASSWORD.
 * The moderator account has no Job seeker mode, which is the case that matters: Save explains why it can't save yet and
 * offers one tap that turns the mode on and saves. Covers: filters in the URL, Save for a visitor / non-seeker / seeker,
 * the dashboard's saved Jobs, unsave, and the Freelance and Jobs sections in search, home and navigation.
 */
const E = process.env.E2E_EMPLOYER_EMAIL;
const M = process.env.E2E_MODERATOR_EMAIL;
const PW = process.env.E2E_PASSWORD;

test.describe.configure({ mode: "serial" });
test.skip(!E || !M || !PW, "jobs e2e credentials not set");
test.skip(({ isMobile }) => isMobile, "desktop only");

const stamp = Date.now().toString(36);
const TITLE = `Barista ${stamp}`;

async function signIn(browser: Browser, email: string): Promise<Page> {
  const page = await (await browser.newContext()).newPage();
  await page.goto("/en/sign-in");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password").fill(PW!);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/en\/dashboard/);
  return page;
}

test("filter Jobs, save one (turning Job seeker mode on), see it in the dashboard, unsave it", async ({ browser }) => {
  test.setTimeout(150_000);

  const employer = await signIn(browser, E!);
  await employer.goto("/en/dashboard/jobs/new");
  await employer.getByLabel("Job title").fill(TITLE);
  await employer.getByLabel("Company or organisation").fill("Cafe Zakho");
  await employer.getByLabel("City").selectOption("duhok");
  await employer.getByLabel("Category").selectOption("business");
  await employer.getByLabel("Employment type").selectOption("Part-time");
  await employer.getByLabel("Description").fill("Make coffee and serve customers in a small cafe in Duhok, morning shifts, five days a week.");
  await employer.getByLabel("Apply link").fill("https://example.com/apply");
  await employer.getByLabel(/I agree to the job posting rules/).check();
  await employer.getByRole("button", { name: "Submit for review" }).click();
  await expect(employer).toHaveURL(/\/en\/dashboard\/jobs$/, { timeout: 15_000 });

  const staff = await signIn(browser, M!);
  await staff.goto("/en/admin/jobs");
  await staff.locator("li").filter({ hasText: TITLE }).getByRole("button", { name: "Approve" }).click();
  await expect(staff.locator("li").filter({ hasText: TITLE })).toHaveCount(0);

  // Filters: they live in the URL, so a link can be shared, and they narrow the list.
  const visitor = await (await browser.newContext()).newPage();
  await visitor.goto("/en/jobs?city=duhok&category=business&type=Part-time");
  await expect(visitor.getByRole("link", { name: new RegExp(TITLE) })).toBeVisible();
  await expect(visitor.getByLabel("City")).toHaveValue("duhok");
  await expect(visitor.getByLabel("Category")).toHaveValue("business");
  await expect(visitor.getByLabel("Employment type")).toHaveValue("Part-time");
  await visitor.goto("/en/jobs?city=erbil");
  await expect(visitor.getByRole("link", { name: new RegExp(TITLE) })).toHaveCount(0);
  await visitor.goto("/en/jobs?type=Full-time&category=business&city=duhok");
  await expect(visitor.getByRole("link", { name: new RegExp(TITLE) })).toHaveCount(0);
  await visitor.goto("/en/jobs");
  await visitor.getByLabel("City").selectOption("duhok");
  await visitor.getByLabel("Category").selectOption("business");
  await visitor.getByRole("button", { name: "Show jobs" }).click();
  await expect(visitor).toHaveURL(/\/en\/jobs\?city=duhok&category=business$/);
  await expect(visitor.getByRole("link", { name: new RegExp(TITLE) })).toBeVisible();
  await visitor.getByRole("link", { name: "Clear filters" }).click();
  await expect(visitor).toHaveURL(/\/en\/jobs$/);
  await visitor.goto("/en/jobs?city=atlantis");   // an unknown value is ignored, never an error
  await expect(visitor.getByRole("heading", { level: 1, name: "Job board" })).toBeVisible();

  // A visitor is asked to sign in, not shown a button that fails.
  await visitor.goto("/en/jobs?city=duhok");
  await visitor.getByRole("link", { name: new RegExp(TITLE) }).click();
  await expect(visitor).toHaveURL(/\/en\/jobs\/job-/);
  const url = visitor.url();
  await expect(visitor.getByRole("link", { name: "Sign in to save jobs" })).toBeVisible();
  await expect(visitor.getByRole("button", { name: "Save job" })).toHaveCount(0);

  // Start from a Member without Job seeker mode (a previous run may have left it on).
  await staff.goto("/en/settings");
  const mode = staff.getByLabel("I'm looking for a job");
  if (await mode.isChecked()) {
    await mode.uncheck();
    const form = mode.locator("xpath=ancestor::form");
    await form.getByRole("button", { name: "Save changes" }).click();
    await expect(form.getByText("Saved", { exact: true })).toBeVisible();
  }

  // A signed-in Member without Job seeker mode: Save explains, one tap turns the mode on and saves.
  await staff.goto(url);
  await staff.getByRole("button", { name: "Save job" }).click();
  await expect(staff.getByText("Turn on Job seeker mode to save Jobs")).toBeVisible();
  await staff.getByRole("button", { name: "Turn on and save" }).click();
  await expect(staff.getByRole("button", { name: "Saved" })).toBeVisible();
  await expect(staff.getByText("Turn on Job seeker mode to save Jobs")).toHaveCount(0);

  // The dashboard lists it under Jobs; unsaving there removes it.
  await staff.goto("/en/dashboard/saved");
  const saved = staff.getByRole("region", { name: "Jobs" });
  await expect(saved.getByRole("link", { name: new RegExp(TITLE) })).toBeVisible();
  await saved.getByRole("button", { name: "Saved" }).click();
  await expect(staff.getByRole("link", { name: new RegExp(TITLE) })).toHaveCount(0);

  // Now a Job seeker: Save works in one tap, with no explanation panel.
  await staff.goto(url);
  await staff.getByRole("button", { name: "Save job" }).click();
  await expect(staff.getByRole("button", { name: "Saved" })).toBeVisible();
  await expect(staff.getByText("Turn on Job seeker mode to save Jobs")).toHaveCount(0);
  await staff.getByRole("button", { name: "Saved" }).click();
  await expect(staff.getByRole("button", { name: "Save job" })).toBeVisible();
});

test("Freelance and Jobs get equal weight in navigation, home and search", async ({ browser }) => {
  const visitor = await (await browser.newContext()).newPage();
  await visitor.goto("/en");
  const nav = visitor.getByRole("navigation", { name: "Main navigation" }).first();
  // #34: the header carries Jobs and Freelance side by side (then the cities); Projects and Post a job live in the footer.
  await expect(nav.getByRole("link", { name: "Jobs", exact: true })).toHaveAttribute("href", "/en/jobs");
  await expect(nav.getByRole("link", { name: "Freelance", exact: true })).toHaveAttribute("href", "/en/services");
  for (const name of ["Projects", "Post a job"]) await expect(visitor.locator("footer").getByRole("link", { name })).toBeVisible();
  // #35: the home page shows Jobs and Freelance as two equal columns, each with its own heading and links.
  const jobsCol = visitor.locator("[data-column=home-jobs]");
  const freeCol = visitor.locator("[data-column=home-freelance]");
  await expect(jobsCol.getByRole("heading", { level: 2, name: /^Jobs/ })).toBeVisible();
  await expect(freeCol.getByRole("heading", { level: 2, name: /^Freelance/ })).toBeVisible();
  await expect(jobsCol.getByRole("link", { name: /^All (\d+ )?Jobs$/ })).toHaveAttribute("href", "/en/jobs");
  await expect(freeCol.getByRole("link", { name: /^All (\d+ )?Services$/ })).toHaveAttribute("href", "/en/services");

  await visitor.goto("/en/search?q=accountant");
  await expect(visitor.getByRole("heading", { level: 2, name: /^Freelance/ })).toBeVisible();
  await expect(visitor.getByRole("heading", { level: 2, name: /^Jobs/ })).toBeVisible();
  const heads = await visitor.getByRole("heading", { level: 2 }).allInnerTexts();
  expect(heads.findIndex((h) => h.startsWith("Freelance"))).toBeGreaterThanOrEqual(0);
  expect(heads.findIndex((h) => h.startsWith("Jobs"))).toBeGreaterThan(heads.findIndex((h) => h.startsWith("Freelance")));
});
