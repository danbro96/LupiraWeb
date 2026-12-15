import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { getEngagements, getMyInfo, listSkills, listWork } from "@/src/api/lupiraWebServerApi";
import LandingPage from "./page";

vi.mock("@/src/api/lupiraWebServerApi", () => ({
  getMyInfo: vi.fn(),
  listWork: vi.fn(),
  listSkills: vi.fn(),
  getEngagements: vi.fn(),
}));

vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  useRouter: () => ({ push: vi.fn() }),
}));

const ada = { status: 200 as const, data: { id: "1", fullName: "Ada Lovelace", email: "a@example.com", languages: [] }, headers: new Headers() };

describe("LandingPage", () => {
  beforeEach(() => {
    vi.mocked(getMyInfo).mockReset();
    vi.mocked(listWork).mockReset().mockResolvedValue({ status: 200, data: [], headers: new Headers() });
    vi.mocked(listSkills).mockReset().mockResolvedValue({ status: 200, data: [], headers: new Headers() });
    vi.mocked(getEngagements).mockReset().mockResolvedValue({ status: 200, data: [], headers: new Headers() });
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("greets with the profile name", async () => {
    vi.mocked(getMyInfo).mockResolvedValue({
      status: 200,
      data: { id: "1", fullName: "Ada Lovelace", email: "a@example.com", languages: [] },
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

  it("shows the three newest projects and links to all of them", async () => {
    vi.mocked(getMyInfo).mockRejectedValue(new Error("down"));
    vi.mocked(listWork).mockResolvedValue({
      status: 200,
      headers: new Headers(),
      data: [
        ["a", "2021-01-01"],
        ["b", "2026-01-01"],
        ["c", "2024-01-01"],
        ["d", "2025-01-01"],
      ].map(([slug, start]) => ({ slug, title: `Work ${slug}`, start, kind: "Professional" as const, status: "Shipped" as const, prominence: "Standard" as const, skills: [] })),
    });

    render(await LandingPage());

    const section = screen.getByRole("region", { name: "Work" });
    expect(within(section).getAllByRole("link").map((l) => l.getAttribute("href"))).toEqual([
      "/work",
      "/work/b",
      "/work/d",
      "/work/c",
    ]);
    expect(within(section).getByRole("link", { name: "All 4 projects →" })).toHaveAttribute("href", "/work");
  });

  it("leads with featured projects, then fills up with the newest", async () => {
    vi.mocked(getMyInfo).mockRejectedValue(new Error("down"));
    vi.mocked(listWork).mockResolvedValue({
      status: 200,
      headers: new Headers(),
      data: (
        [
          ["a", "2021-01-01", "Featured"],
          ["b", "2026-01-01", "Standard"],
          ["c", "2024-01-01", "Standard"],
          ["d", "2025-01-01", "Featured"],
        ] as const
      ).map(([slug, start, prominence]) => ({ slug, title: `Work ${slug}`, start, kind: "Professional" as const, status: "Shipped" as const, prominence, skills: [] })),
    });

    render(await LandingPage());

    const section = screen.getByRole("region", { name: "Work" });
    expect(within(section).getAllByRole("link").map((l) => l.getAttribute("href"))).toEqual([
      "/work",
      "/work/d",
      "/work/a",
      "/work/b",
    ]);
  });

  it("offers a search over work, skills and experience", async () => {
    vi.mocked(getMyInfo).mockRejectedValue(new Error("down"));

    render(await LandingPage());

    expect(screen.getByRole("combobox", { name: "Search work, skills and experience" })).toBeInTheDocument();
  });

  it("sums up work, skills and the first year", async () => {
    vi.mocked(getMyInfo).mockResolvedValue(ada);
    vi.mocked(listWork).mockResolvedValue({
      status: 200,
      headers: new Headers(),
      data: ["a", "b", "c", "d"].map((slug) => ({ slug, title: `Work ${slug}`, kind: "Professional" as const, status: "Shipped" as const, prominence: "Standard" as const, skills: [] })),
    });
    vi.mocked(listSkills).mockResolvedValue({
      status: 200,
      headers: new Headers(),
      data: [
        { name: "Software", slug: "software", category: "Domain", maturity: "Expert", aliases: [], projectCount: 0, prominence: "Standard" },
        { name: "C#", slug: "csharp", parentSlug: "software", category: "Language", maturity: "Expert", aliases: [], projectCount: 1, prominence: "Standard" },
        { name: "Welding", slug: "welding", category: "Other", maturity: "Fluent", aliases: [], projectCount: 0, prominence: "Standard" },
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
    vi.mocked(listSkills).mockRejectedValue(new Error("down"));

    render(await LandingPage());

    expect(screen.queryByRole("term")).not.toBeInTheDocument();
  });

  it("introduces with the bio, not the résumé tagline", async () => {
    vi.mocked(getMyInfo).mockResolvedValue({
      ...ada,
      data: { ...ada.data, tagline: "Energetic and curious.", bio: "I love tinkering with code." },
    });

    render(await LandingPage());

    expect(screen.getByText("I love tinkering with code.")).toBeInTheDocument();
    expect(screen.queryByText("Energetic and curious.")).not.toBeInTheDocument();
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

  it("has no Kokos section", async () => {
    vi.mocked(getMyInfo).mockRejectedValue(new Error("down"));

    render(await LandingPage());

    expect(screen.queryByRole("region", { name: "Kokos" })).not.toBeInTheDocument();
  });
});
