import { expect, test, type Page } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Username").fill("tester");
  await page.getByLabel("Password").fill("test-password");
  await page.getByRole("button", { name: /sign in/i }).click();
  await expect(page).toHaveURL(/\/$/);
  await page.getByRole("button", { name: "Change language" }).click();
});

/** The module's sidebar: always shown from 1024px up (Tailwind's lg), a drawer behind the menu button below. */
async function moduleNav(page: Page, moduleName: string) {
  if ((page.viewportSize()?.width ?? 0) < 1024) {
    await page.getByRole("button", { name: "Open menu" }).click();
  }
  return page.getByRole("navigation", { name: moduleName, exact: true });
}

test("opens each module on its own from the launcher", async ({ page }) => {
  await expect(page.getByRole("heading", { name: "Choose a module" })).toBeVisible();
  await expect(page.getByTestId("module-tile")).toHaveCount(2);

  await page.getByRole("link", { name: "Fitness", exact: true }).click();
  await expect(page).toHaveURL(/\/fitness$/);
  let nav = await moduleNav(page, "Fitness");
  await expect(nav.getByRole("link")).toHaveText(["Overview", "Plans", "Exercises", "History", "Progress"]);

  // Back to the launcher, then into finance, whose sidebar knows nothing of fitness.
  await page.getByRole("link", { name: "All modules" }).click();
  await expect(page).toHaveURL(/\/$/);
  await page.getByRole("link", { name: "Finance", exact: true }).click();
  await expect(page).toHaveURL(/\/finance$/);
  await expect(page.getByRole("heading", { name: "Overview", level: 1 })).toBeVisible();
  nav = await moduleNav(page, "Finance");
  await expect(nav.getByRole("link")).toHaveText([
    "Overview",
    "Expenses",
    "Reports",
    "Obligations",
    "Accounts",
    "Categories",
    "Import",
  ]);
});

test("searches the pages of every module", async ({ page }) => {
  await page.keyboard.press("ControlOrMeta+k");
  await page.getByRole("combobox", { name: "Search pages" }).fill("plans");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/fitness\/plans$/);
  await expect(page.getByRole("heading", { name: "Plans", level: 1 })).toBeVisible();
});

test("sends the old top-level finance addresses to their new place", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/finance$/);
  await page.goto("/expenses#new-entry");
  await expect(page).toHaveURL(/\/finance\/expenses#new-entry$/);
});
