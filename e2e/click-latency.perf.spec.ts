import { expect, test } from "@playwright/test";

test("login page interactive latency is under 1500ms", async ({ page }) => {
  const start = Date.now();
  await page.goto("/login");
  await page.getByLabel("Email Address").fill(
    process.env.E2E_ADMIN_EMAIL || "fashionhubsessionfh@gmail.com",
  );
  const elapsed = Date.now() - start;
  expect(elapsed).toBeLessThan(1500);
});

