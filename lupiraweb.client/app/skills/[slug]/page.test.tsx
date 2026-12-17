import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { notFound } from "next/navigation";
import { getSkill } from "@/src/api/lupiraWebServerApi";
import { ApiError } from "@/src/api/fetcher";
import { skillUsage } from "@/src/testing/dtos";
import SkillPage from "./page";

vi.mock("@/src/api/lupiraWebServerApi", () => ({ getSkill: vi.fn() }));
vi.mock("next/navigation", () => ({
  notFound: vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
}));

const params = (slug: string) => ({ params: Promise.resolve({ slug }) });

describe("SkillPage", () => {
  beforeEach(() => {
    vi.mocked(getSkill).mockReset();
  });

  it("shows the maturity history and where the skill was used", async () => {
    vi.mocked(getSkill).mockResolvedValue({
      status: 200,
      headers: new Headers(),
      data: {
        name: "C#",
        slug: "csharp",
        category: "Language",
        maturity: "Expert",
        parent: { name: "Software Development", slug: "software-development" },
        children: [{ name: "LINQ", slug: "linq", hours: null }],
        trajectory: [
          { occurredOn: "2016-03-01", maturity: "Working", reason: "First job" },
          { occurredOn: "2021-09-01", maturity: "Expert", reason: "Led the platform rewrite" },
        ],
        projects: [{ title: "LupiraWeb", slug: "lupiraweb", intensity: "Core", hours: 120, via: [] }],
        engagements: [{ institution: "Strivo", title: "Consultant", kind: "Employment", intensity: null }],
        usedWith: [],
        usage: skillUsage({ hours: 120, hoursComplete: true, coreProjects: 1, firstUsed: "2016-03-01", lastUsed: "2026-12-16", current: true }),
      },
    });

    render(await SkillPage(params("csharp")));

    expect(screen.getByRole("heading", { level: 1, name: "C#" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Software Development" })).toHaveAttribute("href", "/skills/software-development");
    expect(screen.getByRole("link", { name: "LINQ" })).toHaveAttribute("href", "/skills/linq");
    const history = screen.getByRole("region", { name: "Maturity over time" });
    expect(within(history).getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      expect.stringContaining("First job"),
      expect.stringContaining("Led the platform rewrite"),
    ]);
    const used = screen.getByRole("region", { name: "Used in" });
    expect(within(used).getByRole("link", { name: "LupiraWeb" })).toHaveAttribute("href", "/work/lupiraweb");
    expect(within(used).getByText("Consultant — Strivo")).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Often used with" })).not.toBeInTheDocument();
  });

  it("summarizes how much and how recently the skill was used", async () => {
    vi.mocked(getSkill).mockResolvedValue({
      status: 200,
      headers: new Headers(),
      data: {
        name: "C#",
        slug: "csharp",
        category: "Language",
        maturity: "Expert",
        parent: null,
        children: [],
        trajectory: [],
        projects: [
          { title: "LupiraWeb", slug: "lupiraweb", intensity: "Core", hours: 1234, via: [] },
          { title: "Spinner", slug: "spinner", intensity: "Touched", hours: null, via: [] },
        ],
        engagements: [],
        usedWith: [],
        usage: skillUsage({ hours: 1234, coreProjects: 1, firstUsed: "2016-03-01", lastUsed: "2026-12-16", current: true }),
      },
    });

    render(await SkillPage(params("csharp")));

    const usage = screen.getByRole("region", { name: "Usage" });
    expect(within(usage).getByText("at least ~1,200 h")).toBeInTheDocument();
    expect(within(usage).getByText("2 projects, 1 core")).toBeInTheDocument();
    expect(within(usage).getByText("Since 2016, in use")).toBeInTheDocument();
    const used = screen.getByRole("region", { name: "Used in" });
    const [core, touched] = within(used).getAllByRole("listitem");
    expect(core).toHaveTextContent("Core");
    expect(core).toHaveTextContent("~1,200 h");
    expect(touched).not.toHaveTextContent("Core");
  });

  it("leaves the usage card out for a skill nobody linked", async () => {
    vi.mocked(getSkill).mockResolvedValue({
      status: 200,
      headers: new Headers(),
      data: {
        name: "Welding",
        slug: "welding",
        category: "Other",
        maturity: "Working",
        parent: null,
        children: [],
        trajectory: [],
        projects: [],
        engagements: [],
        usedWith: [],
        usage: skillUsage(),
      },
    });

    render(await SkillPage(params("welding")));

    expect(screen.queryByRole("region", { name: "Usage" })).not.toBeInTheDocument();
  });

  it("links the skills it is often used with", async () => {
    vi.mocked(getSkill).mockResolvedValue({
      status: 200,
      headers: new Headers(),
      data: {
        name: "C#",
        slug: "csharp",
        category: "Language",
        maturity: "Expert",
        parent: null,
        children: [],
        trajectory: [],
        projects: [],
        engagements: [],
        usedWith: [
          { name: "SQL", slug: "sql" },
          { name: "Docker", slug: "docker" },
        ],
        usage: skillUsage(),
      },
    });

    render(await SkillPage(params("csharp")));

    const usedWith = screen.getByRole("region", { name: "Often used with" });
    expect(within(usedWith).getAllByRole("link").map((l) => [l.textContent, l.getAttribute("href")])).toEqual([
      ["SQL", "/skills/sql"],
      ["Docker", "/skills/docker"],
    ]);
  });

  it("serves not-found for an unknown skill", async () => {
    vi.mocked(getSkill).mockRejectedValue(new ApiError(404, "404 Not Found for /api/skills/cobol"));

    await expect(SkillPage(params("cobol"))).rejects.toThrow("NEXT_NOT_FOUND");
    expect(notFound).toHaveBeenCalled();
  });

  it("breaks a parent down by child and names the children each project used", async () => {
    vi.mocked(getSkill).mockResolvedValue({
      status: 200,
      headers: new Headers(),
      data: {
        name: "CAD",
        slug: "cad",
        category: "Tool",
        maturity: "Fluent",
        parent: null,
        children: [
          { name: "SolidWorks", slug: "solidworks", hours: 1000 },
          { name: "Autodesk Inventor", slug: "autodesk-inventor", hours: 100 },
          { name: "FreeCAD", slug: "freecad", hours: null },
        ],
        trajectory: [],
        projects: [{ title: "CoreXY printer", slug: "corexy", intensity: "Core", hours: 30, via: ["Autodesk Inventor", "SolidWorks"] }],
        engagements: [],
        usedWith: [],
        usage: skillUsage({ hours: 30, coreProjects: 1, firstUsed: "2020-01-01" }),
      },
    });

    render(await SkillPage(params("cad")));

    const includes = within(screen.getByRole("region", { name: "Includes" })).getAllByRole("listitem");
    expect(includes.map((li) => li.textContent)).toEqual([
      expect.stringMatching(/SolidWorks.*~1,000 h/),
      expect.stringMatching(/Autodesk Inventor.*~100 h/),
      expect.not.stringContaining(" h"),
    ]);
    expect(within(includes[0]).getByRole("link", { name: "SolidWorks" })).toHaveAttribute("href", "/skills/solidworks");
    const used = within(screen.getByRole("region", { name: "Used in" })).getAllByRole("listitem");
    expect(used[0]).toHaveTextContent("via Autodesk Inventor, SolidWorks");
  });
});
