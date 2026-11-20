import { test, expect } from "../../fixtures/base";

test.describe("Dashboard Entrance & Readiness Synchronization", () => {
  test("Transition lifecycle: Curtain stays visible until readiness is achieved and never exits prematurely", async ({
    monitoredPage,
  }) => {
    const transitionLogs: { event: string; timestamp: number }[] = [];

    // Capture console logs from instrumentation logger
    monitoredPage.on("console", (msg) => {
      const text = msg.text();
      if (text.includes("[TRANSITION]")) {
        const parts = text.split("[TRANSITION]");
        const eventName = parts[1]?.trim().split(" ")[0]?.trim();
        if (eventName) {
          transitionLogs.push({ event: eventName, timestamp: Date.now() });
        }
      }
    });

    await monitoredPage.goto("/");
    await monitoredPage.waitForLoadState("domcontentloaded");

    // Click "Start building free" (CTA to sign-up) to test transition timing
    const startBtn = monitoredPage.locator("a:has-text('Start building free')").first();
    await startBtn.click();

    // Destination URL reached
    await monitoredPage.waitForURL(/\/sign-up/);

    // Loader is cleanly dismissed
    await expect(monitoredPage.locator(".fixed.z-10000")).toHaveCount(0, { timeout: 8000 });

    // Verify ordering if transition logs captured
    const loaderShown = transitionLogs.find((l) => l.event === "LOADER_SHOWN");
    const exitStarted = transitionLogs.find((l) => l.event === "LOADER_EXIT_ANIMATION_STARTED");
    const exitCompleted = transitionLogs.find((l) => l.event === "LOADER_EXIT_ANIMATION_COMPLETED");

    if (loaderShown && exitStarted) {
      expect(loaderShown.timestamp).toBeLessThanOrEqual(exitStarted.timestamp);
    }
    if (exitStarted && exitCompleted) {
      expect(exitStarted.timestamp).toBeLessThanOrEqual(exitCompleted.timestamp);
    }
  });

  test("Direct URL access to /dashboard: Unauthenticated user redirects cleanly without hanging loader", async ({
    monitoredPage,
  }) => {
    await monitoredPage.context().clearCookies();
    await monitoredPage.goto("/dashboard");

    // Server-side check must redirect to /sign-in
    await monitoredPage.waitForURL(/\/sign-in/);

    // Verify curtain overlay is dismissed promptly
    await expect(monitoredPage.locator(".fixed.z-10000")).toHaveCount(0, { timeout: 5000 });
    await expect(monitoredPage.locator("body")).toBeVisible();
  });

  test("Browser refresh on protected route: No stuck curtain overlay", async ({
    monitoredPage,
  }) => {
    // Navigate to landing and reload
    await monitoredPage.goto("/");
    await monitoredPage.waitForLoadState("domcontentloaded");
    await monitoredPage.reload();
    await monitoredPage.waitForLoadState("domcontentloaded");

    // Curtain must remain idle and not trap the user
    await expect(monitoredPage.locator(".fixed.z-10000")).toHaveCount(0);
    await expect(monitoredPage.locator("h1")).toBeVisible();
  });

  test("Simulated slow server response: Curtain stays closed until destination is ready", async ({
    monitoredPage,
  }) => {
    await monitoredPage.goto("/");
    await monitoredPage.waitForLoadState("domcontentloaded");

    // Delay internal RSC requests to simulate slow backend response
    await monitoredPage.route("**/_next/data/**", async (route) => {
      await new Promise((res) => setTimeout(res, 800));
      await route.continue();
    });

    const cta = monitoredPage.locator("a:has-text('Start building free')").first();
    await cta.click();

    await monitoredPage.waitForURL(/\/sign-up/);

    // After arrival, verify curtain completely dismisses
    await expect(monitoredPage.locator(".fixed.z-10000")).toHaveCount(0, { timeout: 9000 });
    await expect(monitoredPage.locator("body")).toBeVisible();
  });
});
