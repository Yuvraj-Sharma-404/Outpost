import { test, expect } from "../../fixtures/base";

test.describe("Phase 8: Security & Edge Case Boundary Testing", () => {
  test("Direct URL access to /dashboard without auth cookies strictly redirects to Clerk sign-in", async ({
    monitoredPage,
  }) => {
    // Clear cookies and state
    await monitoredPage.context().clearCookies();
    await monitoredPage.goto("/dashboard");

    await monitoredPage.waitForURL(/\/sign-in/);
    expect(monitoredPage.url()).toContain("sign-in");
  });

  test("Direct URL access to /workspaces without auth cookies strictly redirects to Clerk sign-in", async ({
    monitoredPage,
  }) => {
    await monitoredPage.context().clearCookies();
    await monitoredPage.goto("/workspaces");

    await monitoredPage.waitForURL(/\/sign-in/);
    expect(monitoredPage.url()).toContain("sign-in");
  });

  test("Shared route rejects malicious injection payloads in token parameter with safe 403 or 404", async ({
    monitoredPage,
  }) => {
    const maliciousTokens = [
      "'; DROP TABLE \"Workspace\"; --",
      "<script>alert('xss')</script>",
      "../../etc/passwd",
      "null",
      "undefined",
      "%20%27%22",
    ];

    for (const token of maliciousTokens) {
      const response = await monitoredPage.goto(`/shared/${encodeURIComponent(token)}`);
      // Should return either 403 (blocked at WAF edge) or 404 (rejected by app), never 500 or 200
      expect([403, 404]).toContain(response?.status());
    }
  });

  test("Shared route contains robots noindex/nofollow metadata to prevent search engine indexing", async ({
    monitoredPage,
  }) => {
    await monitoredPage.goto("/shared/sample-token");
    
    // Check for robots meta tag (using .first() to prevent strict mode ambiguity)
    const robotsMeta = monitoredPage.locator("meta[name='robots']").first();
    await expect(robotsMeta).toBeAttached();
    const content = await robotsMeta.getAttribute("content");
    expect(content).toContain("noindex");
  });

  test("Workspace view query parameter handles unexpected values gracefully and enforces auth", async ({
    monitoredPage,
  }) => {
    // Non-standard view parameter falls back safely and redirects unauthenticated user
    await monitoredPage.goto("/workspace/invalid-id?view=unexpected_test_mode");
    await monitoredPage.waitForURL(/\/sign-in/);
    expect(monitoredPage.url()).toContain("sign-in");
  });
});
