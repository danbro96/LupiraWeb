import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { getEngagements, getProjects } from "@/src/api/lupiraWebServerApi";
import type { Engagement, Project } from "@/src/api/models";
import ExperiencePage from "./page";

vi.mock("@/src/api/lupiraWebServerApi", () => ({ getEngagements: vi.fn(), getProjects: vi.fn() }));

const ok = <T,>(data: T) => ({ status: 200 as const, headers: new Headers(), data });

const project = (over: Partial<Project>): Project => ({
  id: "p",
  kind: "Professional",
  title: "P",
  slug: "p",
  skills: [],
  ...over,
});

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

describe("ExperiencePage", () => {
  beforeEach(() => {
    vi.mocked(getEngagements).mockReset().mockResolvedValue(
      ok([
        engagement({ id: "a", institution: "KTH", kind: "Study", title: "Mechanical Engineering", start: "2012-08-01", end: "2014-06-30" }),
        engagement({
          id: "b",
          institution: "Strivo",
          title: "Consultant",
          titles: [
            { titleId: "t2", text: "Consultant", from: "2024-01-01" },
            { titleId: "t1", text: "Trainee", from: "2023-02-01", to: "2023-12-31" },
          ],
          start: "2023-02-01",
          projects: [project({ id: "p1", title: "Cloud move", slug: "cloud-move", engagementId: "b" })],
          skills: [{ id: "s", name: "C#", slug: "csharp", category: "Language", maturity: "Expert", prominence: "Standard" }],
        }),
      ])
    );
    vi.mocked(getProjects).mockReset().mockResolvedValue(
      ok([
        project({ id: "p1", title: "Cloud move", slug: "cloud-move", engagementId: "b" }),
        project({ id: "p2", title: "Home lab", slug: "home-lab", start: "2019-05-01", kind: "Personal" }),
      ])
    );
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("lists engagements and standalone projects newest first under their start year", async () => {
    render(await ExperiencePage());

    expect(screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual(["Timeline", "2023", "2019", "2012"]);
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual([
      "Trainee → Consultant — Strivo",
      "Home lab",
      "Mechanical Engineering — KTH",
    ]);
    expect(within(screen.getByRole("article", { name: "Mechanical Engineering — KTH" })).getByText(/Study/)).toBeInTheDocument();
  });

  it("links nested projects to their case studies and skills to their pages", async () => {
    render(await ExperiencePage());

    const strivo = screen.getByRole("article", { name: "Trainee → Consultant — Strivo" });
    expect(within(strivo).getByRole("link", { name: "Cloud move" })).toHaveAttribute("href", "/work/cloud-move");
    expect(within(strivo).getByRole("link", { name: "C#" })).toHaveAttribute("href", "/skills/csharp");
    expect(screen.getByRole("link", { name: "Home lab" })).toHaveAttribute("href", "/work/home-lab");
    expect(screen.getAllByRole("link", { name: "Cloud move" })).toHaveLength(1);
  });

  it("shows the first four skills of an entry and counts the rest", async () => {
    const skills = ["A", "B", "C", "D", "E", "F"].map((name) => ({ id: name, name, slug: name.toLowerCase(), category: "Tool" as const, maturity: "Working" as const, prominence: "Standard" as const }));
    vi.mocked(getProjects).mockResolvedValue(ok([project({ id: "p2", title: "Home lab", slug: "home-lab", start: "2019-05-01", skills })]));

    render(await ExperiencePage());

    const lab = screen.getByRole("article", { name: "Home lab" });
    expect(within(lab).getAllByRole("link").map((a) => a.textContent)).toEqual(["Home lab", "A", "B", "C", "D"]);
    expect(within(lab).getByText("+2")).toBeInTheDocument();
  });

  it("marks ongoing engagements as current", async () => {
    render(await ExperiencePage());

    expect(within(screen.getByRole("article", { name: "Trainee → Consultant — Strivo" })).getByText("Now")).toBeInTheDocument();
    expect(
      within(screen.getByRole("article", { name: "Mechanical Engineering — KTH" })).queryByText("Now")
    ).not.toBeInTheDocument();
  });

  it("charts engagements on a timeline, newest first", async () => {
    render(await ExperiencePage());

    const timeline = screen.getByRole("region", { name: "Timeline" });
    expect(within(timeline).getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      "Consultant — Strivo, Feb 2023 – present",
      "Mechanical Engineering — KTH, Aug 2012 – Jun 2014",
    ]);
  });

  it("shows an empty state when the backend fails", async () => {
    vi.mocked(getEngagements).mockRejectedValue(new Error("502 Bad Gateway"));
    vi.mocked(getProjects).mockRejectedValue(new Error("502 Bad Gateway"));

    render(await ExperiencePage());

    expect(screen.getByText("Nothing published yet.")).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Timeline" })).not.toBeInTheDocument();
  });
});
