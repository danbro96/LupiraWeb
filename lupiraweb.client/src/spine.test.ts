import { describe, it, expect } from "vitest";
import type { Engagement } from "@/src/api/models";
import { careerSpine } from "./spine";

const engagement = (over: Partial<Engagement>): Engagement => ({
  id: "e",
  kind: "Employment",
  institution: "Org",
  titles: [],
  start: "2020-01-01",
  skills: [],
  projects: [],
  ...over,
});

describe("careerSpine", () => {
  it("puts open engagements first, then the rest by end date, newest first", () => {
    const rows = careerSpine([
      engagement({ id: "kth", kind: "Study", start: "2016-08-01", end: "2018-06-30" }),
      engagement({ id: "ff", start: "2016-02-15", end: "2022-03-31" }),
      engagement({ id: "now", start: "2024-09-01" }),
      engagement({ id: "rap", start: "2022-04-01", end: "2024-07-31" }),
    ]);

    expect(rows.map((r) => r.engagement.id)).toEqual(["now", "rap", "ff", "kth"]);
  });

  it("labels each row with its start year and how it ended", () => {
    const rows = careerSpine([
      engagement({ id: "now", start: "2024-09-01" }),
      engagement({ id: "ff", start: "2016-02-15", end: "2022-03-31" }),
    ]);

    expect(rows.map((r) => [r.year, r.until])).toEqual([
      ["2024", "– now"],
      ["2016", "– 2022"],
    ]);
  });

  it("breaks ties on the newer start", () => {
    const rows = careerSpine([
      engagement({ id: "a", start: "2020-01-01" }),
      engagement({ id: "b", start: "2022-01-01" }),
    ]);

    expect(rows.map((r) => r.engagement.id)).toEqual(["b", "a"]);
  });
});
