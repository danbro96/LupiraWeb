import { describe, it, expect, vi, beforeEach } from "vitest";
import { listWork } from "@/src/api/lupiraWebServerApi";
import sitemap from "./sitemap";

vi.mock("@/src/api/lupiraWebServerApi", () => ({ listWork: vi.fn() }));

const staticPages = [
  "https://www.lupira.com/",
  "https://www.lupira.com/about",
  "https://www.lupira.com/work",
  "https://www.lupira.com/demos",
  "https://www.lupira.com/demos/chat",
  "https://www.lupira.com/demos/text-to-speech",
  "https://www.lupira.com/demos/vision",
  "https://www.lupira.com/kokos",
  "https://www.lupira.com/cookies",
];

describe("sitemap", () => {
  beforeEach(() => {
    vi.mocked(listWork).mockReset();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("lists every public page and each published work item under the canonical origin", async () => {
    vi.mocked(listWork).mockResolvedValue({
      status: 200,
      headers: new Headers(),
      data: [{ slug: "test-bench", title: "Test bench", kind: "Professional", status: "Shipped" }],
    });

    expect((await sitemap()).map((e) => e.url)).toEqual([...staticPages, "https://www.lupira.com/work/test-bench"]);
  });

  it("still lists the static pages when work cannot be loaded", async () => {
    vi.mocked(listWork).mockRejectedValue(new Error("502 Bad Gateway for /api/work"));

    expect((await sitemap()).map((e) => e.url)).toEqual(staticPages);
  });
});
