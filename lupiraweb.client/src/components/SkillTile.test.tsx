import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import type { Maturity } from "@/src/api/models";
import SkillTile from "./SkillTile";

describe("SkillTile", () => {
  it.each<[Maturity, string]>([
    ["Aware", "bg-data-1"],
    ["Working", "bg-data-2"],
    ["Fluent", "bg-data-3"],
    ["Expert", "bg-data-4"],
    ["Teaching", "bg-data-5"],
  ])("shades a %s skill with %s and names its maturity", (maturity, tone) => {
    render(<SkillTile name="C#" maturity={maturity} href="/skills/csharp" />);

    const tile = screen.getByRole("link", { name: "C#", description: maturity });
    expect(tile).toHaveAttribute("href", "/skills/csharp");
    expect(tile).toHaveClass(tone);
  });

  it("renders plain text without a link", () => {
    render(<SkillTile name="Expert" maturity="Expert" />);

    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.getByText("Expert")).toHaveClass("bg-data-4");
  });

  it("adds how many projects used the skill", () => {
    render(<SkillTile name="C#" maturity="Fluent" href="/skills/csharp" count={8} />);

    expect(screen.getByRole("link", { name: "C# 8 projects" })).toBeInTheDocument();
  });

  it("names a single project in the singular", () => {
    render(<SkillTile name="C#" maturity="Fluent" href="/skills/csharp" count={1} />);

    expect(screen.getByRole("link", { name: "C# 1 project" })).toBeInTheDocument();
  });
});
