import { test, expect } from "@playwright/test";

// Common setup to mock an authenticated admin user
test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => {
    localStorage.setItem(
      "auth-storage",
      JSON.stringify({
        state: {
          user: { id: "admin", role: "admin" },
          accessToken: "token",
        },
        version: 0,
      }),
    );
  });
});

test.describe("Patients Page Functionality", () => {
  test("should open Add Patient modal", async ({ page }) => {
    await page.goto("/patients");

    // Ensure the page loaded
    await expect(
      page.locator("h1").filter({ hasText: "Patients" }),
    ).toBeVisible();

    // The page initially shows "No patients found" or a table. We look for the "Add Patient" button
    const addBtn = page.getByRole("button", { name: /Add Patient/i }).first();
    await expect(addBtn).toBeVisible();
    await addBtn.click();

    // Verify dialog opens
    const dialogTitle = page.getByRole("heading", { name: "Add New Patient" });
    await expect(dialogTitle).toBeVisible();

    // Verify form fields exist
    await expect(page.getByLabel(/Full Name/)).toBeVisible();
    await expect(page.getByLabel(/Email/)).toBeVisible();
    await expect(
      page.getByRole("textbox", { name: "Phone *", exact: true }),
    ).toBeVisible();

    // Close modal
    await page.getByRole("button", { name: "Cancel" }).click();
    await expect(dialogTitle).not.toBeVisible();
  });

  test("should allow typing in the search block", async ({ page }) => {
    await page.goto("/patients");

    // Select the search input
    const searchInput = page.getByPlaceholder(/Search patients/i);
    await expect(searchInput).toBeVisible();

    await searchInput.fill("John Doe");
    await expect(searchInput).toHaveValue("John Doe");
  });
});
