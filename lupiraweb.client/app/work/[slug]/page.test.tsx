import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { notFound } from "next/navigation";
import { getWork } from "@/src/api/lupiraWebServerApi";
import { ApiError } from "@/src/api/fetcher";
import WorkDetailPage from "./page";

vi.mock("@/src/api/lupiraWebServerApi", () => ({ getWork: vi.fn() }));
vi.mock("next/navigation", () => ({
  notFound: vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
}));

const params = (slug: string) => ({ params: Promise.resolve({ slug }) });

describe("WorkDetailPage", () => {
  beforeEach(() => {
    vi.mocked(getWork).mockReset();
  });

  it("renders the narrative, media, links and skills", async () => {
    vi.mocked(getWork).mockResolvedValue({
      status: 200,
      headers: new Headers(),
      data: {
        slug: "test-bench",
        title: "Test bench",
        kind: "Professional",
        status: "Shipped",
        organizationName: "RapAdd MFG",
        start: "2019-05-01",
        end: "2021-06-30",
        narrative: "## Problem\n\nManual testing took **days**.",
        outcome: "Testing time cut to hours",
        skills: ["C#", "PLC"],
        media: [{ url: "https://s3.test/hero.png", mimeType: "image/png", altText: "The bench", role: "Hero", width: 1200, height: 800 }],
        links: [{ kind: "Repo", title: "Source", url: "https://github.com/x/y" }],
      },
    });

    render(await WorkDetailPage(params("test-bench")));

    expect(screen.getByRole("heading", { level: 1, name: "Test bench" })).toBeInTheDocument();
    expect(screen.getByText("RapAdd MFG · May 2019 – Jun 2021")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Problem" })).toBeInTheDocument();
    expect(screen.getByText("days").tagName).toBe("STRONG");
    expect(screen.getByRole("img", { name: "The bench" })).toHaveAttribute("src", "https://s3.test/hero.png");
    expect(screen.getByRole("link", { name: "Source" })).toHaveAttribute("href", "https://github.com/x/y");
    expect(screen.getByText("Testing time cut to hours")).toBeInTheDocument();
    expect(screen.getByText("PLC")).toBeInTheDocument();
  });

  it("leads with the first media and shows the rest in a gallery", async () => {
    vi.mocked(getWork).mockResolvedValue({
      status: 200,
      headers: new Headers(),
      data: {
        slug: "printer",
        title: "Printer",
        kind: "Professional",
        status: "Shipped",
        skills: [],
        media: [
          { url: "https://s3.test/hero.jpg", mimeType: "image/jpeg", altText: "The stack", role: "Hero" },
          { url: "https://s3.test/cell.jpg", mimeType: "image/jpeg", altText: "Inside a cell", role: "Gallery" },
        ],
        links: [],
      },
    });

    render(await WorkDetailPage(params("printer")));

    const gallery = screen.getByRole("region", { name: "Gallery" });
    expect(within(gallery).getByRole("img", { name: "Inside a cell" })).toBeInTheDocument();
    expect(within(gallery).queryByRole("img", { name: "The stack" })).not.toBeInTheDocument();
    expect(screen.getByRole("img", { name: "The stack" })).toBeInTheDocument();
  });

  it("is a 404 when the slug is unknown", async () => {
    vi.mocked(getWork).mockRejectedValue(
      new ApiError(404, "404 Not Found for /api/work/missing"),
    );

    await expect(WorkDetailPage(params("missing"))).rejects.toThrow("NEXT_NOT_FOUND");
    expect(notFound).toHaveBeenCalled();
  });
});
