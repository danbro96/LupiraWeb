import { describe, it, expect, vi, afterEach } from "vitest";
import { GET } from "./route";

describe("GET /readyz", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("is ready when the backend is ready", async () => {
    const fetch = vi.fn().mockResolvedValue(new Response("Healthy"));
    vi.stubGlobal("fetch", fetch);

    const res = await GET();

    expect(res.status).toBe(200);
    expect(fetch.mock.calls[0][0]).toBe("http://localhost:5188/readyz");
  });

  it("is unavailable when the backend is not ready", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("Unhealthy", { status: 503 })));

    expect((await GET()).status).toBe(503);
  });

  it("is unavailable when the backend is unreachable", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("fetch failed")));

    expect((await GET()).status).toBe(503);
  });
});
