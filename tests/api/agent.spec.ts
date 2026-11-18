import { test, expect } from "@playwright/test";

test.describe("Phase 5: API & Backend Endpoint Testing", () => {
  test("POST /api/agent returns 401 Unauthorized when request lacks authentication", async ({
    request,
  }) => {
    const response = await request.post("/api/agent", {
      data: {
        workspaceId: "test-workspace-id",
        messages: [{ role: "user", content: "Create an architecture diagram" }],
        canvasContext: null,
        docContext: null,
      },
    });

    expect(response.status()).toBe(401);
    const text = await response.text();
    expect(text).toContain("Unauthorized");
  });

  test("GET /api/agent returns 405 Method Not Allowed", async ({ request }) => {
    const response = await request.get("/api/agent");
    expect(response.status()).toBe(405);
  });

  test("PUT /api/agent returns 405 Method Not Allowed", async ({ request }) => {
    const response = await request.put("/api/agent", { data: {} });
    expect(response.status()).toBe(405);
  });

  test("DELETE /api/agent returns 405 Method Not Allowed", async ({ request }) => {
    const response = await request.delete("/api/agent");
    expect(response.status()).toBe(405);
  });

  test("POST /api/agent with empty body returns 401 (blocked by auth check before processing body)", async ({
    request,
  }) => {
    const response = await request.post("/api/agent", {
      data: {},
    });
    expect(response.status()).toBe(401);
  });
});
