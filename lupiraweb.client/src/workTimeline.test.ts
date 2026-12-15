import { describe, it, expect } from "vitest";
import type { Engagement, WorkItemDto } from "@/src/api/models";
import { workTimeline } from "./workTimeline";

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

const work = (over: Partial<WorkItemDto>): WorkItemDto => ({
  slug: "w",
  title: "W",
  kind: "Professional",
  status: "Shipped",
  prominence: "Standard",
  skills: [],
  start: "2020-01-01",
  ...over,
});

const today = "2026-12-15";

describe("workTimeline", () => {
  it("groups projects under their start year, newest year first and newest project first", () => {
    const years = workTimeline(
      [
        work({ slug: "a", start: "2022-03-01" }),
        work({ slug: "b", start: "2024-01-01" }),
        work({ slug: "c", start: "2022-09-01" }),
      ],
      [],
      today
    );

    expect(years.map((y) => [y.year, y.items.map((i) => i.slug)])).toEqual([
      [2024, ["b"]],
      [2022, ["c", "a"]],
    ]);
  });

  it("leaves out projects without a start", () => {
    const years = workTimeline([work({ slug: "undated", start: null })], [], today);

    expect(years).toEqual([]);
  });

  it("names the engagements that cover a year, with the titles held in it", () => {
    const years = workTimeline(
      [work({ start: "2021-06-01" })],
      [
        engagement({
          institution: "Firefly AB",
          start: "2016-02-15",
          end: "2022-03-31",
          titles: [
            { titleId: "1", text: "Design Engineer", from: "2017-08-16", to: "2021-04-14" },
            { titleId: "2", text: "Production Technician", from: "2021-04-15", to: "2022-03-31" },
          ],
        }),
      ],
      today
    );

    expect(years.find((y) => y.year === 2021)!.context).toEqual([{ institution: "Firefly AB", title: "Design Engineer → Production Technician" }]);
  });

  it("notes the month an engagement started or ended in that year", () => {
    const years = workTimeline(
      [work({ start: "2022-06-01" })],
      [
        engagement({ institution: "Firefly AB", title: "Technician", start: "2016-02-15", end: "2022-03-31" }),
        engagement({ institution: "RapAdd", title: "CTO", start: "2022-04-01", end: "2024-07-31" }),
      ],
      today
    );

    expect(years.find((y) => y.year === 2022)!.context).toEqual([
      { institution: "RapAdd", title: "CTO", note: "from Apr" },
      { institution: "Firefly AB", title: "Technician", note: "to Mar" },
    ]);
  });

  it("covers ongoing engagements up to the current year", () => {
    const years = workTimeline(
      [],
      [engagement({ institution: "Strivo", title: "Developer", start: "2025-03-01" })],
      today
    );

    expect(years.map((y) => y.year)).toEqual([2026, 2025]);
    expect(years[1].context).toEqual([{ institution: "Strivo", title: "Developer", note: "from Mar" }]);
  });

  it("keeps a year that has context but no projects, and skips one that has neither", () => {
    const years = workTimeline(
      [work({ start: "2013-02-01" }), work({ start: "2019-02-01" })],
      [engagement({ institution: "Firefly AB", title: "Engineer", start: "2016-02-15", end: "2018-12-31" })],
      today
    );

    expect(years.map((y) => [y.year, y.items.length, y.context.length])).toEqual([
      [2019, 1, 0],
      [2018, 0, 1],
      [2017, 0, 1],
      [2016, 0, 1],
      [2013, 1, 0],
    ]);
  });
});
