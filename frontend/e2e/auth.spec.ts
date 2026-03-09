import { test, expect } from "@playwright/test";

test.describe("Authentication Flows", () => {
  test("should display login form and show validation errors on submit", async ({
    page,
  }) => {
    await page.goto("/login");

    // Check header
    await expect(page.getByText("Welcome back")).toBeVisible();

    // Check inputs
    const emailInput = page.getByLabel("Email");
    const passwordInput = page.getByLabel(/Password/i);

    await expect(emailInput).toBeVisible();
    await expect(passwordInput).toBeVisible();

    // Submit empty form and check validation
    await page.getByRole("button", { name: "Sign in" }).click();

    // Validation messages
    await expect(page.getByText("Invalid email address")).toBeVisible();
    await expect(
      page.getByText("Password must be at least 6 characters"),
    ).toBeVisible();
  });

  test("should navigate to register page from login", async ({ page }) => {
    await page.goto("/login");

    await page.click("text=Create account");
    await expect(page).toHaveURL(/.*\/register/);
  });
});
