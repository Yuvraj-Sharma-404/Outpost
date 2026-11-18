import { test, expect } from "../../fixtures/base";

test.describe("Phase 4: Functional Testing - Landing Page & Components", () => {
  test("Landing hero section renders with video element and correct attributes", async ({
    monitoredPage,
  }) => {
    await monitoredPage.goto("/", { waitUntil: "domcontentloaded" });

    // Video walkthrough check
    const video = monitoredPage.locator("video");
    await expect(video).toBeVisible({ timeout: 10000 });

    // Check video attributes for performance & mobile support
    const hasAutoplay = await video.getAttribute("autoplay");
    const hasMuted = await video.getAttribute("muted");
    const hasPlaysInline = await video.getAttribute("playsinline");

    expect(hasAutoplay !== null).toBe(true);
    expect(hasMuted !== null).toBe(true);
    expect(hasPlaysInline !== null).toBe(true);
  });

  test("Product surfaces section renders Canvas, Docs, and Team board rows", async ({
    monitoredPage,
  }) => {
    await monitoredPage.goto("/#product", { waitUntil: "domcontentloaded" });

    // Verify section header
    const sectionHeading = monitoredPage.locator("#product h2");
    await expect(sectionHeading).toBeVisible({ timeout: 10000 });

    // Verify all 3 surfaces titles are present in h3 headings
    await expect(monitoredPage.locator("h3:has-text('Canvas')").first()).toBeVisible({ timeout: 10000 });
    await expect(monitoredPage.locator("h3:has-text('Docs')").first()).toBeVisible({ timeout: 10000 });
    await expect(monitoredPage.locator("h3:has-text('Team board')").first()).toBeVisible({ timeout: 10000 });
  });

  test("How it works section renders step-by-step workflow guide", async ({
    monitoredPage,
  }) => {
    await monitoredPage.goto("/#how-it-works", { waitUntil: "domcontentloaded" });

    // Check step numbers 01, 02, 03
    await expect(monitoredPage.locator("text='01'").first()).toBeVisible({ timeout: 10000 });
    await expect(monitoredPage.locator("text='02'").first()).toBeVisible({ timeout: 10000 });
    await expect(monitoredPage.locator("text='03'").first()).toBeVisible({ timeout: 10000 });

    // Check step titles in h3
    await expect(monitoredPage.locator("h3:has-text('Describe what you need')")).toBeVisible({ timeout: 10000 });
    await expect(monitoredPage.locator("h3:has-text('Watch the agent draw')")).toBeVisible({ timeout: 10000 });
    await expect(monitoredPage.locator("h3:has-text('Keep iterating together')")).toBeVisible({ timeout: 10000 });
  });

  test("Pricing section renders Personal and Team tabs with interactive switching", async ({
    monitoredPage,
  }) => {
    await monitoredPage.goto("/#pricing", { waitUntil: "domcontentloaded" });

    const pricingSection = monitoredPage.locator("#pricing");
    await expect(pricingSection).toBeVisible({ timeout: 10000 });

    // Tab buttons for Personal and Team
    const personalTab = monitoredPage.locator("button:has-text('Personal')");
    const teamTab = monitoredPage.locator("button:has-text('Team')");

    await expect(personalTab).toBeVisible({ timeout: 10000 });
    await expect(teamTab).toBeVisible({ timeout: 10000 });

    // Click Team tab
    await teamTab.click();
    await expect(teamTab).toHaveClass(/bg-primary/);

    // Click Personal tab back
    await personalTab.click();
    await expect(personalTab).toHaveClass(/bg-primary/);
  });

  test("Social proof target audience tags render completely", async ({
    monitoredPage,
  }) => {
    await monitoredPage.goto("/", { waitUntil: "domcontentloaded" });
    const expectedAudiences = [
      "Product teams",
      "Founders",
      "Solo builders",
      "Design agencies",
      "Consultants",
    ];

    for (const audience of expectedAudiences) {
      await expect(monitoredPage.locator(`text='${audience}'`).first()).toBeVisible({ timeout: 10000 });
    }
  });
});
