import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { listSkills } from "@/src/api/lupiraWebServerApi";
import type { SkillItemDto } from "@/src/api/models";
import { skillUsage } from "@/src/testing/dtos";
import SkillsPage from "./page";

vi.mock("@/src/api/lupiraWebServerApi", () => ({ listSkills: vi.fn() }));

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

const ok = (data: SkillItemDto[]) => ({ status: 200 as const, headers: new Headers(), data });

describe("SkillsPage", () => {
  beforeEach(() => {
    vi.mocked(listSkills).mockReset();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("groups skills under their area and links each one", async () => {
    vi.mocked(listSkills).mockResolvedValue(
      ok([
        skill({ name: "Software Development", slug: "software-development", category: "Domain", maturity: "Expert" }),
        skill({ name: "C#", slug: "csharp", parentSlug: "software-development", category: "Language", maturity: "Fluent" }),
        skill({ name: "Git", slug: "git" }),
      ])
    );

    render(await SkillsPage({ searchParams: Promise.resolve({}) }));

    const group = screen.getByRole("region", { name: "Software Development" });
    expect(within(group).getByRole("link", { name: "Software Development" })).toHaveAttribute("href", "/skills/software-development");
    expect(within(group).getByRole("link", { name: "C#", description: "Fluent" })).toHaveAttribute("href", "/skills/csharp");
    const other = screen.getByRole("region", { name: "Other" });
    expect(within(other).getByRole("link", { name: "Git" })).toHaveAttribute("href", "/skills/git");
  });

  it("applies the filters in the URL", async () => {
    vi.mocked(listSkills).mockResolvedValue(
      ok([skill({ name: "C#", slug: "csharp", maturity: "Fluent" }), skill({ name: "Git", slug: "git" })])
    );

    render(await SkillsPage({ searchParams: Promise.resolve({ level: "Fluent" }) }));

    expect(screen.getByRole("link", { name: "C#" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Git" })).not.toBeInTheDocument();
    expect(screen.getByText("1 of 2 skills")).toBeInTheDocument();
  });

  it("shows an empty state when the backend fails", async () => {
    vi.mocked(listSkills).mockRejectedValue(new Error("502 Bad Gateway for /api/skills"));

    render(await SkillsPage({ searchParams: Promise.resolve({}) }));

    expect(screen.getByText("Nothing published yet.")).toBeInTheDocument();
  });
});
