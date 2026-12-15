import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { listWork } from "@/src/api/lupiraWebServerApi";
import type { WorkItemDto } from "@/src/api/models";
import WorkPage from "./page";

vi.mock("@/src/api/lupiraWebServerApi", () => ({ listWork: vi.fn() }));

const item = (over: Partial<WorkItemDto>): WorkItemDto => ({
  slug: "x",
  title: "X",
  kind: "Professional",
  status: "Shipped",
  prominence: "Standard",
  skills: [],
  ...over,
});

describe("WorkPage", () => {
  beforeEach(() => {
    vi.mocked(listWork).mockReset();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("renders all work and applies the filters in the URL", async () => {
    vi.mocked(listWork).mockResolvedValue({
      status: 200,
      headers: new Headers(),
      data: [
        item({ slug: "test-bench", title: "Test bench", organizationName: "RapAdd MFG", start: "2019-05-01", end: "2021-06-30" }),
        item({ slug: "lupira", title: "Lupira", status: "Active", organizationName: null, start: "2024-01-01" }),
      ],
    });

    render(await WorkPage({ searchParams: Promise.resolve({ status: "Active" }) }));

    const projects = screen.getByRole("list", { name: "Projects" });
    expect(within(projects).getByRole("link", { name: /Lupira/ })).toHaveAttribute("href", "/work/lupira");
    expect(within(projects).queryByRole("link", { name: /Test bench/ })).not.toBeInTheDocument();
    expect(screen.getByText("1 of 2 projects")).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: /^Active/ })).toBeChecked();
  });

  it("offers the timeline view", async () => {
    vi.mocked(listWork).mockResolvedValue({ status: 200, headers: new Headers(), data: [item({})] });

    render(await WorkPage({ searchParams: Promise.resolve({}) }));

    expect(screen.getByRole("link", { name: "Timeline" })).toHaveAttribute("href", "/work/timeline");
    expect(screen.getByRole("link", { name: "Grid" })).toHaveAttribute("aria-current", "page");
  });

  it("shows an empty state when the backend fails", async () => {
    vi.mocked(listWork).mockRejectedValue(new Error("502 Bad Gateway for /api/work"));

    render(await WorkPage({ searchParams: Promise.resolve({}) }));

    expect(screen.getByText("Nothing published yet.")).toBeInTheDocument();
    expect(screen.queryByText(/Bad Gateway/)).not.toBeInTheDocument();
  });
});
