import { describe, it, expect } from "vitest";
import type { Engagement } from "@/src/api/models";
import { titleLines } from "./titles";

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

describe("titleLines", () => {
  it("lists every title with its own period, newest first", () => {
    const lines = titleLines(
      engagement({
        start: "2016-02-15",
        end: "2022-03-31",
        titles: [
          { titleId: "1", text: "Intern", from: "2016-02-15", to: "2017-08-15" },
          { titleId: "3", text: "Production Technician", from: "2021-04-15", to: "2022-03-31" },
          { titleId: "2", text: "Design Engineer", from: "2017-08-16", to: "2021-04-14" },
        ],
      })
    );

    expect(lines).toEqual([
      { text: "Production Technician", period: "Apr 2021 – Mar 2022" },
      { text: "Design Engineer", period: "Aug 2017 – Apr 2021" },
      { text: "Intern", period: "Feb 2016 – Aug 2017" },
    ]);
  });

  it("leaves the last title open while the engagement is", () => {
    const lines = titleLines(
      engagement({ start: "2024-09-01", titles: [{ titleId: "1", text: "System Developer", from: "2024-09-01" }] })
    );

    expect(lines).toEqual([{ text: "System Developer", period: "Sep 2024 – present" }]);
  });

  it("ends a title the data leaves open when the engagement itself has ended", () => {
    const lines = titleLines(
      engagement({
        start: "2022-04-01",
        end: "2024-07-31",
        titles: [{ titleId: "1", text: "Co-founder & CTO", from: "2022-04-01" }],
      })
    );

    expect(lines).toEqual([{ text: "Co-founder & CTO", period: "Apr 2022 – Jul 2024" }]);
  });

  it("falls back to the single title over the engagement's own period", () => {
    const lines = titleLines(engagement({ title: "Mechanical Engineering", start: "2016-08-01", end: "2018-06-30" }));

    expect(lines).toEqual([{ text: "Mechanical Engineering", period: "Aug 2016 – Jun 2018" }]);
  });

  it("is empty when there is no title at all", () => {
    expect(titleLines(engagement({}))).toEqual([]);
  });
});
