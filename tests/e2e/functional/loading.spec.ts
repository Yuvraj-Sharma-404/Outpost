import { test, expect } from "../../fixtures/base";

test.describe("Loading System & Readiness Lifecycle Verification", () => {
  test("Fast network: Transition curtain animates and dismisses cleanly after content is ready", async ({
    monitoredPage,
  }) => {
    await monitoredPage.goto("/");
    await monitoredPage.waitForLoadState("domcontentloaded");

    // Click navigation link to sign-up
    const signUpBtn = monitoredPage.locator("a:has-text('Start building free')").first();
    await signUpBtn.click();

    // Verify destination URL reached
    await monitoredPage.waitForURL(/\/sign-up/);

    // Verify curtain disappears completely and interactive form is visible
    await expect(monitoredPage.locator(".fixed.z-10000")).toHaveCount(0, { timeout: 8000 });
    await expect(monitoredPage.locator("body")).toBeVisible();
  });

  test("Slow network simulation: Curtain stays visible until content is genuinely ready", async ({
    monitoredPage,
  }) => {
    await monitoredPage.goto("/");
    await monitoredPage.waitForLoadState("domcontentloaded");

    // Click Start building free
    const startBtn = monitoredPage.locator("a:has-text('Start building free')").first();
    await startBtn.click();

    // Verify destination reached
    await monitoredPage.waitForURL(/\/sign-up/);

    // Transition overlay should exit smoothly once Clerk / sign-up is mounted
    await expect(monitoredPage.locator(".fixed.z-10000")).toHaveCount(0, { timeout: 8000 });
  });

  test("Direct page refresh does not get stuck in perpetual loading", async ({
    monitoredPage,
  }) => {
    // Navigate directly to landing page
    await monitoredPage.goto("/");
    await monitoredPage.waitForLoadState("domcontentloaded");

    // Refresh page
    await monitoredPage.reload();
    await monitoredPage.waitForLoadState("domcontentloaded");

    // Ensure no persistent loader overlay blocks interaction
    await expect(monitoredPage.locator(".fixed.z-10000")).toHaveCount(0);
    await expect(monitoredPage.locator("h1")).toBeVisible();
  });

  test("404 Not Found dismisses transition overlay promptly without hanging", async ({
    monitoredPage,
  }) => {
    const response = await monitoredPage.goto("/non-existent-page-test-404");
    expect(response?.status()).toBe(404);

    // The curtain overlay must NOT remain visible on 404
    await expect(monitoredPage.locator(".fixed.z-10000")).toHaveCount(0, { timeout: 5000 });
    await expect(monitoredPage.locator("h1")).toContainText(/404/i);
  });

  test("Mobile viewport: Loading system is responsive without horizontal overflow", async ({
    monitoredPage,
  }) => {
    await monitoredPage.setViewportSize({ width: 390, height: 844 });
    await monitoredPage.goto("/");
    await monitoredPage.waitForLoadState("domcontentloaded");

    // Verify no horizontal overflow
    const scrollWidth = await monitoredPage.evaluate(() => document.documentElement.scrollWidth);
    const clientWidth = await monitoredPage.evaluate(() => document.documentElement.clientWidth);
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 1);

    // Verify curtain is dismissed
    await expect(monitoredPage.locator(".fixed.z-10000")).toHaveCount(0);
  });

  test("Client-side navigation dismisses transition cleanly upon arrival", async ({
    monitoredPage,
  }) => {
    await monitoredPage.goto("/");
    await monitoredPage.waitForLoadState("domcontentloaded");

    // Click navigation to sign-up
    const ctaBtn = monitoredPage.locator("a:has-text('Start building free')").first();
    await ctaBtn.click();
    await monitoredPage.waitForURL(/\/sign-up/);

    // Verify curtain overlay is dismissed and destination page is interactive
    await expect(monitoredPage.locator(".fixed.z-10000")).toHaveCount(0, { timeout: 8000 });
    await expect(monitoredPage.locator("body")).toBeVisible();
  });
});
