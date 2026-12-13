import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { getSkills } from "@/src/api/lupiraWebServerApi";
import SkillsPage from "./page";

vi.mock("@/src/api/lupiraWebServerApi", () => ({ getSkills: vi.fn() }));

describe("SkillsPage", () => {
  beforeEach(() => {
    vi.mocked(getSkills).mockReset();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("groups skills under their top-level skill and links each one", async () => {
    vi.mocked(getSkills).mockResolvedValue({
      status: 200,
      headers: new Headers(),
      data: [
        { id: "1", name: "Software Development", slug: "software-development", category: "Domain", maturity: "Expert" },
        { id: "2", name: "C#", slug: "csharp", category: "Language", maturity: "Fluent", parentSkillId: "1" },
        { id: "3", name: "Git", slug: "git", category: "Tool", maturity: "Working" },
      ],
    });

    render(await SkillsPage());

    const group = screen.getByRole("region", { name: "Software Development" });
    expect(within(group).getByRole("link", { name: "Software Development" })).toHaveAttribute("href", "/skills/software-development");
    expect(within(group).getByRole("link", { name: "C#" })).toHaveAttribute("href", "/skills/csharp");
    expect(within(group).getByRole("link", { name: "C#", description: "Fluent" })).toBeInTheDocument();
    const other = screen.getByRole("region", { name: "Other" });
    expect(within(other).getByRole("link", { name: "Git" })).toHaveAttribute("href", "/skills/git");
  });

  it("explains the maturity shades", async () => {
    vi.mocked(getSkills).mockResolvedValue({
      status: 200,
      headers: new Headers(),
      data: [{ id: "3", name: "Git", slug: "git", category: "Tool", maturity: "Working" }],
    });

    render(await SkillsPage());

    const legend = screen.getByRole("group", { name: "Maturity" });
    expect(within(legend).getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      "Aware",
      "Working",
      "Fluent",
      "Expert",
      "Teaching",
    ]);
  });

  it("shows an empty state when the backend fails", async () => {
    vi.mocked(getSkills).mockRejectedValue(new Error("502 Bad Gateway for /api/resume/skills"));

    render(await SkillsPage());

    expect(screen.getByText("Nothing published yet.")).toBeInTheDocument();
  });
});
