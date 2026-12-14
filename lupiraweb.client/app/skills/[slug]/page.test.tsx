import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { notFound } from "next/navigation";
import { getSkill } from "@/src/api/lupiraWebServerApi";
import { ApiError } from "@/src/api/fetcher";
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
        children: [{ name: "LINQ", slug: "linq" }],
        trajectory: [
          { occurredOn: "2016-03-01", maturity: "Working", reason: "First job" },
          { occurredOn: "2021-09-01", maturity: "Expert", reason: "Led the platform rewrite" },
        ],
        projects: [{ title: "LupiraWeb", slug: "lupiraweb" }],
        engagements: [{ institution: "Strivo", title: "Consultant", kind: "Employment" }],
        usedWith: [],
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

  it("links the skills it is often used with", async () => {
    vi.mocked(getSkill).mockResolvedValue({
      status: 200,
      headers: new Headers(),
      data: {
        name: "C#",
        slug: "csharp",
        category: "Language",
        maturity: "Expert",
        children: [],
        trajectory: [],
        projects: [],
        engagements: [],
        usedWith: [
          { name: "SQL", slug: "sql" },
          { name: "Docker", slug: "docker" },
        ],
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
});
