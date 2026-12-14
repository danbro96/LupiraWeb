import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { WorkItemDto } from "@/src/api/models";
import WorkIndex from "./WorkIndex";

const item = (over: Partial<WorkItemDto>): WorkItemDto => ({
  slug: "test-bench",
  title: "Test bench",
  kind: "Professional",
  status: "Shipped",
  start: "2019-05-01",
  end: "2021-06-30",
  skills: [],
  ...over,
});

const withPhoto = item({
  thumbnail: { url: "https://s3.test/bench.png", mimeType: "image/png", altText: "The test bench", role: "Thumbnail" },
});

const preview = () => screen.queryByRole("img", { hidden: true, name: "The test bench" });

describe("WorkIndex", () => {
  it("links every item to its case study, newest first, with its year", () => {
    render(
      <WorkIndex
        items={[
          item({ slug: "quadcopter", title: "Quadcopter", start: "2013-11-01", end: "2015-06-01" }),
          item({ slug: "undated", title: "Undated", start: null, end: null }),
          item({ slug: "order-system", title: "Order system", start: null, end: "2024-05-10" }),
          item({ slug: "mobile-app", title: "Mobile app", start: "2026-06-09", end: null }),
        ]}
      />
    );

    const links = screen.getAllByRole("link");
    expect(links.map((l) => l.getAttribute("href"))).toEqual([
      "/work/mobile-app",
      "/work/order-system",
      "/work/quadcopter",
      "/work/undated",
    ]);
    expect(links[1]).toHaveTextContent("2024");
    expect(links[2]).toHaveTextContent("2013");
  });

  it("previews an item's media while it is hovered", async () => {
    const user = userEvent.setup();
    render(<WorkIndex items={[withPhoto]} />);
    const link = screen.getByRole("link", { name: /Test bench/ });

    expect(preview()).not.toBeInTheDocument();
    await user.hover(link);
    expect(preview()).toBeInTheDocument();
    await user.unhover(link);
    expect(preview()).not.toBeInTheDocument();
  });

  it("previews an item's media while it has keyboard focus", async () => {
    const user = userEvent.setup();
    render(<WorkIndex items={[withPhoto]} />);

    await user.tab();
    expect(preview()).toBeInTheDocument();
    await user.tab();
    expect(preview()).not.toBeInTheDocument();
  });
});
