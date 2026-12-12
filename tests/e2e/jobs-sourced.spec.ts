import { expect, test, type Browser, type Page } from "@playwright/test";
import en from "../../src/i18n/dictionaries/en";
import ar from "../../src/i18n/dictionaries/ar";
import ckb from "../../src/i18n/dictionaries/ckb";
import kmr from "../../src/i18n/dictionaries/kmr";

/**
 * Staff post a Job found elsewhere (#20) with E2E_MODERATOR_EMAIL / E2E_PASSWORD (confirmed, "moderator" role).
 * The Job is live at once and shows "Posted by PixelJobs, source: X" on the list and on its own page, in all four languages.
 * Each run posts one Job as staff; staff can post 50 a day.
 */
const M = process.env.E2E_MODERATOR_EMAIL;
const PW = process.env.E2E_PASSWORD;

test.describe.configure({ mode: "serial" });
test.skip(!M || !PW, "jobs e2e credentials not set");
test.skip(({ isMobile }) => isMobile, "desktop only");

const stamp = Date.now().toString(36);
const TITLE = `Accountant ${stamp}`;
const SOURCE = `Duhok jobs group ${stamp}`;
const sentence = (template: string) => template.replace("{source}", SOURCE);

async function signIn(browser: Browser, email: string): Promise<Page> {
  const page = await (await browser.newContext()).newPage();
  await page.goto("/en/sign-in");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password").fill(PW!);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/en\/dashboard/);
  return page;
}

test("staff post a sourced Job; it is live with its source label in all four languages", async ({ browser }) => {
  test.setTimeout(120_000);
  const staff = await signIn(browser, M!);
  await staff.goto("/en/admin/jobs");
  await staff.getByRole("heading", { name: "Post a job found elsewhere" }).waitFor();

  // Source name and link are required; nothing is posted until the form is valid.
  await staff.getByLabel("Job title").fill(TITLE);
  await staff.getByLabel("Company or organisation").fill("Rojava Trading");
  await staff.getByLabel("City").selectOption("duhok");
  await staff.getByLabel("Category").selectOption("business");
  await staff.getByLabel("Description").fill("Keep the books and prepare monthly reports for the owner of a trading company in Duhok.");
  await staff.getByLabel("Apply link").fill("https://example.com/apply");
  await staff.getByRole("button", { name: "Post job" }).click();
  await expect(staff.getByText("Add the name of the source.")).toBeVisible();
  await expect(staff.getByLabel("Job title")).toHaveValue(TITLE);

  await staff.getByLabel("Source name").fill(SOURCE);
  await staff.getByLabel("Source link").fill("https://example.com/group/post/1");
  await staff.getByRole("button", { name: "Post job" }).click();
  await expect(staff.getByRole("listitem").filter({ hasText: TITLE }).getByText("Live")).toBeVisible();

  // English: label on the list and on the Job page; the source name links to the source.
  const visitor = await (await browser.newContext()).newPage();
  await visitor.goto("/en/jobs");
  const card = visitor.locator("li").filter({ hasText: TITLE });
  await expect(card.getByText(`Posted by PixelJobs, source: ${SOURCE}`)).toBeVisible();
  await card.getByRole("link").first().click();
  await expect(visitor).toHaveURL(/\/en\/jobs\/job-/);
  await expect(visitor.getByText(`Posted by PixelJobs, source: ${SOURCE}`)).toBeVisible();
  await expect(visitor.getByRole("link", { name: SOURCE })).toHaveAttribute("href", "https://example.com/group/post/1");
  const slugPath = new URL(visitor.url()).pathname.replace("/en/", "");

  // The other three languages use their own wording.
  for (const [lang, dict] of [["ar", ar], ["ckb", ckb], ["kmr", kmr]] as const) {
    const label = sentence(dict.jobs?.sourcedBy ?? en.jobs.sourcedBy);   // what the page renders (English if not translated)
    await visitor.goto(`/${lang}/jobs`);
    await expect(visitor.locator("li").filter({ hasText: TITLE }).getByText(label)).toBeVisible();
    await visitor.goto(`/${lang}/${slugPath}`);
    await expect(visitor.getByText(label)).toBeVisible();
  }

  // Staff can close it again.
  await staff.goto("/en/admin/jobs");
  const mine = staff.getByRole("listitem").filter({ hasText: TITLE });
  await mine.getByRole("button", { name: "Close job" }).click();
  await expect(mine.getByText("Closed")).toBeVisible();
  expect((await visitor.goto(`/en/${slugPath}`))?.status()).toBe(404);
});
