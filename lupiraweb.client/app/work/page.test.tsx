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
  ...over,
});

describe("WorkPage", () => {
  beforeEach(() => {
    vi.mocked(listWork).mockReset();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("groups work by organization and links each item to its page", async () => {
    vi.mocked(listWork).mockResolvedValue({
      status: 200,
      headers: new Headers(),
      data: [
        item({ slug: "test-bench", title: "Test bench", organizationName: "RapAdd MFG", start: "2019-05-01", end: "2021-06-30" }),
        item({ slug: "lupira", title: "Lupira", organizationName: null, start: "2024-01-01" }),
      ],
    });

    render(await WorkPage());

    const rapadd = screen.getByRole("region", { name: "RapAdd MFG" });
    expect(within(rapadd).getByRole("link", { name: /Test bench/ })).toHaveAttribute("href", "/work/test-bench");
    expect(within(rapadd).getByText("May 2019 – Jun 2021")).toBeInTheDocument();
    const own = screen.getByRole("region", { name: "Independent" });
    expect(within(own).getByRole("link", { name: /Lupira/ })).toHaveAttribute("href", "/work/lupira");
  });

  it("shows an empty state when the backend fails", async () => {
    vi.mocked(listWork).mockRejectedValue(new Error("502 Bad Gateway for /api/work"));

    render(await WorkPage());

    expect(screen.getByText("Nothing published yet.")).toBeInTheDocument();
    expect(screen.queryByText(/Bad Gateway/)).not.toBeInTheDocument();
  });
});
