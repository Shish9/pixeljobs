import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Browser, type Page } from "@playwright/test";

/**
 * #23: the guided Service request (need, deadline and budget, review) and the trust details on a Service page.
 * Needs E2E_FREELANCER_EMAIL (freelancer mode, has a username), E2E_CLIENT_EMAIL (client mode) and E2E_PASSWORD.
 * Desktop only, serial. The Service it publishes is left behind for the test-data cleanup in docs/testing.md.
 */
const F = process.env.E2E_FREELANCER_EMAIL;
const C = process.env.E2E_CLIENT_EMAIL;
const PW = process.env.E2E_PASSWORD;

test.describe.configure({ mode: "serial" });
test.skip(!F || !C || !PW, "guided request e2e credentials not set");
test.skip(({ isMobile }) => isMobile, "desktop only");

const stamp = Date.now().toString(36);
const SERVICE = `Guided request logo ${stamp}`;
const tag = `(${stamp})`;
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

async function signIn(browser: Browser, email: string): Promise<Page> {
  const page = await (await browser.newContext()).newPage();
  await page.goto("/en/sign-in");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password").fill(PW!);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/en\/dashboard/);
  return page;
}

let serviceUrl = "";

test("a new Service shows no invented trust numbers", async ({ browser }) => {
  test.setTimeout(90_000);
  const freelancer = await signIn(browser, F!);
  await freelancer.goto("/en/dashboard/services/new");
  await freelancer.getByLabel("Title").fill(SERVICE);
  await freelancer.getByLabel("Category").selectOption("design");
  await freelancer.getByLabel("Description").fill("Clear logos in Kurdish and English for cafés, shops and clinics in Erbil.");
  await freelancer.getByText("Kurdish (Sorani)").click();
  await freelancer.locator("#basic_title").fill("Logo");
  await freelancer.locator("#basic_price").fill("150000");
  await freelancer.locator("#basic_deliveryDays").fill("5");
  await freelancer.getByRole("button", { name: "Publish" }).click();
  await expect(freelancer.getByText("Published. It's now visible to everyone.")).toBeVisible();

  const page = await (await browser.newContext()).newPage();
  await page.goto(`/en/services?q=${encodeURIComponent(stamp)}`);
  await page.getByRole("link", { name: SERVICE }).click();
  await page.waitForURL(/\/services\/[0-9a-f-]{36}$/);
  serviceUrl = page.url();
  const facts = page.getByRole("region", { name: "About this freelancer" });
  await expect(facts.getByText(/^Member since /)).toBeVisible();
  await expect(facts.getByText("No reviews yet.")).toBeVisible();
  await expect(facts.getByText(/Completed Engagements with a review/)).toHaveCount(0);
  await expect(facts.getByText("Kurdish (Sorani)")).toBeVisible();
  await expect(page.getByText("Payment is between you and the freelancer. PixelJobs does not guarantee it.")).toBeVisible();
  const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
  expect(results.violations.filter((v) => v.impact === "serious" || v.impact === "critical")).toEqual([]);
});

