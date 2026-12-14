import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { getEngagements, getMyInfo, getSkills, listWork } from "@/src/api/lupiraWebServerApi";
import LandingPage from "./page";

vi.mock("@/src/api/lupiraWebServerApi", () => ({
  getMyInfo: vi.fn(),
  listWork: vi.fn(),
  getSkills: vi.fn(),
  getEngagements: vi.fn(),
}));

const ada = { status: 200 as const, data: { id: "1", fullName: "Ada Lovelace", email: "a@example.com" }, headers: new Headers() };

describe("LandingPage", () => {
  beforeEach(() => {
    vi.mocked(getMyInfo).mockReset();
    vi.mocked(listWork).mockReset().mockResolvedValue({ status: 200, data: [], headers: new Headers() });
    vi.mocked(getSkills).mockReset().mockResolvedValue({ status: 200, data: [], headers: new Headers() });
    vi.mocked(getEngagements).mockReset().mockResolvedValue({ status: 200, data: [], headers: new Headers() });
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("greets with the profile name", async () => {
    vi.mocked(getMyInfo).mockResolvedValue({
      status: 200,
      data: { id: "1", fullName: "Ada Lovelace", email: "a@example.com" },
      headers: new Headers(),
    });

    render(await LandingPage());

    expect(
      screen.getByRole("heading", { level: 1, name: "Hi, I'm Ada Lovelace" })
    ).toBeInTheDocument();
  });

  it("falls back without exposing the backend error to visitors", async () => {
    vi.mocked(getMyInfo).mockRejectedValue(
      new Error("502 Bad Gateway for /api/resume/me")
    );

    render(await LandingPage());

    expect(
      screen.getByRole("heading", { level: 1, name: "Welcome" })
    ).toBeInTheDocument();
    expect(screen.queryByText(/Bad Gateway/)).not.toBeInTheDocument();
    expect(screen.queryByText(/I'm Daniel/)).not.toBeInTheDocument();
    expect(console.error).toHaveBeenCalled();
  });

  it("indexes all published work", async () => {
    vi.mocked(getMyInfo).mockRejectedValue(new Error("down"));
    vi.mocked(listWork).mockResolvedValue({
      status: 200,
      headers: new Headers(),
      data: ["a", "b", "c", "d"].map((slug) => ({ slug, title: `Work ${slug}`, kind: "Professional" as const, status: "Shipped" as const, skills: [] })),
    });

    render(await LandingPage());

    const index = screen.getByRole("region", { name: "Work" });
    expect(within(index).getAllByRole("link").map((l) => l.getAttribute("href"))).toEqual([
      "/work/a",
      "/work/b",
      "/work/c",
      "/work/d",
    ]);
  });

  it("sums up work, skills and the first year", async () => {
    vi.mocked(getMyInfo).mockResolvedValue(ada);
    vi.mocked(listWork).mockResolvedValue({
      status: 200,
      headers: new Headers(),
      data: ["a", "b", "c", "d"].map((slug) => ({ slug, title: `Work ${slug}`, kind: "Professional" as const, status: "Shipped" as const, skills: [] })),
    });
    vi.mocked(getSkills).mockResolvedValue({
      status: 200,
      headers: new Headers(),
      data: [
        { id: "1", name: "Software", slug: "software", category: "Domain", maturity: "Expert" },
        { id: "2", name: "C#", slug: "csharp", category: "Language", maturity: "Expert", parentSkillId: "1" },
        { id: "3", name: "Welding", slug: "welding", category: "Other", maturity: "Fluent" },
      ],
    });
    vi.mocked(getEngagements).mockResolvedValue({
      status: 200,
      headers: new Headers(),
      data: [
        { id: "b", kind: "Employment", institution: "Strivo", titles: [], start: "2024-09-02", skills: [], projects: [] },
        { id: "a", kind: "Study", institution: "Nacka", titles: [], start: "2012-08-01", end: "2015-06-03", skills: [], projects: [] },
      ],
    });

    render(await LandingPage());

    expect(screen.getAllByRole("term").map((t) => t.textContent)).toEqual(["Projects", "Skills", "Building since"]);
    expect(screen.getAllByRole("definition").map((d) => d.textContent)).toEqual(["4", "2", "2012"]);
  });

  it("leaves out figures it could not load", async () => {
    vi.mocked(getMyInfo).mockResolvedValue(ada);
    vi.mocked(getSkills).mockRejectedValue(new Error("down"));

    render(await LandingPage());

    expect(screen.queryByRole("term")).not.toBeInTheDocument();
  });

  it("shows the portrait next to the greeting", async () => {
    vi.mocked(getMyInfo).mockResolvedValue(ada);

    render(await LandingPage());

    expect(screen.getByRole("img", { name: "Ada Lovelace" }).getAttribute("src")).toContain("portrait.png");
  });

  it("has no portrait without a profile", async () => {
    vi.mocked(getMyInfo).mockRejectedValue(new Error("down"));

    render(await LandingPage());

    expect(screen.queryByRole("img", { name: "Ada Lovelace" })).not.toBeInTheDocument();
  });

  it("links a strip of Kokos photos to the gallery", async () => {
    vi.mocked(getMyInfo).mockRejectedValue(new Error("down"));

    render(await LandingPage());

    const kokos = screen.getByRole("region", { name: "Kokos" });
    const link = within(kokos).getByRole("link", { name: "Kokos" });
    expect(link).toHaveAttribute("href", "/kokos");
    expect(link.querySelectorAll("img")).toHaveLength(4);
  });
});
