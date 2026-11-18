import { test, expect } from "../../fixtures/base";

test.describe("Phase 3: Complete Route Discovery & Integrity Testing", () => {
  test("Route / (Landing Page) loads successfully with correct title, metadata and no errors", async ({
    monitoredPage,
    consoleErrors,
    pageErrors,
  }) => {
    monitoredPage.on("response", (resp) => {
      if (resp.status() >= 400) {
        console.log("FAILED RESOURCE:", resp.status(), resp.url());
      }
    });
    const response = await monitoredPage.goto("/");
    expect(response?.status()).toBe(200);

    // Verify page title and metadata
    await expect(monitoredPage).toHaveTitle(/Outpost/i);

    // Verify main heading exists and has expected brand text
    const heading = monitoredPage.locator("h1");
    await expect(heading).toBeVisible();
    await expect(heading).toContainText("outpost");

    // Verify no fatal JS crashes occurred
    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test("Route /sign-in renders Clerk authentication container", async ({
    monitoredPage,
    pageErrors,
  }) => {
    const response = await monitoredPage.goto("/sign-in");
    expect(response?.status()).toBe(200);

    // Verify Clerk sign-in container is rendered or redirect to clerk modal
    const signInContainer = monitoredPage.locator(".cl-signIn-root, .cl-card, #clerk-components, input[type='email'], input[name='identifier']");
    await expect(signInContainer.first()).toBeVisible({ timeout: 15000 });

    expect(pageErrors).toEqual([]);
  });

  test("Route /sign-up renders Clerk registration container", async ({
    monitoredPage,
    pageErrors,
  }) => {
    const response = await monitoredPage.goto("/sign-up");
    expect(response?.status()).toBe(200);

    // Verify Clerk sign-up container is rendered
    const signUpContainer = monitoredPage.locator(".cl-signUp-root, .cl-card, #clerk-components, input[type='email'], input[name='emailAddress']");
    await expect(signUpContainer.first()).toBeVisible({ timeout: 15000 });

    expect(pageErrors).toEqual([]);
  });

  test("Protected Route /dashboard redirects unauthenticated users to /sign-in", async ({
    monitoredPage,
  }) => {
    await monitoredPage.goto("/dashboard");

    // Middleware or server check must redirect unauthenticated visitors
    await monitoredPage.waitForURL(/\/sign-in/);
    expect(monitoredPage.url()).toContain("sign-in");
  });

  test("Protected Route /workspaces redirects unauthenticated users to /sign-in", async ({
    monitoredPage,
  }) => {
    await monitoredPage.goto("/workspaces");

    // Middleware must redirect unauthenticated visitors
    await monitoredPage.waitForURL(/\/sign-in/);
    expect(monitoredPage.url()).toContain("sign-in");
  });

  test("Protected Route /workspace/[id] with arbitrary ID redirects unauthenticated users to /sign-in", async ({
    monitoredPage,
  }) => {
    await monitoredPage.goto("/workspace/non-existent-workspace-id-12345");

    // Middleware must redirect unauthenticated visitors
    await monitoredPage.waitForURL(/\/sign-in/);
    expect(monitoredPage.url()).toContain("sign-in");
  });

  test("Shared Route /shared/[token] handles invalid or non-existent token gracefully with 404", async ({
    monitoredPage,
  }) => {
    const response = await monitoredPage.goto("/shared/invalid-mock-token-xyz-123");
    
    // In Next.js, notFound() renders the 404 page with status 404
    expect(response?.status()).toBe(404);
    await expect(monitoredPage.locator("body")).toContainText(/404|not found/i);
  });

  test("Non-existent URL (/random-404-check) renders clean 404 page without crashing", async ({
    monitoredPage,
    pageErrors,
  }) => {
    const response = await monitoredPage.goto("/non-existent-arbitrary-route-404");
    expect(response?.status()).toBe(404);
    await expect(monitoredPage.locator("body")).toContainText(/404|not found/i);
    expect(pageErrors).toEqual([]);
  });
});
