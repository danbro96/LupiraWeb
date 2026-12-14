import { describe, it, expect } from "vitest";
import type { WorkItemDto } from "@/src/api/models";
import {
  activeFilters,
  emptyFilters,
  facetOptions,
  featuredFirst,
  matchesWork,
  parseWorkFilters,
  serializeWorkFilters,
  skillOptions,
  sortWork,
  type WorkFilters,
} from "./workFilters";

const item = (over: Partial<WorkItemDto>): WorkItemDto => ({
  slug: "x",
  title: "X",
  kind: "Professional",
  status: "Shipped",
  prominence: "Standard",
  skills: [],
  ...over,
});

const kicad = { name: "KiCad", slug: "kicad" };
const plc = { name: "Beckhoff PLC", slug: "beckhoff-plc" };
const csharp = { name: "C#", slug: "csharp" };

const filters = (over: Partial<WorkFilters>): WorkFilters => ({ ...emptyFilters, ...over });

describe("parseWorkFilters", () => {
  it("reads every filter and drops unknown kinds, statuses and sorts", () => {
    expect(
      parseWorkFilters({
        q: "conveyor",
        kind: "Professional,Bogus",
        status: ["Active"],
        org: "RapAdd MFG AB,Free time",
        skill: "kicad",
        sort: "longest",
      })
    ).toEqual({
      q: "conveyor",
      kinds: ["Professional"],
      statuses: ["Active"],
      orgs: ["RapAdd MFG AB", "Free time"],
      skill: "kicad",
      sort: "longest",
    });
    expect(parseWorkFilters({ sort: "sideways" }).sort).toBe("featured");
    expect(parseWorkFilters({ sort: "toString" }).sort).toBe("featured");
  });

  it("falls back to no filters, featured first", () => {
    expect(parseWorkFilters({})).toEqual(emptyFilters);
    expect(emptyFilters.sort).toBe("featured");
  });
});

describe("serializeWorkFilters", () => {
  it("leaves defaults out of the query", () => {
    expect(serializeWorkFilters(emptyFilters)).toBe("");
  });

  it("keeps newest first in the query", () => {
    expect(serializeWorkFilters(filters({ sort: "newest" }))).toBe("sort=newest");
  });

  it("round-trips through parse", () => {
    const f = filters({ q: "plc", kinds: ["Professional", "Personal"], orgs: ["Firefly AB"], skill: "kicad", sort: "az" });
    const params = Object.fromEntries(new URLSearchParams(serializeWorkFilters(f)));
    expect(parseWorkFilters(params)).toEqual(f);
  });
});

describe("matchesWork", () => {
  const conveyor = item({
    title: "Print-extraction conveyor",
    description: "Carries build plates away from the printers.",
    organizationName: "RapAdd MFG AB",
    skills: [plc],
  });
  const forge = item({ title: "Induction forge", kind: "Personal", skills: [kicad] });

  it("filters by kind, status, organization and skill", () => {
    expect(matchesWork(forge, filters({ kinds: ["Personal"] }))).toBe(true);
    expect(matchesWork(conveyor, filters({ kinds: ["Personal"] }))).toBe(false);
    expect(matchesWork(conveyor, filters({ statuses: ["Active"] }))).toBe(false);
    expect(matchesWork(conveyor, filters({ orgs: ["RapAdd MFG AB"] }))).toBe(true);
    expect(matchesWork(forge, filters({ orgs: ["Free time"] }))).toBe(true);
    expect(matchesWork(forge, filters({ skill: "kicad" }))).toBe(true);
    expect(matchesWork(conveyor, filters({ skill: "kicad" }))).toBe(false);
  });

  it("searches title, description and skill names, ignoring case", () => {
    expect(matchesWork(conveyor, filters({ q: "CONVEYOR" }))).toBe(true);
    expect(matchesWork(conveyor, filters({ q: "build plates" }))).toBe(true);
    expect(matchesWork(conveyor, filters({ q: "beckhoff" }))).toBe(true);
    expect(matchesWork(forge, filters({ q: "beckhoff" }))).toBe(false);
  });

  it("ignores the skipped group", () => {
    expect(matchesWork(forge, filters({ kinds: ["Professional"] }), "kinds")).toBe(true);
  });
});

