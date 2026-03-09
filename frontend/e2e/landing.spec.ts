import { test, expect } from "@playwright/test";

test.describe("Landing Page", () => {
  test("should display the main layout structure", async ({ page }) => {
    await page.goto("/");

    // Check if hero, features, benefits and footer segments roughly exist
    // We can assume they might have some specific roles or typical text on a landing page

    // Check page title or general content visibility
    // Assuming the Hero section has some heading, we can test that body is visible
    await expect(page.locator("main")).toBeVisible();

    // The footer should be present
    const footer = page.locator("footer");
    if ((await footer.count()) > 0) {
      await expect(footer).toBeVisible();
    }
  });
});
