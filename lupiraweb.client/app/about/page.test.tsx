import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { getEngagements, getMyInfo, listWork } from "@/src/api/lupiraWebServerApi";
import type { Engagement, WorkItemDto } from "@/src/api/models";
import AboutPage from "./page";

vi.mock("@/src/api/lupiraWebServerApi", () => ({
  getMyInfo: vi.fn(),
  getEngagements: vi.fn(),
  listWork: vi.fn(),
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

const thumb = { url: "/t.png", mimeType: "image/png", altText: "Thumbnail", role: "Thumbnail" } as const;

const work = (over: Partial<WorkItemDto>): WorkItemDto => ({
  slug: "w",
  title: "W",
  kind: "Personal",
  status: "Shipped",
  prominence: "Standard",
  skills: [],
  thumbnail: thumb,
  start: "2020-01-01",
  ...over,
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
        location: "Stockholm, Sweden",
        githubUrl: "https://github.com/ada",
        languages: [
          { name: "Swedish", level: "Native" },
          { name: "English", level: "Fluent" },
        ],
      })
    );
    vi.mocked(getEngagements).mockReset().mockResolvedValue(
      ok([
        engagement({ id: "old", institution: "Old Mill", title: "Fitter", start: "2015-01-01", end: "2018-06-30" }),
        engagement({
          id: "now",
          institution: "Babbage & Co",
          start: "2023-02-01",
          titles: [
            { titleId: "1", text: "Trainee", from: "2023-02-01", to: "2023-12-31" },
            { titleId: "2", text: "Engineer", from: "2024-01-01" },
          ],
        }),
      ])
    );
    vi.mocked(listWork).mockReset().mockResolvedValue(
      ok([
        work({ slug: "lab", title: "Home lab", start: "2018-08-01" }),
        work({ slug: "forge", title: "Induction forge", start: "2020-11-15" }),
        work({ slug: "job", title: "Day job", kind: "Professional", start: "2023-03-01" }),
      ])
    );
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("shows only the current title and links to the full story", async () => {
    render(await AboutPage());

    const now = screen.getByRole("region", { name: "Now" });
    expect(within(now).getByText("Engineer at Babbage & Co")).toBeInTheDocument();
    expect(within(now).getByRole("link", { name: /Experience/ })).toHaveAttribute("href", "/experience#engagement-now");
    expect(screen.queryByText("Old Mill")).not.toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Education" })).not.toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Strongest skills" })).not.toBeInTheDocument();
  });

  it("lists the hobbies", async () => {
    render(await AboutPage());

    const hobbies = screen.getByRole("region", { name: "Hobbies" });
    expect(within(hobbies).getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      "Self-hosting and coding",
      "3D printing and electronics",
      "Magic: The Gathering",
      "Board games",
      "PC gaming",
      "Sailing",
      "Hiking",
      "Travelling",
    ]);
  });

  it("shows personal projects with pictures, newest first, and links to all of them", async () => {
    render(await AboutPage());

    const built = screen.getByRole("region", { name: "Built in my free time" });
    expect(within(built).getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual([
      "/work?kind=Personal",
      "/work/forge",
      "/work/lab",
    ]);
    expect(within(built).queryByText("Day job")).not.toBeInTheDocument();
  });

  it("lists the spoken languages with their level", async () => {
    render(await AboutPage());

    const languages = screen.getByRole("region", { name: "Languages" });
    expect(within(languages).getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      "Swedish Native",
      "English Fluent",
    ]);
  });

  it("leaves the languages card out when there are none", async () => {
    vi.mocked(getMyInfo).mockResolvedValue(ok({ id: "1", fullName: "Ada Lovelace", languages: [] }));

    render(await AboutPage());

    expect(screen.queryByRole("region", { name: "Languages" })).not.toBeInTheDocument();
  });

  it("keeps a small memorial for Kokos linking to the gallery", async () => {
    render(await AboutPage());

    const memory = screen.getByRole("region", { name: "In memory" });
    expect(within(memory).getByText("Kokos")).toBeInTheDocument();
    expect(within(memory).getByRole("link", { name: /Photos/ })).toHaveAttribute("href", "/kokos");
  });

  it("shows the tagline, location and contact details", async () => {
    render(await AboutPage());

    expect(screen.getByText("Analyst")).toBeInTheDocument();
    expect(screen.queryByText("Writes programs.")).not.toBeInTheDocument();
    expect(screen.getByText("Stockholm, Sweden")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "ada@example.com" })).toHaveAttribute("href", "mailto:ada@example.com");
    expect(screen.getByRole("link", { name: "+46 70 000 00 00" })).toHaveAttribute("href", "tel:+46700000000");
  });

  it("shows the portrait next to the header", async () => {
    render(await AboutPage());

    expect(screen.getByRole("img", { name: "Ada Lovelace" }).getAttribute("src")).toContain("portrait.png");
  });

  it("still renders when the backend fails", async () => {
    vi.mocked(getMyInfo).mockRejectedValue(new Error("502 Bad Gateway for /api/resume/me"));
    vi.mocked(getEngagements).mockRejectedValue(new Error("502"));
    vi.mocked(listWork).mockRejectedValue(new Error("502"));

    render(await AboutPage());

    expect(screen.getByRole("heading", { level: 1, name: "About" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Hobbies" })).toBeInTheDocument();
    expect(screen.queryByText(/Bad Gateway/)).not.toBeInTheDocument();
  });
});
