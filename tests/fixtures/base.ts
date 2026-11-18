import { test as base, expect, type Page } from "@playwright/test";

export interface ConsoleMessageEntry {
  type: string;
  text: string;
}

export const test = base.extend<{
  monitoredPage: Page;
  consoleErrors: ConsoleMessageEntry[];
  pageErrors: Error[];
}>({
  consoleErrors: async ({}, use) => {
    const errors: ConsoleMessageEntry[] = [];
    await use(errors);
  },

  pageErrors: async ({}, use) => {
    const errors: Error[] = [];
    await use(errors);
  },

  monitoredPage: async ({ page, consoleErrors, pageErrors }, use) => {
    // Intercept console errors
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        const text = msg.text();
        // Ignore external known non-fatal telemetry / clerk dev warnings if any
        if (
          !text.includes("Clerk:") &&
          !text.includes("favicon") &&
          !text.includes("chrome-extension")
        ) {
          consoleErrors.push({ type: msg.type(), text });
        }
      }
    });

    // Intercept unhandled JS exceptions
    page.on("pageerror", (err) => {
      pageErrors.push(err);
    });

    await use(page);
  },
});

export { expect };
