import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import type { WorkItemDto } from "@/src/api/models";
import WorkCard from "./WorkCard";

const skills = ["C#", "KiCad", "React", "SQL", "Docker", "Beckhoff PLC"].map((name) => ({
  name,
  slug: name.toLowerCase().replace(/\W+/g, "-"),
}));

const item = (over: Partial<WorkItemDto>): WorkItemDto => ({
  slug: "test-bench",
  title: "Test bench",
  kind: "Professional",
  status: "Shipped",
  start: "2019-05-01",
  end: "2021-06-30",
  prominence: "Standard",
  skills: [],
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

  it("draws a cover when the work has no thumbnail", () => {
    const { container } = render(<WorkCard work={item({})} />);
    expect(container.querySelector("[aria-hidden='true'] svg")).toBeInTheDocument();
    expect(container.querySelector("img")).not.toBeInTheDocument();
  });

  it("shows the thumbnail instead of a cover", () => {
    const { container } = render(
      <WorkCard
        work={item({ thumbnail: { url: "https://s3.test/bench.png", mimeType: "image/png", altText: "The test bench", role: "Thumbnail" } })}
      />
    );
    expect(screen.getByRole("img", { name: "The test bench" })).toBeInTheDocument();
    expect(container.querySelector("svg")).not.toBeInTheDocument();
  });

  it("lists up to four skills and counts the rest", () => {
    render(<WorkCard work={item({ skills })} />);
    const list = screen.getByRole("list", { name: "Skills" });
    expect(list).toHaveTextContent(/^C#KiCadReactSQL\+2$/);
  });

  it("moves the highlighted skill first and marks it", () => {
    const { container } = render(<WorkCard work={item({ skills })} highlightSkill="beckhoff-plc" />);
    expect(screen.getByRole("list", { name: "Skills" })).toHaveTextContent(/^Beckhoff PLCC#KiCadReact\+2$/);
    expect(container.querySelector("mark")).toHaveTextContent("Beckhoff PLC");
  });

  it("leaves the skill list out when the work has none", () => {
    render(<WorkCard work={item({})} />);
    expect(screen.queryByRole("list", { name: "Skills" })).not.toBeInTheDocument();
  });
});
