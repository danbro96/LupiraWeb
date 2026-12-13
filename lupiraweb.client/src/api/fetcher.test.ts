import { describe, it, expect, vi, afterEach } from "vitest";
import { ApiError, customFetch } from "./fetcher";

describe("customFetch", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("throws an ApiError carrying the status for non-2xx responses", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("", { status: 404, statusText: "Not Found" })));

    const err = await customFetch("/api/work/missing").catch((e: unknown) => e);

    expect(err).toBeInstanceOf(ApiError);
    expect((err as ApiError).status).toBe(404);
  });
});
