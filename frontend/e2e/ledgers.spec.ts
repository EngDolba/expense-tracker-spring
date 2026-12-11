import { expect, test } from "@playwright/test";
import ExcelJS from "exceljs";

test.beforeEach(async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Username").fill("tester");
  await page.getByLabel("Password").fill("test-password");
  await page.getByRole("button", { name: /sign in/i }).click();
  // Signing in opens the module launcher.
  await expect(page).toHaveURL(/\/$/);
});

test("creates independent expense, obligation, and account records", async ({
  page,
}, testInfo) => {
  const suffix = `${testInfo.project.name}-${Date.now()}`;

  await page.goto("/finance/categories");
  await page.getByText("ახალი კატეგორია").click();
  await page.getByLabel("სახელი", { exact: true }).fill(`E2E Category ${suffix}`);
  await page.getByRole("button", { name: "დამატება" }).click();
  await expect(page.getByRole("cell", { name: `E2E Category ${suffix}`, exact: true })).toBeVisible();
  // The pencil opens just that row; saving closes it again.
  await page.getByRole("button", { name: `რედაქტირება: E2E Category ${suffix}` }).click();
  await page.getByLabel("სახელი", { exact: true }).last().fill(`E2E Renamed ${suffix}`);
  await page.getByRole("button", { name: "შენახვა" }).click();
  await expect(page.getByRole("cell", { name: `E2E Renamed ${suffix}`, exact: true })).toBeVisible();

  await page.goto("/finance/expenses");
  await page.getByLabel("თანხა").first().fill("12.50");
  await page.getByLabel("მიმღები").fill(`E2E Merchant ${suffix}`);
  await page.getByRole("button", { name: "დამატება" }).first().click();
  await expect(page.getByText(`E2E Merchant ${suffix}`)).toBeVisible();

  await page.goto("/finance/obligations");
  await page.getByText("მხარის დამატება").click();
  await page
    .getByLabel("სახელი", { exact: true })
    .fill(`E2E Company ${suffix}`);
  await page.getByRole("button", { name: "დამატება" }).last().click();
  await expect(
    page.locator("strong").filter({ hasText: `E2E Company ${suffix}` }),
  ).toBeVisible();

  await page.goto("/finance/accounts");
  await page.getByLabel("სახელი").fill(`E2E Checking ${suffix}`);
  await page.getByLabel("საწყისი ნაშთი").fill("500");
  await page.getByRole("button", { name: "დამატება" }).first().click();
  await expect(
    page.getByRole("heading", { name: `E2E Checking ${suffix}` }),
  ).toBeVisible();
});

test("previews and commits an XLDR-style workbook", async ({ page }, testInfo) => {
  const suffix = `${testInfo.project.name}-${Date.now()}`;
  const workbook = new ExcelJS.Workbook();
  const entries = workbook.addWorksheet("ჩანაწერები");
  entries.addRow([
    "კოდი",
    "ზეკატეგორია",
    "კატეგორია",
    "ქვეკატეგორია",
    "რაოდენობა",
    "შენიშვნა",
    "თარიღი",
    "მიმღები",
    "სპეცკატეგორია",
  ]);
  entries.addRow([
    `E2E-${suffix}`,
    "",
    "",
    "",
    -18.5,
    suffix,
    new Date("2026-06-14T00:00:00Z"),
    `Imported Merchant ${suffix}`,
    "e2e",
  ]);
  const dictionary = workbook.addWorksheet("ლექსიკონი");
  dictionary.addRow(["კოდი", "ზეკატეგორია", "კატეგორია", "ქვეკატეგორია"]);
  dictionary.addRow([
    `E2E-${suffix}`,
    `E2E Root ${suffix}`,
    `E2E Child ${suffix}`,
    "",
  ]);
  const buffer = Buffer.from(await workbook.xlsx.writeBuffer());

  await page.goto("/finance/imports");
  await page.getByLabel("Excel ფაილი").setInputFiles({
    name: `e2e-${suffix}.xlsm`,
    mimeType: "application/vnd.ms-excel.sheet.macroEnabled.12",
    buffer,
  });
  await page.getByRole("button", { name: "წაკითხვა და გადახედვა" }).click();
  await expect(page.getByRole("heading", { name: `e2e-${suffix}.xlsm` })).toBeVisible();
  await page.getByRole("button", { name: "1 ჩანაწერის დადასტურება" }).click();
  await expect(page.getByText("იმპორტი დასრულებულია.")).toBeVisible();

  await page.goto("/finance/expenses");
  await expect(page.getByText(`Imported Merchant ${suffix}`)).toBeVisible();
  await page.goto("/finance");
  const branch = page.getByRole("button", { name: `Toggle E2E Root ${suffix}` });
  await expect(branch).toHaveAttribute("aria-expanded", "false");
  await expect(async () => {
    if ((await branch.getAttribute("aria-expanded")) !== "true") {
      await branch.click();
    }
    await expect(branch).toHaveAttribute("aria-expanded", "true", {
      timeout: 1_000,
    });
  }).toPass({ timeout: 10_000 });
});

test("reports a category's spending and keeps a budget on it", async ({ page }, testInfo) => {
  const category = `E2E Report ${testInfo.project.name}-${Date.now()}`;

  await page.goto("/finance/categories");
  await page.getByText("ახალი კატეგორია").click();
  await page.getByLabel("სახელი", { exact: true }).fill(category);
  await page.getByRole("button", { name: "დამატება" }).click();
  await expect(page.getByRole("cell", { name: category, exact: true })).toBeVisible();

  await page.goto("/finance/expenses");
  await page.getByLabel("თანხა").first().fill("40");
  await page.getByRole("combobox", { name: "კატეგორია" }).first().click();
  await page.getByRole("option", { name: category, exact: true }).click();
  await page.getByLabel("მიმღები").fill(`${category} shop`);
  await page.getByRole("button", { name: "დამატება" }).first().click();
  await expect(page.getByText(`${category} shop`)).toBeVisible();

  // The last three months are shown by default, so today's entry is in.
  await page.goto("/finance/reports");
  await page.getByRole("combobox", { name: "კატეგორია", exact: true }).selectOption({ label: category });
  await expect(page).toHaveURL(/category=/);
  await expect(page.getByRole("listitem").filter({ hasText: category }).first()).toContainText("100%");
  await expect(page.getByText("ამ ფილტრისთვის ბიუჯეტი არ არის")).toBeVisible();

  await page.getByText("ბიუჯეტის დაწესება ან შეცვლა").click();
  await page.getByRole("combobox", { name: "ზოგადი ბიუჯეტი" }).click();
  await page.getByRole("option", { name: category, exact: true }).click();
  await page.getByLabel("თვიური ლიმიტი").fill("50");
  await page.getByRole("button", { name: "შენახვა" }).click();

  const meter = page.getByRole("meter", { name: category });
  await expect(meter).toHaveAttribute("aria-valuenow", "40");
  await expect(page.getByText("ლიმიტს უახლოვდება")).toBeVisible();

  await page.getByRole("button", { name: `ბიუჯეტის წაშლა: ${category}` }).click();
  await expect(meter).toHaveCount(0);
  await expect(page.getByText("ამ ფილტრისთვის ბიუჯეტი არ არის")).toBeVisible();
});