describe("facetOptions", () => {
  const items = [
    item({ slug: "a", kind: "Professional", status: "Active", organizationName: "Strivo AB", start: "2025-01-01" }),
    item({ slug: "b", kind: "Personal", status: "Shipped", start: "2026-01-01" }),
    item({ slug: "c", kind: "Professional", status: "Shipped", organizationName: "Firefly AB", start: "2018-01-01" }),
    item({ slug: "d", kind: "OpenSource", status: "Shipped", start: "2020-01-01" }),
  ];

  it("counts each option against every other active group", () => {
    const f = filters({ kinds: ["Professional"], statuses: ["Shipped"] });
    expect(facetOptions(items, f, "kinds")).toEqual([
      { value: "Professional", label: "Professional", count: 1, checked: true },
      { value: "Personal", label: "Personal", count: 1, checked: false },
      { value: "OpenSource", label: "Open source", count: 1, checked: false },
    ]);
    expect(facetOptions(items, f, "statuses")).toEqual([
      { value: "Active", label: "Active", count: 1, checked: false },
      { value: "Shipped", label: "Shipped", count: 1, checked: true },
    ]);
  });

  it("orders organizations by their latest work, free time last", () => {
    expect(facetOptions(items, emptyFilters, "orgs").map((o) => o.value)).toEqual([
      "Strivo AB",
      "Firefly AB",
      "Free time",
    ]);
  });
});

describe("skillOptions", () => {
  it("lists skills by how much work uses them", () => {
    const items = [item({ skills: [kicad, csharp] }), item({ skills: [kicad] }), item({ skills: [plc] })];
    expect(skillOptions(items)).toEqual([
      { slug: "kicad", name: "KiCad", count: 2 },
      { slug: "beckhoff-plc", name: "Beckhoff PLC", count: 1 },
      { slug: "csharp", name: "C#", count: 1 },
    ]);
  });
});

describe("sortWork", () => {
  const today = "2026-12-14";
  const items = [
    item({ slug: "old-long", title: "Bravo", start: "2016-03-29", end: "2019-07-25" }),
    item({ slug: "ongoing", title: "Alpha", start: "2026-06-01", end: null }),
    item({ slug: "recent", title: "Charlie", start: "2025-08-13", end: "2026-03-02" }),
  ];
  const order = (sort: WorkFilters["sort"]) => sortWork(items, sort, today).map((i) => i.slug);

  it("sorts newest first by start", () => {
    expect(order("newest")).toEqual(["ongoing", "recent", "old-long"]);
  });

  it("puts featured work first, then newest", () => {
    const featured = [...items, item({ slug: "featured-old", title: "Delta", start: "2010-01-01", prominence: "Featured" })];
    expect(sortWork(featured, "featured", today).map((i) => i.slug)).toEqual(["featured-old", "ongoing", "recent", "old-long"]);
  });

  it("puts ongoing work first, then the latest end", () => {
    expect(order("active")).toEqual(["ongoing", "recent", "old-long"]);
  });

  it("sorts by duration, counting ongoing work up to today", () => {
    expect(order("longest")).toEqual(["old-long", "recent", "ongoing"]);
  });

  it("sorts by title", () => {
    expect(order("az")).toEqual(["ongoing", "old-long", "recent"]);
  });

  it("leaves the input untouched", () => {
    sortWork(items, "az", today);
    expect(items.map((i) => i.slug)).toEqual(["old-long", "ongoing", "recent"]);
  });
});

describe("featuredFirst", () => {
  it("orders featured work newest first, then the rest newest first", () => {
    const items = [
      item({ slug: "a", start: "2021-01-01", prominence: "Featured" }),
      item({ slug: "b", start: "2026-01-01" }),
      item({ slug: "c", start: "2024-01-01", prominence: "Featured" }),
      item({ slug: "d", start: "2025-01-01" }),
    ];
    expect([...items].sort(featuredFirst).map((i) => i.slug)).toEqual(["c", "a", "b", "d"]);
  });
});

describe("activeFilters", () => {
  it("labels each active filter and drops it on removal", () => {
    const f = filters({ q: " plc ", kinds: ["OpenSource"], statuses: ["Active"], orgs: ["Free time"], skill: "kicad" });
    const chips = activeFilters(f, [item({ skills: [kicad] })]);

    expect(chips.map((c) => c.label)).toEqual(["Open source", "Active", "Free time", "KiCad", "“plc”"]);
    expect(chips[0].next.kinds).toEqual([]);
    expect(chips[3].next.skill).toBe("");
    expect(chips[4].next.q).toBe("");
  });
});
