import { test, expect } from "../../fixtures/base";

test.describe("Phase 4: Navigation, Anchor Links & Browser Flow Testing", () => {
  test("Header navigation anchor links scroll to sections smoothly", async ({
    monitoredPage,
  }) => {
    await monitoredPage.goto("/");
    await monitoredPage.waitForLoadState("domcontentloaded");

    // How it works anchor
    const howItWorksLink = monitoredPage.locator("header nav a[href='#how-it-works']");
    if (await howItWorksLink.isVisible()) {
      await howItWorksLink.click();
      await expect(monitoredPage.locator("#how-it-works")).toBeInViewport({ timeout: 5000 });
    }

    // Pricing anchor
    const pricingLink = monitoredPage.locator("header nav a[href='#pricing']");
    if (await pricingLink.isVisible()) {
      await pricingLink.click();
      await expect(monitoredPage.locator("#pricing")).toBeInViewport({ timeout: 5000 });
    }
  });

  test("CTA 'Start building free' navigates to /sign-up", async ({
    monitoredPage,
  }) => {
    await monitoredPage.goto("/");
    const startBuildingBtn = monitoredPage.locator("a:has-text('Start building free')").first();
    await expect(startBuildingBtn).toBeVisible();

    await startBuildingBtn.click();
    await monitoredPage.waitForURL(/\/sign-up/);
    expect(monitoredPage.url()).toContain("sign-up");
  });

  test("Browser back and forward navigation operates correctly without blank screen", async ({
    monitoredPage,
    pageErrors,
  }) => {
    await monitoredPage.goto("/");
    await expect(monitoredPage.locator("h1")).toBeVisible();

    // Navigate to /sign-in
    await monitoredPage.goto("/sign-in");
    await expect(monitoredPage).toHaveURL(/\/sign-in/);

    // Press Back
    await monitoredPage.goBack();
    await expect(monitoredPage).toHaveURL(/\/$/);
    await expect(monitoredPage.locator("h1")).toBeVisible();

    // Press Forward
    await monitoredPage.goForward();
    await expect(monitoredPage).toHaveURL(/\/sign-in/);

    expect(pageErrors).toEqual([]);
  });

  test("Logo link points to root '/' or '/dashboard'", async ({ monitoredPage }) => {
    await monitoredPage.goto("/");
    const logoLink = monitoredPage.locator("header a").first();
    await expect(logoLink).toBeVisible();
    const href = await logoLink.getAttribute("href");
    expect(href === "/" || href === "/dashboard").toBe(true);
  });
});
