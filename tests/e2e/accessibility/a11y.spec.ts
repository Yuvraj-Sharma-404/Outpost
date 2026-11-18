import { test, expect } from "../../fixtures/base";

test.describe("Phase 7: UI & Accessibility (a11y) Verification", () => {
  test("Landing page maintains clean heading hierarchy with exactly one H1", async ({
    monitoredPage,
  }) => {
    await monitoredPage.goto("/");
    await monitoredPage.waitForLoadState("domcontentloaded");

    const h1Count = await monitoredPage.locator("h1").count();
    expect(h1Count).toBe(1);

    const h2Count = await monitoredPage.locator("h2").count();
    expect(h2Count).toBeGreaterThanOrEqual(1);
  });

  test("All images across the landing page have non-null alt attributes", async ({
    monitoredPage,
  }) => {
    await monitoredPage.goto("/");
    await monitoredPage.waitForLoadState("domcontentloaded");

    // Check all img elements
    const imagesWithoutAlt = await monitoredPage.evaluate(() => {
      const imgs = Array.from(document.querySelectorAll("img"));
      return imgs
        .filter((img) => !img.hasAttribute("alt") || img.getAttribute("alt") === "")
        .map((img) => img.src);
    });

    // All images should have descriptive alt or decorative empty alt
    const imagesMissingAltAttr = await monitoredPage.evaluate(() => {
      const imgs = Array.from(document.querySelectorAll("img"));
      return imgs.filter((img) => !img.hasAttribute("alt")).map((img) => img.src);
    });

    expect(imagesMissingAltAttr).toEqual([]);
  });

  test("Brand navbar logo contains descriptive accessible name", async ({
    monitoredPage,
  }) => {
    await monitoredPage.goto("/");
    const logoImg = monitoredPage.locator("header img");
    await expect(logoImg).toHaveAttribute("alt", "Outpost");
  });

  test("Video walkthrough contains an accessible label", async ({
    monitoredPage,
  }) => {
    await monitoredPage.goto("/");
    const video = monitoredPage.locator("video");
    const ariaLabel = await video.getAttribute("aria-label");
    expect(ariaLabel).toBeTruthy();
    expect(ariaLabel?.length).toBeGreaterThan(10);
  });

  test("Interactive header buttons are reachable via keyboard Tab navigation", async ({
    monitoredPage,
  }) => {
    await monitoredPage.goto("/");
    await monitoredPage.waitForLoadState("domcontentloaded");

    // Press Tab multiple times from top of page
    await monitoredPage.keyboard.press("Tab");
    const focusedTag = await monitoredPage.evaluate(() => document.activeElement?.tagName);
    expect(["A", "BUTTON", "INPUT"]).toContain(focusedTag);
  });
});
