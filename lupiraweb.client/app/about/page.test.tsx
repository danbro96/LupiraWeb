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

const skill = (name: string, maturity: Skill["maturity"], parentSkillId?: string): Skill => ({
  id: name,
  name,
  slug: name.toLowerCase(),
  category: "Language",
  maturity,
  parentSkillId,
  prominence: "Standard",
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
        engagement({
          id: "f",
          institution: "Firefly AB",
          title: "Production Technician",
          start: "2016-02-15",
          end: "2022-03-31",
          titles: [
            { titleId: "t3", text: "Production Technician", from: "2021-04-15" },
            { titleId: "t1", text: "Intern", from: "2016-02-15", to: "2017-08-15" },
            { titleId: "t2", text: "Design Engineer", from: "2017-08-16", to: "2021-04-14" },
          ],
        }),
        engagement({ id: "d", kind: "Study", institution: "KTH", title: "Mechanical Engineering", start: "2012-08-01", end: "2014-06-30" }),
      ])
    );
    vi.mocked(getSkills).mockReset().mockResolvedValue(
      ok([
        skill("Software", "Fluent"),
        skill("Csharp", "Expert", "Software"),
        skill("Dotnet", "Expert", "Csharp"),
        skill("Cobol", "Aware", "Software"),
        skill("Ops", "Working"),
        skill("Git", "Fluent", "Ops"),
        skill("Welding", "Fluent"),
      ])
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
      "Intern → Design Engineer → Production Technician — Firefly AB",
      "Fitter — Old Mill",
    ]);
    const education = screen.getByRole("region", { name: "Education" });
    expect(within(education).getByText("Mechanical Engineering — KTH")).toBeInTheDocument();
  });

  it("groups the strongest skills by area and links them", async () => {
    render(await AboutPage());

    const skills = screen.getByRole("region", { name: "Strongest skills" });
    const software = within(skills).getByRole("group", { name: "Software" });
    expect(within(software).getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual([
      "/skills/software",
      "/skills/csharp",
    ]);
    expect(within(skills).getByRole("group", { name: "Ops" })).toHaveTextContent("Git");
    expect(within(skills).getByRole("group", { name: "Other" })).toHaveTextContent("Welding");
    expect(within(skills).queryByText("Dotnet")).not.toBeInTheDocument();
    expect(within(skills).queryByText("Cobol")).not.toBeInTheDocument();
    expect(within(skills).getByRole("link", { name: "All skills" })).toHaveAttribute("href", "/skills");
  });

  it("shows the profile and its contact details", async () => {
    render(await AboutPage());

    expect(screen.getByText("Writes programs.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "ada@example.com" })).toHaveAttribute("href", "mailto:ada@example.com");
    expect(screen.getByRole("link", { name: "ada" })).toHaveAttribute("href", "https://github.com/ada");
    expect(screen.getByRole("link", { name: "+46 70 000 00 00" })).toHaveAttribute("href", "tel:+46700000000");
  });

  it("shows the portrait next to the header", async () => {
    render(await AboutPage());

    expect(screen.getByRole("img", { name: "Ada Lovelace" }).getAttribute("src")).toContain("portrait.png");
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
