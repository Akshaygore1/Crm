import { test, expect } from "@playwright/test";

test.describe("Authenticated Protected Routes", () => {
  // We can use a test.beforeEach to set up local storage with a mock user
  test.beforeEach(async ({ page }) => {
    // Go to a page first so we have an origin to set localStorage on
    await page.goto("/");

    // Evaluate in the page context to set localStorage
    await page.evaluate(() => {
      const mockState = {
        state: {
          user: {
            id: "mock-admin-id",
            name: "Mock Admin",
            email: "admin@example.com",
            role: "admin",
            departmentId: "mock-dept-id",
            permissions: [],
          },
          accessToken: "mock-access-token",
          refreshToken: "mock-refresh-token",
        },
        version: 0,
      };

      localStorage.setItem("auth-storage", JSON.stringify(mockState));
    });
  });

  const adminRoutes = [
    { path: "/dashboard", title: "Dashboard" },
    { path: "/patients", title: "Patients" },
    { path: "/appointments", title: "Appointments" },
    { path: "/treatments", title: "Treatments" },
    { path: "/prescriptions", title: "Prescriptions" },
    { path: "/medicines", title: "Medicines" },
    { path: "/invoices", title: "Invoices" },
    { path: "/staff", title: "Staff" },
    { path: "/departments", title: "Departments" },
    { path: "/reports", title: "Reports" },
  ];

  for (const route of adminRoutes) {
    test(`Admin should be able to access ${route.path}`, async ({ page }) => {
      await page.goto(route.path);

      // Ensure the URL matches the intended route (no redirects to login or access-denied)
      await expect(page).toHaveURL(new RegExp(`.*${route.path}.*`));

      // Check if the sidebar navigation contains the page header/title, typically rendered for protected routes
      // The App layout has a sidebar with links, and typically a header with the title or some content
      // We'll just verify the page loads successfully without a "Welcome back" (login page indicator)
      await expect(page.getByText("Welcome back")).not.toBeVisible();

      // Optionally we could check for an h1 or h2 matching the route title, assuming the UI implements it
      // Let's check that the main container is visible
      await expect(page.locator("main")).toBeVisible();
    });
  }
});
