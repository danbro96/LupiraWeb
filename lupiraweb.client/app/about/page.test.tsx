import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { getEngagements, getMyInfo, getSkills } from "@/src/api/lupiraWebServerApi";
import type { Engagement, Skill } from "@/src/api/models";
import AboutPage from "./page";

vi.mock("@/src/api/lupiraWebServerApi", () => ({
  getMyInfo: vi.fn(),
  getEngagements: vi.fn(),
  getSkills: vi.fn(),
}));

const ok = <T,>(data: T) => ({ status: 200 as const, headers: new Headers(), data });

const engagement = (over: Partial<Engagement>): Engagement => ({
  id: "e",
  kind: "Employment",
  institution: "Org",
  titles: [],
  start: "2020-01-01",
  skills: [],
  projects: [],
  ...over,
});

const skill = (name: string, maturity: Skill["maturity"]): Skill => ({
  id: name,
  name,
  slug: name.toLowerCase(),
  category: "Language",
  maturity,
});

describe("AboutPage", () => {
  beforeEach(() => {
    vi.mocked(getMyInfo).mockReset().mockResolvedValue(
      ok({
        id: "1",
        fullName: "Ada Lovelace",
        email: "ada@example.com",
        phone: "+46 70 000 00 00",
        tagline: "Analyst",
        bio: "Writes programs.",
        githubUrl: "https://github.com/ada",
      })
    );
    vi.mocked(getEngagements).mockReset().mockResolvedValue(
      ok([
        engagement({ id: "a", institution: "Babbage & Co", title: "Engineer", start: "2023-02-01" }),
        engagement({ id: "b", institution: "Old Mill", title: "Fitter", start: "2015-01-01", end: "2018-06-30" }),
        engagement({ id: "c", institution: "Loom Works", title: "Drafter", start: "2019-01-01", end: "2022-12-31" }),
        engagement({ id: "d", kind: "Study", institution: "KTH", title: "Mechanical Engineering", start: "2012-08-01", end: "2014-06-30" }),
      ])
    );
    vi.mocked(getSkills).mockReset().mockResolvedValue(
      ok([skill("Csharp", "Expert"), skill("Cobol", "Aware"), skill("Git", "Fluent")])
    );
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("splits engagements into current role, previous roles and education", async () => {
    render(await AboutPage());

    const current = screen.getByRole("region", { name: "Current role" });
    expect(within(current).getByText("Engineer — Babbage & Co")).toBeInTheDocument();
    const previous = screen.getByRole("region", { name: "Previous roles" });
    expect(within(previous).getAllByText(/ — /).map((e) => e.textContent)).toEqual([
      "Drafter — Loom Works",
      "Fitter — Old Mill",
    ]);
    const education = screen.getByRole("region", { name: "Education" });
    expect(within(education).getByText("Mechanical Engineering — KTH")).toBeInTheDocument();
  });

  it("links the strongest skills to their pages", async () => {
    render(await AboutPage());

    const skills = screen.getByRole("region", { name: "Strongest skills" });
    expect(within(skills).getByRole("link", { name: "Csharp" })).toHaveAttribute("href", "/skills/csharp");
    expect(within(skills).getByRole("link", { name: "Git" })).toHaveAttribute("href", "/skills/git");
    expect(within(skills).queryByRole("link", { name: "Cobol" })).not.toBeInTheDocument();
    expect(within(skills).getByRole("link", { name: "All skills" })).toHaveAttribute("href", "/skills");
  });

  it("shows the profile and its contact details", async () => {
    render(await AboutPage());

    expect(screen.getByText("Writes programs.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "ada@example.com" })).toHaveAttribute("href", "mailto:ada@example.com");
    expect(screen.getByRole("link", { name: "ada" })).toHaveAttribute("href", "https://github.com/ada");
    expect(screen.getByRole("link", { name: "+46 70 000 00 00" })).toHaveAttribute("href", "tel:+46700000000");
  });

  it("still renders when the backend fails", async () => {
    vi.mocked(getMyInfo).mockRejectedValue(new Error("502 Bad Gateway for /api/resume/me"));
    vi.mocked(getEngagements).mockRejectedValue(new Error("502"));
    vi.mocked(getSkills).mockRejectedValue(new Error("502"));

    render(await AboutPage());

    expect(screen.getByRole("heading", { level: 1, name: "About" })).toBeInTheDocument();
    expect(screen.queryByText(/Bad Gateway/)).not.toBeInTheDocument();
  });
});
