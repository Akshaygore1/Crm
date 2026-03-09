import { test, expect } from "@playwright/test";

test.describe("Dashboard Protected Routes", () => {
  test("should redirect unauthenticated users to landing or login", async ({
    page,
  }) => {
    // Attempt to access a protected route
    await page.goto("/dashboard");

    // Depending on routing logic, it should either redirect to /login or / showing AccessDenied
    await expect(page).toHaveURL(/.*\/login.*/);
  });

  test("should redirect unauthenticated users trying to access patients", async ({
    page,
  }) => {
    await page.goto("/patients");

    await expect(page).toHaveURL(/.*\/login.*/);
  });
});
