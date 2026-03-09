import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => {
    localStorage.setItem(
      "auth-storage",
      JSON.stringify({
        state: { user: { id: "admin", role: "admin" }, accessToken: "token" },
        version: 0,
      }),
    );
  });
});

test.describe("Departments Page Functionality", () => {
  test("should open Add Department modal", async ({ page }) => {
    await page.goto("/departments");

    // Check header
    await expect(
      page.locator("h1").filter({ hasText: "Departments" }),
    ).toBeVisible();

    // Look for Add/Create Department button
    const addBtn = page
      .getByRole("button", { name: /Department/i })
      .filter({ hasText: /(Add|Create)/ })
      .first();
    await expect(addBtn).toBeVisible();
    await addBtn.click();

    // Check for the modal title
    const dialogTitle = page.getByRole("heading", {
      name: "Add New Department",
    });
    await expect(dialogTitle).toBeVisible();

    // Verify fields
    await expect(page.getByLabel(/Department Name/i)).toBeVisible();
    await expect(page.getByLabel(/Description/i)).toBeVisible();

    // Ensure buttons exist and cancel closes it
    const cancelBtn = page.getByRole("button", { name: "Cancel" });
    await expect(cancelBtn).toBeVisible();
    await cancelBtn.click();
    await expect(dialogTitle).not.toBeVisible();
  });
});
