import { describe, it, expect } from "vitest";
import robots from "./robots";

describe("robots", () => {
  it("keeps crawlers off the API proxy and points them at the sitemap", () => {
    const r = robots();
    expect(r.rules).toEqual({ userAgent: "*", allow: "/", disallow: "/api/" });
    expect(r.sitemap).toBe("https://www.lupira.com/sitemap.xml");
  });
});
