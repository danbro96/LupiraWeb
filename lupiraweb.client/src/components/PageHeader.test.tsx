import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import PageHeader from "./PageHeader";

describe("PageHeader", () => {
  it("renders the title as the page heading", () => {
    render(<PageHeader title="Work" />);
    expect(screen.getByRole("heading", { level: 1, name: "Work" })).toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("renders the back link and intro when given", () => {
    render(<PageHeader title="Chat" back={{ href: "/demos", label: "← Demos" }} intro="Send a prompt." />);
    expect(screen.getByRole("link", { name: "← Demos" })).toHaveAttribute("href", "/demos");
    expect(screen.getByText("Send a prompt.")).toBeInTheDocument();
  });
});
