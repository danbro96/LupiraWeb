import { describe, it, expect, vi, beforeEach } from "vitest";
import { getSkills, listWork } from "@/src/api/lupiraWebServerApi";
import sitemap from "./sitemap";

vi.mock("@/src/api/lupiraWebServerApi", () => ({ listWork: vi.fn(), getSkills: vi.fn() }));

const staticPages = [
  "https://www.lupira.com/",
  "https://www.lupira.com/about",
  "https://www.lupira.com/experience",
  "https://www.lupira.com/skills",
  "https://www.lupira.com/work",
  "https://www.lupira.com/work/timeline",
  "https://www.lupira.com/demos",
  "https://www.lupira.com/demos/chat",
  "https://www.lupira.com/demos/text-to-speech",
  "https://www.lupira.com/demos/vision",
  "https://www.lupira.com/kokos",
];

describe("sitemap", () => {
  beforeEach(() => {
    vi.mocked(listWork).mockReset();
    vi.mocked(getSkills).mockReset().mockRejectedValue(new Error("502 Bad Gateway for /api/resume/skills"));
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("lists every public page, published work item and skill under the canonical origin", async () => {
    vi.mocked(listWork).mockResolvedValue({
      status: 200,
      headers: new Headers(),
      data: [{ slug: "test-bench", title: "Test bench", kind: "Professional", status: "Shipped", prominence: "Standard", skills: [] }],
    });

    vi.mocked(getSkills).mockResolvedValue({
      status: 200,
      headers: new Headers(),
      data: [{ id: "1", name: "C#", slug: "csharp", category: "Language", maturity: "Expert", prominence: "Standard" }],
    });

    expect((await sitemap()).map((e) => e.url)).toEqual([
      ...staticPages,
      "https://www.lupira.com/work/test-bench",
      "https://www.lupira.com/skills/csharp",
    ]);
  });

  it("still lists the static pages when work and skills cannot be loaded", async () => {
    vi.mocked(listWork).mockRejectedValue(new Error("502 Bad Gateway for /api/work"));

    expect((await sitemap()).map((e) => e.url)).toEqual(staticPages);
  });
});
