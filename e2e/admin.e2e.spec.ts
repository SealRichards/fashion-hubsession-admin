import { expect, test } from "@playwright/test";

test.describe("Fashion Hubsession Admin E2E", () => {
  test("renders admin login page with brand identity and credentials form", async ({
    page,
  }) => {
    await page.goto("/login");
    await expect(
      page.getByText("Fashion Hubsession", { exact: true }),
    ).toBeVisible();
    await expect(page.getByLabel("Email Address")).toBeVisible();
    await expect(page.getByLabel("Password", { exact: true })).toBeVisible();
  });

  test("renders 404 page for unknown routes", async ({ page }) => {
    await page.goto("/non-existent-admin-route");
    await expect(page.getByText("404")).toBeVisible();
    await expect(page.getByText("Page Not Found")).toBeVisible();
  });
});

