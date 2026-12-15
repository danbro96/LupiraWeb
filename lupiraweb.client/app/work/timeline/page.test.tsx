import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { getEngagements, listWork } from "@/src/api/lupiraWebServerApi";
import type { Engagement, WorkItemDto } from "@/src/api/models";
import WorkTimelinePage from "./page";

vi.mock("@/src/api/lupiraWebServerApi", () => ({ listWork: vi.fn(), getEngagements: vi.fn() }));

const ok = <T,>(data: T) => ({ status: 200 as const, headers: new Headers(), data });

const work = (over: Partial<WorkItemDto>): WorkItemDto => ({
  slug: "w",
  title: "W",
  kind: "Professional",
  status: "Shipped",
  prominence: "Standard",
  skills: [],
  start: "2022-06-01",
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

const render_ = async (searchParams: Record<string, string> = {}) =>
  render(await WorkTimelinePage({ searchParams: Promise.resolve(searchParams) }));

describe("WorkTimelinePage", () => {
  beforeEach(() => {
    vi.mocked(listWork).mockReset().mockResolvedValue(
      ok([
        work({ slug: "printer", title: "Unattended printer", organizationName: "RapAdd", prominence: "Featured", start: "2022-06-17", end: "2023-01-31" }),
        work({ slug: "shop", title: "Instant-quote web shop", organizationName: "RapAdd", start: "2022-06-10" }),
        work({ slug: "lab", title: "Home lab", kind: "Personal", start: "2018-08-01" }),
      ])
    );
    vi.mocked(getEngagements).mockReset().mockResolvedValue(
      ok([engagement({ id: "r", institution: "RapAdd", title: "Co-founder & CTO", start: "2022-04-01", end: "2023-12-31" })])
    );
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("groups projects under their start year, newest first, each linking to its page", async () => {
    await render_();

    expect(screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual(["2023", "2022", "2018"]);
    const y2022 = screen.getByRole("region", { name: "2022" });
    expect(within(y2022).getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual(["/work/printer", "/work/shop"]);
    expect(within(y2022).getByRole("link", { name: /Unattended printer/ })).toHaveTextContent("Featured");
  });

  it("says where Daniel worked that year, and keeps a year with no projects", async () => {
    await render_();

    const y2023 = screen.getByRole("region", { name: "2023" });
    expect(within(y2023).getByText("No listed projects started this year.")).toBeInTheDocument();
    expect(within(y2023).getByRole("list", { name: "Held in 2023" })).toHaveTextContent("RapAdd");
    expect(within(screen.getByRole("region", { name: "2022" }).querySelector("ul[aria-label]") as HTMLElement).getByText("from Apr")).toBeInTheDocument();
  });

  it("filters through the same query parameters as the grid", async () => {
    await render_({ kind: "Personal" });

    expect(screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual(["2018"]);
  });

  it("offers filter links with counts and a jump to each year", async () => {
    await render_();

    expect(screen.getByRole("link", { name: "All 3" })).toHaveAttribute("href", "/work/timeline");
    expect(screen.getByRole("link", { name: "Work 2" })).toHaveAttribute("href", "/work/timeline?kind=Professional");
    expect(screen.getByRole("link", { name: "Personal and open source 1" })).toHaveAttribute(
      "href",
      "/work/timeline?kind=Personal,OpenSource"
    );
    expect(screen.getByRole("link", { name: "2022" })).toHaveAttribute("href", "#year-2022");
  });

  it("switches back to the grid", async () => {
    await render_({ kind: "Personal" });

    expect(screen.getByRole("link", { name: "Grid" })).toHaveAttribute("href", "/work?kind=Personal");
    expect(screen.getByRole("link", { name: "Timeline" })).toHaveAttribute("aria-current", "page");
  });

  it("shows an empty state when the backend fails", async () => {
    vi.mocked(listWork).mockRejectedValue(new Error("502 Bad Gateway"));
    vi.mocked(getEngagements).mockRejectedValue(new Error("502 Bad Gateway"));

    await render_();

    expect(screen.getByText("Nothing published yet.")).toBeInTheDocument();
  });
});
