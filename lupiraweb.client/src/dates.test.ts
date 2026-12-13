import { describe, it, expect } from "vitest";
import { formatMonth, formatPeriod } from "./dates";

describe("dates", () => {
  it("formats a calendar date as month and year without shifting the day", () => {
    expect(formatMonth("2022-03-01")).toBe("Mar 2022");
  });

  it("formats a period, open-ended when there is no end", () => {
    expect(formatPeriod("2016-02-15", "2022-03-31")).toBe("Feb 2016 – Mar 2022");
    expect(formatPeriod("2023-01-01", null)).toBe("Jan 2023 – present");
    expect(formatPeriod(null, null)).toBe("");
  });
});
