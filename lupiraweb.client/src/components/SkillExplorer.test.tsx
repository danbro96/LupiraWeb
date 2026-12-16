import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { SkillItemDto } from "@/src/api/models";
import { defaultSkillFilters, type SkillFilters } from "@/src/skillFilters";
import { skillUsage } from "@/src/testing/dtos";
import SkillExplorer from "./SkillExplorer";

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
  skill({ name: ".NET", slug: "net", parentSlug: "csharp", category: "Framework", maturity: "Fluent", since: "2024-09-02", projectCount: 7 }),
  skill({ name: "Hardware Development", slug: "hardware-development", category: "Domain", maturity: "Fluent" }),
  skill({ name: "3D printing", slug: "3d-printing", parentSlug: "hardware-development", category: "Domain", maturity: "Fluent", aliases: ["Additive manufacturing"], since: "2013-02-01", projectCount: 3 }),
  skill({ name: "KiCad", slug: "kicad", parentSlug: "hardware-development", since: "2016-05-01", projectCount: 2 }),
  skill({ name: "Figma", slug: "figma", since: "2020-01-01", projectCount: 1 }),
];

const renderExplorer = (initial: Partial<SkillFilters> = {}) =>
  render(<SkillExplorer items={items} initial={{ ...defaultSkillFilters, ...initial }} />);

const groupNames = () => screen.queryAllByRole("heading", { level: 2 }).map((h) => h.textContent);

const tiles = (region: string) =>
  within(screen.getByRole("region", { name: region }))
    .getAllByRole("listitem")
    .map((li) => li.textContent);

const lastUrl = () => vi.mocked(window.history.replaceState).mock.lastCall?.[2];

describe("SkillExplorer", () => {
  beforeEach(() => {
    vi.spyOn(window.history, "replaceState").mockImplementation(() => {});
  });

  it("groups skills under their area, linking the area and each skill", () => {
    renderExplorer();

    expect(groupNames()).toEqual(["Hardware Development", "Software Development", "Other"]);
    const hardware = screen.getByRole("region", { name: "Hardware Development" });
    expect(within(hardware).getByRole("link", { name: "Hardware Development" })).toHaveAttribute("href", "/skills/hardware-development");
    expect(within(hardware).getByRole("link", { name: "KiCad", description: "Working" })).toHaveAttribute("href", "/skills/kicad");
    expect(screen.getByText("5 skills")).toBeInTheDocument();
  });

  it("regroups by maturity and writes the URL", async () => {
    renderExplorer();
    const groupBy = screen.getByRole("group", { name: "Group by" });
    await userEvent.click(within(groupBy).getByRole("button", { name: "Maturity" }));

    expect(within(groupBy).getByRole("button", { name: "Maturity" })).toHaveAttribute("aria-pressed", "true");
    expect(groupNames()).toEqual(["Fluent", "Working"]);
    expect(lastUrl()).toBe("?group=maturity");
  });

  it("filters by maturity level and shows all levels again", async () => {
    renderExplorer();
    const levels = screen.getByRole("group", { name: "Maturity" });
    expect(within(levels).getAllByRole("button").map((b) => b.textContent)).toEqual(["Aware", "Working", "Fluent", "Expert", "Teaching"]);

    await userEvent.click(within(levels).getByRole("button", { name: "Working" }));
    expect(tiles("Hardware Development")).toEqual(["KiCad"]);
    expect(groupNames()).toEqual(["Hardware Development", "Other"]);
    expect(screen.getByText("2 of 5 skills")).toBeInTheDocument();
    expect(lastUrl()).toBe("?level=Working");

    await userEvent.click(screen.getByRole("button", { name: "Show all levels" }));
    expect(screen.getByText("5 skills")).toBeInTheDocument();
  });

  it("finds a skill by an alias", async () => {
    renderExplorer();
    await userEvent.type(screen.getByRole("searchbox", { name: "Search skills" }), "additive");

    expect(groupNames()).toEqual(["Hardware Development"]);
    expect(tiles("Hardware Development")).toEqual(["3D printing"]);
    expect(lastUrl()).toBe("?q=additive");
  });

  it("puts the most used first and shows their counts", async () => {
    renderExplorer();
    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Sort" }), "used");

    expect(tiles("Software Development")).toEqual(["C# 8 projects", ".NET 7 projects"]);
    expect(lastUrl()).toBe("?sort=used");
  });

  it("puts the most hours first and shows them", async () => {
    const hours = (n: number) => skillUsage({ hours: n, hoursComplete: true, coreProjects: 1 });
    const withHours = items.map((s) => (s.slug === "csharp" ? { ...s, usage: hours(1234) } : s.slug === "net" ? { ...s, usage: hours(300) } : s));
    render(<SkillExplorer items={withHours} initial={{ ...defaultSkillFilters, sort: "hours" }} />);

    expect(tiles("Software Development")).toEqual(["C# ~1,200 h", ".NET ~300 h"]);
  });

  it("starts from the filters in the URL", () => {
    renderExplorer({ group: "kind", levels: ["Fluent"] });

    expect(groupNames()).toEqual(["Domains", "Frameworks", "Languages"]);
    const levels = screen.getByRole("group", { name: "Maturity" });
    expect(within(levels).getByRole("button", { name: "Fluent" })).toHaveAttribute("aria-pressed", "true");
    expect(within(levels).getByRole("button", { name: "Working" })).toHaveAttribute("aria-pressed", "false");
  });

  it("offers a way out when nothing matches", async () => {
    renderExplorer({ q: "cobol" });
    expect(screen.getByText("Nothing matches.")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(screen.getByText("5 skills")).toBeInTheDocument();
  });
});
