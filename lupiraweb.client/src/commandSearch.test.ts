import { describe, it, expect } from "vitest";
import type { Engagement, SkillItemDto, WorkItemDto } from "@/src/api/models";
import { engagement as engagementDto, skillUsage, titleEpoch, workItem, workMedia } from "@/src/testing/dtos";
import { commandIndex, latestWork, searchCommands, splitMatch } from "./commandSearch";

const work = (slug: string, title: string, start: string, extra: Partial<WorkItemDto> = {}): WorkItemDto =>
  workItem({ slug, title, start, ...extra });

const skill = (slug: string, name: string, extra: Partial<SkillItemDto> = {}): SkillItemDto => ({
  slug,
  name,
  parentSlug: null,
  category: "Tool",
  maturity: "Working",
  aliases: [],
  since: null,
  projectCount: 0,
  prominence: "Standard",
  usage: skillUsage(),
  ...extra,
});

const engagement = (id: string, institution: string, start: string, extra: Partial<Engagement> = {}): Engagement =>
  engagementDto({ id, institution, start, ...extra });

const titles = (results: ReturnType<typeof searchCommands>) =>
  results.map((r) => [r.group, r.entries.map((e) => e.title)]);

describe("commandIndex", () => {
  it("links each entry to its page", () => {
    const index = commandIndex(
      [work("portal", "Customer portal", "2025-08-13", { thumbnail: workMedia({ url: "https://cdn/t.jpg", mimeType: "image/jpeg", altText: "", role: "Thumbnail" }) })],
      [skill("csharp", "C#", { category: "Language", maturity: "Fluent" })],
      [engagement("e1", "Strivo AB", "2024-09-02", { titles: [titleEpoch({ titleId: "t", text: "System Developer", from: "2024-09-02" })] })]
    );

    expect(index).toEqual([
      expect.objectContaining({ group: "Work", title: "Customer portal", meta: "2025 · Professional", badge: "Shipped", href: "/work/portal", thumbnail: "https://cdn/t.jpg" }),
      expect.objectContaining({ group: "Skills", title: "C#", meta: "Language", badge: "Fluent", href: "/skills/csharp" }),
      expect.objectContaining({ group: "Experience", title: "Strivo AB", meta: "System Developer · Sep 2024 – present", href: "/experience#engagement-e1" }),
    ]);
  });

  it("orders work newest first and skills strongest first", () => {
    const index = commandIndex(
      [work("old", "Old", "2020-01-01"), work("new", "New", "2026-01-01")],
      [skill("a", "Alpha"), skill("b", "Beta", { maturity: "Expert" })],
      []
    );

    expect(index.map((e) => e.title)).toEqual(["New", "Old", "Beta", "Alpha"]);
  });
});

describe("searchCommands", () => {
  const index = commandIndex(
    [
      work("app", "Strivo's mobile app", "2026-06-09", { organizationName: "Strivo AB" }),
      work("scanner", "Card scanner", "2026-05-03", { skills: [{ name: "Azure", slug: "azure" }] }),
    ],
    [
      skill("azure", "Azure", { category: "Platform" }),
      skill("csharp", "C#", { aliases: ["csharp"] }),
      skill("devops", "Azure DevOps"),
    ],
    [engagement("e1", "Strivo AB", "2024-09-02", { summary: "Moved the team to Azure DevOps pipelines." })]
  );

  it("groups hits as work, skills, then experience", () => {
    expect(titles(searchCommands(index, "strivo"))).toEqual([
      ["Work", ["Strivo's mobile app"]],
      ["Experience", ["Strivo AB"]],
    ]);
  });

  it("ranks a title that starts with the query above other hits", () => {
    expect(titles(searchCommands(index, "azure"))).toEqual([
      ["Work", ["Card scanner"]],
      ["Skills", ["Azure", "Azure DevOps"]],
      ["Experience", ["Strivo AB"]],
    ]);
  });

  it("finds a skill by its alias, ignoring case", () => {
    expect(titles(searchCommands(index, "CSHARP"))).toEqual([["Skills", ["C#"]]]);
  });

  it("returns nothing for a blank or unmatched query", () => {
    expect(searchCommands(index, "  ")).toEqual([]);
    expect(searchCommands(index, "cobol")).toEqual([]);
  });

  it("caps each group and hands the rest to the explorer", () => {
    const many = commandIndex([], Array.from({ length: 7 }, (_, i) => skill(`s${i}`, `Tool ${i}`)), []);

    const [skills] = searchCommands(many, "tool", 5);

    expect(skills.entries).toHaveLength(5);
    expect(skills.total).toBe(7);
    expect(skills.moreHref).toBe("/skills?q=tool");
  });

  it("leaves out the explorer link when every hit fits", () => {
    expect(searchCommands(index, "strivo")[0].moreHref).toBeUndefined();
  });
});

describe("latestWork", () => {
  it("takes the newest work entries", () => {
    const index = commandIndex(
      ["2021", "2026", "2024", "2025"].map((y) => work(y, `Work ${y}`, `${y}-01-01`)),
      [skill("a", "Alpha")],
      []
    );

    expect(latestWork(index).map((e) => e.title)).toEqual(["Work 2026", "Work 2025", "Work 2024"]);
  });
});

describe("splitMatch", () => {
  it("splits around the first case-insensitive match", () => {
    expect(splitMatch("Azure DevOps", "devops")).toEqual(["Azure ", "DevOps", ""]);
  });

  it("returns null without a match", () => {
    expect(splitMatch("Azure", "git")).toBeNull();
    expect(splitMatch("Azure", "")).toBeNull();
  });
});
