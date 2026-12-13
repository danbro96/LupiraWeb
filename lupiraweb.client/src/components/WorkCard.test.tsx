import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import type { WorkItemDto } from "@/src/api/models";
import WorkCard from "./WorkCard";

const item = (over: Partial<WorkItemDto>): WorkItemDto => ({
  slug: "test-bench",
  title: "Test bench",
  kind: "Professional",
  status: "Shipped",
  start: "2019-05-01",
  end: "2021-06-30",
  ...over,
});

describe("WorkCard", () => {
  it("links to the case study with its period and status", () => {
    render(<WorkCard work={item({})} />);
    const card = screen.getByRole("link", { name: /Test bench/ });
    expect(card).toHaveAttribute("href", "/work/test-bench");
    expect(screen.getByText("May 2019 – Jun 2021")).toBeInTheDocument();
    expect(screen.getByText("Shipped")).toBeInTheDocument();
  });

  it("shows active work as active", () => {
    render(<WorkCard work={item({ status: "Active", end: null })} />);
    expect(screen.getByText("Active")).toBeInTheDocument();
  });
});
