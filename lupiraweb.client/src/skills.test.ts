import { describe, it, expect } from "vitest";
import type { Skill } from "@/src/api/models";
import { strongestByArea } from "./skills";

const skill = (id: string, name: string, over: Partial<Skill> = {}): Skill => ({
  id,
  name,
  slug: name.toLowerCase(),
  category: "Language",
  maturity: "Working",
  prominence: "Standard",
  ...over,
});

describe("strongestByArea", () => {
  it("lists each area's direct sub-skills at Fluent or above, strongest first", () => {
    const groups = strongestByArea([
      skill("1", "Software", { maturity: "Expert" }),
      skill("2", "Python", { parentSkillId: "1", maturity: "Fluent" }),
      skill("3", "Csharp", { parentSkillId: "1", maturity: "Expert" }),
      skill("4", "Dotnet", { parentSkillId: "3", maturity: "Expert" }),
      skill("5", "Cobol", { parentSkillId: "1", maturity: "Aware" }),
      skill("6", "Hobbies", { maturity: "Fluent" }),
      skill("7", "Knitting", { parentSkillId: "6", maturity: "Working" }),
      skill("8", "Ops"),
      skill("9", "Git", { parentSkillId: "8", maturity: "Fluent" }),
    ]);

    expect(groups.map((g) => [g.root?.name, g.skills.map((s) => s.name)])).toEqual([
      ["Ops", ["Git"]],
      ["Software", ["Csharp", "Python"]],
    ]);
  });

  it("puts featured skills first within their area, still Fluent or above", () => {
    const groups = strongestByArea([
      skill("1", "Software", { maturity: "Expert" }),
      skill("2", "Python", { parentSkillId: "1", maturity: "Fluent", prominence: "Featured" }),
      skill("3", "Csharp", { parentSkillId: "1", maturity: "Expert" }),
      skill("4", "Cobol", { parentSkillId: "1", maturity: "Working", prominence: "Featured" }),
      skill("5", "Welding", { maturity: "Fluent", prominence: "Featured" }),
      skill("6", "Juggling", { maturity: "Expert" }),
    ]);

    expect(groups.map((g) => [g.root?.name ?? null, g.skills.map((s) => s.name)])).toEqual([
      ["Software", ["Python", "Csharp"]],
      [null, ["Welding", "Juggling"]],
    ]);
  });

  it("ends with strong top-level skills that have no sub-skills", () => {
    const groups = strongestByArea([
      skill("1", "Welding", { maturity: "Fluent" }),
      skill("2", "Juggling", { maturity: "Working" }),
      skill("3", "Kicad", { parentSkillId: "unpublished", maturity: "Expert" }),
    ]);

    expect(groups.map((g) => [g.root?.name ?? null, g.skills.map((s) => s.name)])).toEqual([
      [null, ["Kicad", "Welding"]],
    ]);
  });
});