test("guided request: steps, validation, review, and the same Service request arrives", async ({ browser }) => {
  test.setTimeout(90_000);
  const client = await signIn(browser, C!);
  await client.goto(serviceUrl);
  await expect(client.getByText("Step 1 of 3")).toBeVisible();

  // Step 1 refuses a too-short need and stays put.
  await client.getByRole("button", { name: "Next" }).click();
  await expect(client.locator("#message-error")).toBeVisible();
  await expect(client.getByText("Step 1 of 3")).toBeVisible();
  await client.getByLabel("Message to the freelancer").fill(`We are opening a café in Ankawa and need a logo in two languages ${tag}.`);
  await client.getByRole("button", { name: "Next" }).click();

  // Step 2: a past deadline and a junk budget are refused by the server, which returns to the step.
  await expect(client.getByText("Step 2 of 3")).toBeVisible();
  await expect(client.getByRole("heading", { name: "Deadline and budget" })).toBeFocused();
  await client.getByLabel("Deadline").fill("2020-01-01");
  await client.getByLabel("Your budget (IQD)").fill("abc");
  await client.getByRole("button", { name: "Next" }).click();
  await expect(client.getByText("Step 3 of 3")).toBeVisible();
  const axe = await new AxeBuilder({ page: client }).withTags(AXE_TAGS).analyze();
  expect(axe.violations.filter((v) => v.impact === "serious" || v.impact === "critical")).toEqual([]);
  await client.getByRole("button", { name: "Request this package" }).click();
  await expect(client.getByText("Step 2 of 3")).toBeVisible();
  await expect(client.locator("#deadline-error")).toBeVisible();
  await expect(client.locator("#budget-error")).toBeVisible();
  // Nothing typed was lost.
  await client.getByRole("button", { name: "Back" }).click();
  await expect(client.getByLabel("Message to the freelancer")).toHaveValue(new RegExp(stamp));
  await client.getByRole("button", { name: "Next" }).click();

  // Fix step 2 with Arabic-Indic digits, review, send.
  const future = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10);
  await client.getByLabel("Deadline").fill(future);
  await client.getByLabel("Your budget (IQD)").fill("٢٥٠٬٠٠٠");
  await client.getByRole("button", { name: "Next" }).click();
  await expect(client.getByRole("heading", { name: "Check your request" }).or(client.getByRole("heading", { name: "Review and send" }))).toBeVisible();
  await expect(client.getByText(future)).toBeVisible();
  await client.getByRole("button", { name: "Request this package" }).click();
  await expect(client.getByText("Request sent.")).toBeVisible();

  // The freelancer receives one ordinary Service request with the answers in its message.
  const freelancer = await signIn(browser, F!);
  await freelancer.goto("/en/dashboard/requests");
  const request = freelancer.locator("li").filter({ hasText: `(${stamp})` });
  await expect(request).toHaveCount(1);
  await expect(request.getByText(`Deadline: ${future}`)).toBeVisible();
  await expect(request.getByText("Budget: 250,000 IQD")).toBeVisible();
  await expect(request.getByRole("button", { name: "Accept" })).toBeVisible();
});

test("a request with only a need is still a normal Service request", async ({ browser }) => {
  test.setTimeout(60_000);
  const client = await signIn(browser, C!);
  await client.goto(serviceUrl);
  await client.getByLabel("Message to the freelancer").fill(`Only a need, no deadline and no budget given here ${tag}.`);
  await client.getByRole("button", { name: "Next" }).click();
  await client.getByRole("button", { name: "Next" }).click();
  await expect(client.getByText("Not given")).toHaveCount(2);
  await client.getByRole("button", { name: "Request this package" }).click();
  await expect(client.getByText("Request sent.")).toBeVisible();
  const freelancer = await signIn(browser, F!);
  await freelancer.goto("/en/dashboard/requests");
  const request = freelancer.locator("li").filter({ hasText: "Only a need, no deadline" });
  await expect(request).toHaveCount(1);
  await expect(request.getByText(/Deadline:|Budget:/)).toHaveCount(0);
});

for (const lang of ["ar", "ckb", "kmr"] as const) {
  test(`Service page and guided form in ${lang}: no overflow, no serious axe violations`, async ({ browser }) => {
    test.setTimeout(60_000);
    const client = await signIn(browser, C!);
    await client.goto(serviceUrl.replace("/en/", `/${lang}/`));
    await expect(client.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(client.getByRole("region", { name: /\S/ }).first()).toBeVisible();
    for (const step of [1, 2, 3]) {
      if (step === 1) await client.locator("#message").fill(`نص تجريبي طويل بما يكفي للانتقال ${tag}.`);
      if (step > 1) await client.locator("form button[type=button]").last().click();
      const overflow = await client.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
      expect(overflow).toBe(false);
      const results = await new AxeBuilder({ page: client }).withTags(AXE_TAGS).analyze();
      expect(results.violations.filter((v) => v.impact === "serious" || v.impact === "critical")).toEqual([]);
    }
  });
}
