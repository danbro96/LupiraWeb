import { describe, it, expect } from "vitest";
import sitemap from "./sitemap";

describe("sitemap", () => {
  it("lists every public page under the canonical origin", () => {
    expect(sitemap().map((e) => e.url)).toEqual([
      "https://www.lupira.com/",
      "https://www.lupira.com/about",
      "https://www.lupira.com/demos",
      "https://www.lupira.com/demos/chat",
      "https://www.lupira.com/demos/text-to-speech",
      "https://www.lupira.com/demos/vision",
      "https://www.lupira.com/kokos",
      "https://www.lupira.com/cookies",
    ]);
  });
});
