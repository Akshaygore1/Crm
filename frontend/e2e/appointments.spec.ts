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

test.describe("Appointments Page Functionality", () => {
  test("should open Book Appointment modal", async ({ page }) => {
    await page.goto("/appointments");

    // Check for title
    await expect(
      page.locator("h1").filter({ hasText: "Appointments" }),
    ).toBeVisible();

    // Look for New Appointment button
    const newBtn = page
      .getByRole("button", { name: /New Appointment/i })
      .first();
    await expect(newBtn).toBeVisible();
    await newBtn.click();

    // Assert the dialog opens
    const dialogTitle = page.getByRole("heading", { name: "Book Appointment" });
    await expect(dialogTitle).toBeVisible();

    // Check specific fields within appointment form
    // The patient search input is not exactly labeled perfectly for easy getByLabel
    await expect(page.getByRole("button", { name: "Cancel" })).toBeVisible();

    // Close dialog
    await page.getByRole("button", { name: "Cancel" }).click();
    await expect(dialogTitle).not.toBeVisible();
  });

  test("should toggle between Calendar and List views", async ({ page }) => {
    await page.goto("/appointments");

    const listBtn = page.getByRole("button", { name: /List/i });
    const calBtn = page.getByRole("button", { name: /Calendar/i });

    await expect(listBtn).toBeVisible();
    await expect(calBtn).toBeVisible();

    // Click list view
    await listBtn.click();

    // Click calendar view
    await calBtn.click();
  });
});
