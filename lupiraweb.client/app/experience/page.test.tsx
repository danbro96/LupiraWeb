import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { getEngagements, getSkills } from "@/src/api/lupiraWebServerApi";
import type { Engagement, Skill } from "@/src/api/models";
import ExperiencePage from "./page";

vi.mock("@/src/api/lupiraWebServerApi", () => ({ getEngagements: vi.fn(), getSkills: vi.fn() }));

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

describe("ExperiencePage", () => {
  beforeEach(() => {
    vi.mocked(getEngagements).mockReset().mockResolvedValue(
      ok([
        engagement({ id: "kth", institution: "KTH", kind: "Study", title: "Mechanical Engineering", start: "2016-08-01", end: "2018-06-30" }),
        engagement({
          id: "ff",
          institution: "Firefly AB",
          start: "2016-02-15",
          end: "2022-03-31",
          titles: [
            { titleId: "t1", text: "Intern", from: "2016-02-15", to: "2017-08-15" },
            { titleId: "t2", text: "Design Engineer", from: "2017-08-16", to: "2021-04-14" },
            { titleId: "t3", text: "Production Technician", from: "2021-04-15", to: "2022-03-31" },
          ],
          summary: "Mechanical development.",
          projects: [{ id: "p1", kind: "Professional", title: "Test bench", slug: "test-bench", skills: [], engagementId: "ff" }],
          skills: [{ id: "s", name: "C#", slug: "csharp", category: "Language", maturity: "Expert", prominence: "Standard" }],
        }),
        engagement({
          id: "st",
          institution: "Strivo AB",
          start: "2024-09-01",
          titles: [{ titleId: "t4", text: "System Developer", from: "2024-09-01" }],
        }),
      ])
    );
    vi.mocked(getSkills).mockReset().mockResolvedValue(
      ok([skill("Software", "Fluent"), skill("Csharp", "Expert", "Software"), skill("Welding", "Fluent")])
    );
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("lists organizations on a spine, current first and studies last", async () => {
    render(await ExperiencePage());

    const spine = screen.getByRole("list", { name: "Career" });
    expect(within(spine).getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual([
      "Strivo AB",
      "Firefly AB",
      "KTH",
    ]);
  });

  it("puts a year and how the engagement ended beside each entry", async () => {
    render(await ExperiencePage());

    const rows = screen.getByRole("list", { name: "Career" }).querySelectorAll(":scope > li");
    expect([...rows].map((r) => r.querySelector("[data-spine-year]")?.textContent)).toEqual(["2024– now", "2016– 2022", "2016– 2018"]);
  });

  it("writes out every title with its own period, newest first", async () => {
    render(await ExperiencePage());

    const titles = within(screen.getByRole("article", { name: "Firefly AB" })).getByRole("list", { name: "Titles" });
    expect(within(titles).getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      "Production TechnicianApr 2021 – Mar 2022",
      "Design EngineerAug 2017 – Apr 2021",
      "InternFeb 2016 – Aug 2017",
    ]);
  });

  it("marks each entry with a briefcase for work or a graduation cap for study, not initials", async () => {
    render(await ExperiencePage());

    const glyph = (name: string) => screen.getByRole("article", { name }).querySelector("svg[data-glyph]")?.getAttribute("data-glyph");
    expect([glyph("Strivo AB"), glyph("Firefly AB"), glyph("KTH")]).toEqual(["work", "work", "study"]);
    expect(within(screen.getByRole("article", { name: "Strivo AB" })).queryByText("S")).not.toBeInTheDocument();
  });

  it("marks a study and shows it without projects or skills chrome", async () => {
    render(await ExperiencePage());

    const kth = screen.getByRole("article", { name: "KTH" });
    expect(within(kth).getByText("Studies")).toBeInTheDocument();
    expect(within(kth).getByText("Mechanical Engineering")).toBeInTheDocument();
  });

  it("links nested projects to their case studies and skills to their pages", async () => {
    render(await ExperiencePage());

    const firefly = screen.getByRole("article", { name: "Firefly AB" });
    expect(within(firefly).getByRole("link", { name: /Test bench/ })).toHaveAttribute("href", "/work/test-bench");
    expect(within(firefly).getByRole("link", { name: "C#" })).toHaveAttribute("href", "/skills/csharp");
  });

  it("keeps an anchor on every entry for search results to land on", async () => {
    render(await ExperiencePage());

    expect(screen.getByRole("heading", { name: "Firefly AB" })).toHaveAttribute("id", "engagement-ff");
  });

  it("marks ongoing engagements as current", async () => {
    render(await ExperiencePage());

    expect(within(screen.getByRole("article", { name: "Strivo AB" })).getByText("Now")).toBeInTheDocument();
    expect(within(screen.getByRole("article", { name: "Firefly AB" })).queryByText("Now")).not.toBeInTheDocument();
  });

  it("offers the résumé PDF and the personal projects", async () => {
    render(await ExperiencePage());

    expect(screen.getByRole("link", { name: "Download resumé (PDF)" })).toHaveAttribute("href", "/api/resume/pdf");
    expect(screen.getByRole("link", { name: /Work/ })).toHaveAttribute("href", "/work?kind=Personal,OpenSource");
  });

  it("groups the strongest skills by area", async () => {
    render(await ExperiencePage());

    const skills = screen.getByRole("region", { name: "Strongest skills" });
    expect(within(within(skills).getByRole("group", { name: "Software" })).getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual([
      "/skills/software",
      "/skills/csharp",
    ]);
    expect(within(skills).getByRole("link", { name: "All skills" })).toHaveAttribute("href", "/skills");
  });

  it("shows an empty state when the backend fails", async () => {
    vi.mocked(getEngagements).mockRejectedValue(new Error("502 Bad Gateway"));
    vi.mocked(getSkills).mockRejectedValue(new Error("502 Bad Gateway"));

    render(await ExperiencePage());

    expect(screen.getByText("Nothing published yet.")).toBeInTheDocument();
    expect(screen.queryByRole("list", { name: "Career" })).not.toBeInTheDocument();
  });
});
