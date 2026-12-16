import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { notFound } from "next/navigation";
import { getWork } from "@/src/api/lupiraWebServerApi";
import { ApiError } from "@/src/api/fetcher";
import type { WorkDetailDto } from "@/src/api/models";
import { workMedia } from "@/src/testing/dtos";
import WorkDetailPage from "./page";

vi.mock("@/src/api/lupiraWebServerApi", () => ({ getWork: vi.fn() }));
vi.mock("next/navigation", () => ({
  notFound: vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
}));

const detail = (over: Partial<WorkDetailDto>): WorkDetailDto => ({
  slug: "w",
  title: "W",
  description: null,
  narrative: null,
  outcome: null,
  url: null,
  kind: "Professional",
  status: "Shipped",
  start: null,
  end: null,
  organizationName: null,
  hours: null,
  role: null,
  teamSize: null,
  audience: null,
  impact: [],
  skills: [],
  media: [],
  milestones: [],
  links: [],
  ...over,
});

const params = (slug: string) => ({ params: Promise.resolve({ slug }) });

describe("WorkDetailPage", () => {
  beforeEach(() => {
    vi.mocked(getWork).mockReset();
  });

  it("renders the narrative, media, links and skills", async () => {
    vi.mocked(getWork).mockResolvedValue({
      status: 200,
      headers: new Headers(),
      data: detail({
        slug: "test-bench",
        title: "Test bench",
        kind: "Professional",
        status: "Shipped",
        organizationName: "RapAdd MFG",
        start: "2019-05-01",
        end: "2021-06-30",
        narrative: "## Problem\n\nManual testing took **days**.",
        outcome: "Testing time cut to hours",
        hours: 300,
        skills: [
          { name: "PLC", slug: "plc", intensity: "Core" },
          { name: "C#", slug: "csharp", intensity: "Touched" },
        ],
        media: [workMedia({ url: "https://s3.test/hero.png", mimeType: "image/png", altText: "The bench", role: "Hero", width: 1200, height: 800 })],
        links: [{ kind: "Repo", title: "Source", url: "https://github.com/x/y", description: null }],
      }),
    });

    render(await WorkDetailPage(params("test-bench")));

    expect(screen.getByRole("heading", { level: 1, name: "Test bench" })).toBeInTheDocument();
    expect(screen.getByText("RapAdd MFG · May 2019 – Jun 2021")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Problem" })).toBeInTheDocument();
    expect(screen.getByText("days").tagName).toBe("STRONG");
    expect(screen.getByRole("img", { name: "The bench" })).toHaveAttribute("src", "https://s3.test/hero.png");
    expect(screen.getByRole("link", { name: "Source" })).toHaveAttribute("href", "https://github.com/x/y");
    expect(screen.getByText("Testing time cut to hours")).toBeInTheDocument();
    expect(screen.getByText("~300 h")).toBeInTheDocument();
    const skills = within(screen.getByRole("region", { name: "Skills" })).getAllByRole("link");
    expect(skills.map((a) => [a.textContent, a.getAttribute("href"), a.getAttribute("data-intensity")])).toEqual([
      ["PLC", "/skills/plc", "Core"],
      ["C#", "/skills/csharp", "Touched"],
    ]);
    expect(screen.getByText("PLC")).toBeInTheDocument();
  });

  it("leads with the first media and shows the rest in a gallery", async () => {
    vi.mocked(getWork).mockResolvedValue({
      status: 200,
      headers: new Headers(),
      data: detail({
        slug: "printer",
        title: "Printer",
        kind: "Professional",
        status: "Shipped",
        skills: [],
        media: [
          workMedia({ url: "https://s3.test/hero.jpg", mimeType: "image/jpeg", altText: "The stack", role: "Hero" }),
          workMedia({ url: "https://s3.test/cell.jpg", mimeType: "image/jpeg", altText: "Inside a cell", role: "Gallery" }),
        ],
        links: [],
      }),
    });

    render(await WorkDetailPage(params("printer")));

    const gallery = screen.getByRole("region", { name: "Gallery" });
    expect(within(gallery).getByRole("img", { name: "Inside a cell" })).toBeInTheDocument();
    expect(within(gallery).queryByRole("img", { name: "The stack" })).not.toBeInTheDocument();
    expect(screen.getByRole("img", { name: "The stack" })).toBeInTheDocument();
  });

  it("shows the lead uncropped and sizes gallery items by their aspect ratio", async () => {
    vi.mocked(getWork).mockResolvedValue({
      status: 200,
      headers: new Headers(),
      data: detail({
        slug: "forge",
        title: "Forge",
        kind: "Personal",
        status: "Shipped",
        skills: [],
        media: [
          workMedia({ url: "https://s3.test/lead.jpg", mimeType: "image/jpeg", altText: "Lead", role: "Hero", width: 600, height: 1200 }),
          workMedia({ url: "https://s3.test/wide.jpg", mimeType: "image/jpeg", altText: "Wide", role: "Gallery", width: 2400, height: 1200 }),
          workMedia({ url: "https://s3.test/tall.jpg", mimeType: "image/jpeg", altText: "Tall", role: "Gallery", width: 1200, height: 2400 }),
          workMedia({ url: "https://s3.test/unsized.jpg", mimeType: "image/jpeg", altText: "Unsized", role: "Gallery" }),
        ],
        links: [],
      }),
    });

    render(await WorkDetailPage(params("forge")));

    expect(screen.getByRole("img", { name: "Lead" }).className).not.toMatch(/aspect-|object-cover/);
    const flexGrow = (name: string) => screen.getByRole("img", { name }).closest("figure")?.style.flexGrow;
    expect(flexGrow("Wide")).toBe("2");
    expect(flexGrow("Tall")).toBe("0.5");
    expect(Number(flexGrow("Unsized"))).toBeCloseTo(4 / 3);
  });

  it("puts a portrait lead beside the narrative", async () => {
    vi.mocked(getWork).mockResolvedValue({
      status: 200,
      headers: new Headers(),
      data: detail({
        slug: "spinner",
        title: "Spinner",
        kind: "Academic",
        status: "Shipped",
        narrative: "Milled by hand.",
        outcome: "Presented in the course.",
        skills: [{ name: "Inventor", slug: "inventor", intensity: "Regular" }],
        media: [workMedia({ url: "https://s3.test/tall.jpg", mimeType: "image/jpeg", altText: "Spinner", role: "Hero", width: 1072, height: 1920 })],
        links: [],
      }),
    });

    render(await WorkDetailPage(params("spinner")));

    const row = screen.getByRole("img", { name: "Spinner" }).closest("[data-layout='portrait']") as HTMLElement;
    expect(row).not.toBeNull();
    expect(within(row).getByText("Milled by hand.")).toBeInTheDocument();
    expect(within(row).getByText("Presented in the course.")).toBeInTheDocument();
    expect(within(row).getByText("Inventor")).toBeInTheDocument();
  });

  it("keeps a landscape or unsized lead above the narrative", async () => {
    for (const size of [{ width: 1200, height: 800 }, {}]) {
      vi.mocked(getWork).mockResolvedValue({
        status: 200,
        headers: new Headers(),
        data: detail({
          slug: "bench",
          title: "Bench",
          kind: "Professional",
          status: "Shipped",
          narrative: "Narrative.",
          skills: [],
          media: [workMedia({ url: "https://s3.test/wide.jpg", mimeType: "image/jpeg", altText: "Bench", role: "Hero", ...size })],
          links: [],
        }),
      });

      const { container, unmount } = render(await WorkDetailPage(params("bench")));

      expect(container.querySelector("[data-layout='portrait']")).toBeNull();
      unmount();
    }
  });

  it("is a 404 when the slug is unknown", async () => {
    vi.mocked(getWork).mockRejectedValue(
      new ApiError(404, "404 Not Found for /api/work/missing"),
    );

    await expect(WorkDetailPage(params("missing"))).rejects.toThrow("NEXT_NOT_FOUND");
    expect(notFound).toHaveBeenCalled();
  });

  it("lists milestones in the given order with their note and media", async () => {
    vi.mocked(getWork).mockResolvedValue({
      status: 200,
      headers: new Headers(),
      data: detail({
        milestones: [
          { on: "2026-03-01", title: "First prototype", note: "Static pages only", media: workMedia({ url: "https://s3.test/proto.jpg", altText: "The prototype" }) },
          { on: "2026-08-01", title: "Public launch", note: null, media: null },
        ],
      }),
    });

    render(await WorkDetailPage(params("w")));

    const list = within(screen.getByRole("region", { name: "Milestones" })).getAllByRole("listitem");
    expect(list.map((li) => li.textContent)).toEqual([
      expect.stringContaining("Mar 2026"),
      expect.stringContaining("Aug 2026"),
    ]);
    expect(within(list[0]).getByText("First prototype")).toBeInTheDocument();
    expect(within(list[0]).getByText("Static pages only")).toBeInTheDocument();
    expect(within(list[0]).getByRole("img", { name: "The prototype" })).toHaveAttribute("src", "https://s3.test/proto.jpg");
    expect(within(list[1]).queryByRole("img")).toBeNull();
  });

  it("omits the milestones section when there are none", async () => {
    vi.mocked(getWork).mockResolvedValue({ status: 200, headers: new Headers(), data: detail({}) });

    render(await WorkDetailPage(params("w")));

    expect(screen.queryByRole("region", { name: "Milestones" })).toBeNull();
  });

  it("summarises role, team, audience and impact figures", async () => {
    vi.mocked(getWork).mockResolvedValue({
      status: 200,
      headers: new Headers(),
      data: detail({
        role: "Lead",
        teamSize: 4,
        audience: "Internal",
        impact: [
          { label: "Revenue", value: "1.89 MSEK" },
          { label: "Orders", value: "40 per week" },
        ],
      }),
    });

    render(await WorkDetailPage(params("w")));

    const card = within(screen.getByRole("region", { name: "At a glance" }));
    expect(card.getByText("Role").nextSibling).toHaveTextContent("Lead");
    expect(card.getByText("Team").nextSibling).toHaveTextContent("4 people");
    expect(card.getByText("Audience").nextSibling).toHaveTextContent("Internal tool");
    expect(card.getByText("Revenue").nextSibling).toHaveTextContent("1.89 MSEK");
    expect(card.getByText("Orders").nextSibling).toHaveTextContent("40 per week");
  });

  it("words a team of one and leaves out what is unknown", async () => {
    vi.mocked(getWork).mockResolvedValue({
      status: 200,
      headers: new Headers(),
      data: detail({ teamSize: 1 }),
    });

    render(await WorkDetailPage(params("w")));

    const card = within(screen.getByRole("region", { name: "At a glance" }));
    expect(card.getByText("Team").nextSibling).toHaveTextContent("1 person");
    expect(card.queryByText("Role")).toBeNull();
    expect(card.queryByText("Audience")).toBeNull();
  });

  it("omits the summary when nothing is known", async () => {
    vi.mocked(getWork).mockResolvedValue({ status: 200, headers: new Headers(), data: detail({}) });

    render(await WorkDetailPage(params("w")));

    expect(screen.queryByRole("region", { name: "At a glance" })).toBeNull();
  });
});
