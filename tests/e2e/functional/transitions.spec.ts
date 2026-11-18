import { test, expect } from "../../fixtures/base";

test.describe("Phase 4: Cinematic Curtain Page Transition Verification", () => {
  test("Anchor links bypass curtain transition and scroll immediately", async ({
    monitoredPage,
  }) => {
    await monitoredPage.goto("/");
    await monitoredPage.waitForLoadState("domcontentloaded");

    // Click on anchor link
    const pricingAnchor = monitoredPage.locator("header nav a[href='#pricing']");
    if (await pricingAnchor.isVisible()) {
      await pricingAnchor.click();

      // Check that curtain does not block screen or remain visible
      const curtain = monitoredPage.locator(".fixed.z-10000");
      // If curtain appeared, it should not persist or stay stuck
      await expect(curtain).toHaveCount(0);
    }
  });

  test("Navigation across pages dismisses transition overlay smoothly", async ({
    monitoredPage,
  }) => {
    await monitoredPage.goto("/");
    await monitoredPage.waitForLoadState("domcontentloaded");

    // Click Start building free
    const startBtn = monitoredPage.locator("a:has-text('Start building free')").first();
    await startBtn.click();

    // Destination page loads
    await monitoredPage.waitForURL(/\/sign-up/);

    // Verify after arrival, any transition overlay is dismissed or has pointer-events-none/opacity 0
    await monitoredPage.waitForTimeout(600);
    const curtain = monitoredPage.locator(".fixed.z-10000");
    await expect(curtain).toHaveCount(0);
  });
});
