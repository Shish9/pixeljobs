import { expect, test, type Browser, type Page } from "@playwright/test";

/**
 * Granting and revoking the moderator role (#24) with E2E_ADMIN_EMAIL (holds the "admin" role), E2E_MODERATOR_EMAIL
 * (holds "moderator") and E2E_MEMBER_EMAIL (an ordinary Member, username e2e.member), all with E2E_PASSWORD.
 * Covers: a moderator sees no role controls -> the admin sees them for others but not on their own row -> the admin
 * grants the role (badge and button change) -> the moderation log records it -> the admin revokes it -> logged again.
 * The database rules behind it (who may grant, no self-revoke, logging) are in supabase/tests/rls_staff_roles.sql.
 */
const A = process.env.E2E_ADMIN_EMAIL;
const M = process.env.E2E_MODERATOR_EMAIL;
const U = process.env.E2E_MEMBER_EMAIL;
const PW = process.env.E2E_PASSWORD;

test.describe.configure({ mode: "serial" });
test.skip(!A || !M || !U || !PW, "staff role e2e credentials not set");
test.skip(({ isMobile }) => isMobile, "desktop only");

async function signIn(browser: Browser, email: string): Promise<Page> {
  const page = await (await browser.newContext()).newPage();
  await page.goto("/en/sign-in");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password").fill(PW!);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/en\/dashboard/);
  return page;
}

const row = (page: Page, username: string) => page.getByRole("listitem").filter({ hasText: `@${username}` });

test("moderator role: only admins see the controls; grant and revoke are logged", async ({ browser }) => {
  test.setTimeout(120_000);

  // A moderator sees the user list but no role controls anywhere.
  const mod = await signIn(browser, M!);
  await mod.goto("/en/admin/users?q=e2e");
  await expect(row(mod, "e2e.member")).toBeVisible();
  await expect(mod.getByRole("button", { name: "Make moderator" })).toHaveCount(0);
  await expect(mod.getByRole("button", { name: "Remove moderator" })).toHaveCount(0);

  // The admin sees them for other people, but not on their own row.
  const admin = await signIn(browser, A!);
  await admin.goto("/en/admin/users?q=e2e");
  await expect(row(admin, "e2e.member").getByRole("button", { name: "Make moderator" })).toBeVisible();
  await expect(row(admin, "e2e.moderator").getByRole("button", { name: "Remove moderator" })).toBeVisible();
  await expect(row(admin, "e2e.moderator").getByText("Moderator", { exact: true })).toBeVisible();
  await expect(row(admin, "e2e.admin")).toBeVisible();
  await expect(row(admin, "e2e.admin").getByText("Admin", { exact: true })).toBeVisible();
  await expect(row(admin, "e2e.admin").getByRole("button")).toHaveCount(0);

  // Grant: the badge and the button change.
  await row(admin, "e2e.member").getByRole("button", { name: "Make moderator" }).click();
  await expect(row(admin, "e2e.member").getByText("Moderator", { exact: true })).toBeVisible();
  await expect(row(admin, "e2e.member").getByRole("button", { name: "Remove moderator" })).toBeVisible();

  // The log names the action, the person and who did it.
  await admin.goto("/en/admin/log");
  const grant = admin.getByRole("listitem").filter({ hasText: "Made a moderator" }).first();
  await expect(grant).toBeVisible();
  await expect(grant).toContainText("E2E Admin");
  await expect(admin.getByText(/trust\.|admin\.|\bact_/)).toHaveCount(0);   // no raw dictionary keys

  // Revoke: back to a plain Member, and logged.
  await admin.goto("/en/admin/users?q=e2e");
  await row(admin, "e2e.member").getByRole("button", { name: "Remove moderator" }).click();
  await expect(row(admin, "e2e.member").getByRole("button", { name: "Make moderator" })).toBeVisible();
  await expect(row(admin, "e2e.member").getByText("Moderator", { exact: true })).toHaveCount(0);
  await admin.goto("/en/admin/log");
  await expect(admin.getByRole("listitem").filter({ hasText: "Removed a moderator" }).first()).toBeVisible();
});
