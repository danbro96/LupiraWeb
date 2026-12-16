import { describe, it, expect } from "vitest";
import { formatHours } from "./hours";

describe("formatHours", () => {
  it.each([
    [3, "~5 h"],
    [42, "~40 h"],
    [99, "~100 h"],
    [120, "~100 h"],
    [130, "~150 h"],
    [940, "~950 h"],
    [1234, "~1,200 h"],
    [18_760, "~18,800 h"],
  ])("rounds %i to a figure that does not claim precision", (hours, text) => {
    expect(formatHours(hours)).toBe(text);
  });
});
