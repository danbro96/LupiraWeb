import { describe, it, expect } from "vitest";
import type { Engagement } from "@/src/api/models";
import { careerTimeline } from "./timeline";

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

const day = (iso: string) => Temporal.PlainDate.from(iso);

describe("careerTimeline", () => {
  it("places each bar as a share of the whole years from the first start to after today", () => {
    const { rows } = careerTimeline(
      [engagement({ start: "2012-01-01", end: "2014-01-01" })],
      day("2015-06-01")
    );

    expect(rows[0].left).toBe(0);
    expect(rows[0].width).toBeCloseTo(50, 0);
  });

  it("runs ongoing engagements to today and tells current, past and study apart", () => {
    const { rows } = careerTimeline(
      [
        engagement({ id: "now", start: "2014-01-01" }),
        engagement({ id: "job", start: "2012-01-01", end: "2013-01-01" }),
        engagement({ id: "school", kind: "Study", start: "2010-01-01", end: "2012-01-01" }),
      ],
      day("2015-01-01")
    );

    expect(rows.map((r) => [r.id, r.tone])).toEqual([
      ["now", "current"],
      ["job", "past"],
      ["school", "study"],
    ]);
    expect(rows[0].left + rows[0].width).toBeCloseTo((5 / 6) * 100, 0);
  });

  it("labels rows by title and institution, newest first", () => {
    const { rows } = careerTimeline(
      [
        engagement({ id: "a", institution: "Nacka", start: "2012-08-01", end: "2015-06-03" }),
        engagement({ id: "b", institution: "Strivo", title: "System Developer", start: "2024-09-02" }),
      ],
      day("2026-12-14")
    );

    expect(rows.map((r) => [r.title, r.institution, r.period])).toEqual([
      ["System Developer", "Strivo", "Sep 2024 – present"],
      [null, "Nacka", "Aug 2012 – Jun 2015"],
    ]);
  });

  it("keeps a two-week engagement visible", () => {
    const { rows } = careerTimeline(
      [
        engagement({ id: "hiab", start: "2024-08-05", end: "2024-08-16" }),
        engagement({ id: "nacka", start: "2012-08-01", end: "2015-06-03" }),
      ],
      day("2026-12-14")
    );

    expect(rows.find((r) => r.id === "hiab")!.width).toBe(0.75);
  });

  it("ticks about five evenly spaced years across the span", () => {
    const { ticks } = careerTimeline([engagement({ start: "2012-08-01" })], day("2026-12-14"));

    expect(ticks.map((t) => t.year)).toEqual([2012, 2015, 2018, 2021, 2024, 2027]);
    expect(ticks[0].left).toBe(0);
    expect(ticks.at(-1)!.left).toBe(100);
  });
});
