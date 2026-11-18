import { test, expect } from "../../fixtures/base";

const VIEWPORTS = [
  { name: "Desktop (1920x1080)", width: 1920, height: 1080, isMobile: false },
  { name: "Laptop (1366x768)", width: 1366, height: 768, isMobile: false },
  { name: "Tablet (768x1024)", width: 768, height: 1024, isMobile: false },
  { name: "Mobile (390x844)", width: 390, height: 844, isMobile: true },
  { name: "Small Mobile (360x800)", width: 360, height: 800, isMobile: true },
];

test.describe("Phase 6: Multi-Viewport Responsive Layout Testing", () => {
  for (const vp of VIEWPORTS) {
    test(`Landing page layout integrity at ${vp.name}`, async ({ monitoredPage, pageErrors }) => {
      await monitoredPage.setViewportSize({ width: vp.width, height: vp.height });
      await monitoredPage.goto("/", { waitUntil: "domcontentloaded" });

      // Verify no fatal page errors
      expect(pageErrors).toEqual([]);

      // Verify H1 is visible and legible
      const h1 = monitoredPage.locator("h1");
      await expect(h1).toBeVisible();

      // Verify start building button is visible
      const ctaBtn = monitoredPage.locator("a:has-text('Start building free')").first();
      await expect(ctaBtn).toBeVisible();

      // Check horizontal overflow: scrollWidth should match clientWidth within tolerance (allowing max 2px for subpixel rendering)
      const hasOverflow = await monitoredPage.evaluate(() => {
        return document.documentElement.scrollWidth > window.innerWidth + 2;
      });
      expect(hasOverflow).toBe(false);

      // Check mobile navigation behavior: desktop anchor links should hide on viewports narrower than 768px (Tailwind md)
      const desktopNav = monitoredPage.locator("header nav");
      if (vp.width < 768) {
        await expect(desktopNav).toBeHidden();
      } else {
        await expect(desktopNav).toBeVisible();
      }
    });

    test(`Sign-in container layout integrity at ${vp.name}`, async ({ monitoredPage }) => {
      await monitoredPage.setViewportSize({ width: vp.width, height: vp.height });
      await monitoredPage.goto("/sign-in", { waitUntil: "domcontentloaded" });

      // Check that the container fits within the viewport width
      const hasOverflow = await monitoredPage.evaluate(() => {
        return document.documentElement.scrollWidth > window.innerWidth + 2;
      });
      expect(hasOverflow).toBe(false);
    });
  }
});
