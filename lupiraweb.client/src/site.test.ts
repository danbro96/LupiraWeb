import { describe, it, expect } from "vitest";
import { siteSections } from "./site";

describe("siteSections", () => {
  it("keeps Kokos out of the main navigation", () => {
    expect(siteSections.map((s) => s.href)).toEqual(["/", "/about", "/experience", "/skills", "/work", "/demos"]);
  });
});
