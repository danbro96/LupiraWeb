import { describe, it, expect } from "vitest";
import type { Skill } from "@/src/api/models";
import { groupSkills } from "./skills";

const skill = (id: string, name: string, over: Partial<Skill> = {}): Skill => ({
  id,
  name,
  slug: name.toLowerCase(),
  category: "Language",
  maturity: "Working",
  ...over,
});

describe("groupSkills", () => {
  it("files every descendant under its top-level skill, strongest first", () => {
    const groups = groupSkills([
      skill("2", "Web", { category: "Domain" }),
      skill("1", "Backend", { category: "Domain" }),
      skill("3", "Dotnet", { parentSkillId: "1", maturity: "Working" }),
      skill("4", "Csharp", { parentSkillId: "3", maturity: "Expert" }),
      skill("5", "React", { parentSkillId: "2" }),
    ]);

    expect(groups.map((g) => [g.root?.name, g.skills.map((s) => s.name)])).toEqual([
      ["Backend", ["Csharp", "Dotnet"]],
      ["Web", ["React"]],
    ]);
  });

  it("puts standalone skills and orphans of hidden parents in a trailing group", () => {
    const groups = groupSkills([
      skill("1", "Backend"),
      skill("2", "Dotnet", { parentSkillId: "1" }),
      skill("3", "Git"),
      skill("4", "Kicad", { parentSkillId: "unpublished", maturity: "Fluent" }),
    ]);

    expect(groups.map((g) => [g.root?.name ?? null, g.skills.map((s) => s.name)])).toEqual([
      ["Backend", ["Dotnet"]],
      [null, ["Kicad", "Git"]],
    ]);
  });
});
