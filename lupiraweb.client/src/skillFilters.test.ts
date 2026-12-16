import { describe, it, expect } from "vitest";
import type { SkillItemDto } from "@/src/api/models";
import { skillUsage } from "@/src/testing/dtos";
import {
  areaOf,
  defaultSkillFilters,
  matchesSkill,
  parseSkillFilters,
  serializeSkillFilters,
  skillGroups,
  sortSkills,
  type SkillFilters,
} from "./skillFilters";

const skill = (over: Partial<SkillItemDto> & Pick<SkillItemDto, "name" | "slug">): SkillItemDto => ({
  parentSlug: null,
  category: "Tool",
  maturity: "Working",
  aliases: [],
  since: null,
  projectCount: 0,
  prominence: "Standard",
  usage: skillUsage(),
  ...over,
});

const items: SkillItemDto[] = [
  skill({ name: "Software Development", slug: "software-development", category: "Domain", maturity: "Expert" }),
  skill({ name: "C#", slug: "csharp", parentSlug: "software-development", category: "Language", maturity: "Fluent", since: "2008-09-17", projectCount: 8 }),
  skill({ name: ".NET", slug: "net", parentSlug: "csharp", category: "Framework", maturity: "Fluent", aliases: [".NET Core"], since: "2024-09-02", projectCount: 7 }),
  skill({ name: "Hardware Development", slug: "hardware-development", category: "Domain", maturity: "Fluent" }),
  skill({ name: "3D printing", slug: "3d-printing", parentSlug: "hardware-development", category: "Domain", maturity: "Fluent", aliases: ["Additive manufacturing"], since: "2013-02-01", projectCount: 3 }),
  skill({ name: "KiCad", slug: "kicad", parentSlug: "hardware-development", since: "2016-05-01", projectCount: 2 }),
  skill({ name: "FMEA", slug: "fmea", parentSlug: "hardware-development", category: "Method", maturity: "Expert" }),
  skill({ name: "Figma", slug: "figma", since: "2020-01-01", projectCount: 1 }),
];

const bySlug = (slug: string) => items.find((s) => s.slug === slug)!;
const filters = (over: Partial<SkillFilters>): SkillFilters => ({ ...defaultSkillFilters, ...over });
const names = (list: SkillItemDto[]) => list.map((s) => s.name);

describe("parseSkillFilters", () => {
  it("reads every filter and drops unknown values", () => {
    expect(parseSkillFilters({ q: "react", group: "kind", sort: "used", level: "Fluent,Bogus" })).toEqual({
      q: "react",
      levels: ["Fluent"],
      group: "kind",
      sort: "used",
    });
    expect(parseSkillFilters({ group: "nope", sort: "toString" })).toEqual(defaultSkillFilters);
  });

  it("round-trips through serialize, leaving defaults out", () => {
    expect(serializeSkillFilters(defaultSkillFilters)).toBe("");
    const f = filters({ q: "net", levels: ["Fluent", "Expert"], group: "maturity", sort: "new" });
    expect(parseSkillFilters(Object.fromEntries(new URLSearchParams(serializeSkillFilters(f))))).toEqual(f);
  });
});

describe("areaOf", () => {
  it("walks up to the top-level skill that has children", () => {
    expect(areaOf(bySlug("net"), items)?.name).toBe("Software Development");
    expect(areaOf(bySlug("kicad"), items)?.name).toBe("Hardware Development");
  });

  it("files a top-level skill without children under no area", () => {
    expect(areaOf(bySlug("figma"), items)).toBeNull();
  });
});

describe("matchesSkill", () => {
  it("searches names and aliases, ignoring case", () => {
    expect(matchesSkill(bySlug("3d-printing"), filters({ q: "additive" }))).toBe(true);
    expect(matchesSkill(bySlug("net"), filters({ q: "NET CORE" }))).toBe(true);
    expect(matchesSkill(bySlug("kicad"), filters({ q: "additive" }))).toBe(false);
  });

  it("keeps only the chosen levels", () => {
    expect(matchesSkill(bySlug("fmea"), filters({ levels: ["Expert"] }))).toBe(true);
    expect(matchesSkill(bySlug("kicad"), filters({ levels: ["Expert", "Fluent"] }))).toBe(false);
  });
});

describe("sortSkills", () => {
  const tiles = items.filter((s) => s.parentSlug || s.slug === "figma");

  it("puts the strongest first", () => {
    expect(names(sortSkills(tiles, "strong"))).toEqual(["FMEA", ".NET", "3D printing", "C#", "Figma", "KiCad"]);
  });

  it("puts featured skills before the strongest", () => {
    const featured = tiles.map((s) => (s.slug === "kicad" ? { ...s, prominence: "Featured" as const } : s));
    expect(names(sortSkills(featured, "strong"))).toEqual(["KiCad", "FMEA", ".NET", "3D printing", "C#", "Figma"]);
  });

  it("puts the most used first", () => {
    expect(names(sortSkills(tiles, "used"))).toEqual(["C#", ".NET", "3D printing", "KiCad", "Figma", "FMEA"]);
  });

  it("puts the newest first and undated skills last", () => {
    expect(names(sortSkills(tiles, "new"))).toEqual([".NET", "Figma", "KiCad", "3D printing", "C#", "FMEA"]);
  });

  it("puts the most hours first, then the strongest", () => {
    const hours = (h: number) => ({ usage: skillUsage({ hours: h, hoursComplete: true }) });
    const list = [skill({ name: "A", slug: "a" }), skill({ name: "B", slug: "b", ...hours(300) }), skill({ name: "C", slug: "c", ...hours(900) }), skill({ name: "D", slug: "d", maturity: "Expert" })];

    expect(names(sortSkills(list, "hours"))).toEqual(["C", "B", "D", "A"]);
  });

  it("sorts by name", () => {
    expect(names(sortSkills([bySlug("kicad"), bySlug("csharp"), bySlug("figma")], "az"))).toEqual(["C#", "Figma", "KiCad"]);
  });
});

describe("skillGroups", () => {
  it("groups skills under their area, largest first and Other last, leaving areas out of the tiles", () => {
    const groups = skillGroups(items, defaultSkillFilters);

    expect(groups.map((g) => [g.name, g.href, g.meta])).toEqual([
      ["Hardware Development", "/skills/hardware-development", "3 skills · Fluent"],
      ["Software Development", "/skills/software-development", "2 skills · Expert"],
      ["Other", undefined, "1 skill"],
    ]);
    expect(names(groups[0].skills)).toEqual(["FMEA", "3D printing", "KiCad"]);
  });

  it("groups by maturity, strongest level first", () => {
    const groups = skillGroups(items, filters({ group: "maturity" }));
    expect(groups.map((g) => g.name)).toEqual(["Expert", "Fluent", "Working"]);
  });

  it("groups by kind under plural labels", () => {
    const groups = skillGroups(items, filters({ group: "kind" }));
    expect(groups.map((g) => g.name)).toEqual(["Tools", "Domains", "Frameworks", "Languages", "Methods"]);
  });

  it("drops groups the filters empty", () => {
    const groups = skillGroups(items, filters({ q: "additive" }));
    expect(groups.map((g) => [g.name, names(g.skills)])).toEqual([["Hardware Development", ["3D printing"]]]);
  });
});
