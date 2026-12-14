import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { commandIndex } from "@/src/commandSearch";
import CommandWindow from "./CommandWindow";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

const index = commandIndex(
  [
    { slug: "app", title: "Mobile app", start: "2026-06-09", kind: "Professional", status: "Shipped", prominence: "Standard", skills: [] },
    { slug: "scanner", title: "Card scanner", start: "2026-05-03", kind: "OpenSource", status: "Active", prominence: "Standard", skills: [] },
    { slug: "portal", title: "Customer portal", start: "2025-08-13", kind: "Professional", status: "Shipped", prominence: "Standard", skills: [] },
    { slug: "alarm", title: "Office alarm", start: "2025-06-28", kind: "Personal", status: "Shipped", prominence: "Standard", skills: [] },
  ],
  [{ slug: "azure", name: "Azure", category: "Platform", maturity: "Fluent", aliases: [], projectCount: 1, prominence: "Standard" }],
  []
);

function renderWindow() {
  render(<CommandWindow index={index} workCount={4} skillCount={1} />);
  return screen.getByRole("combobox", { name: "Search work, skills and experience" });
}

const optionNames = () => screen.getAllByRole("option").map((o) => o.textContent);

describe("CommandWindow", () => {
  beforeEach(() => push.mockReset());

  it("suggests the latest work and links every section", () => {
    renderWindow();

    expect(screen.getAllByRole("option").map((o) => o.getAttribute("href"))).toEqual(["/work/app", "/work/scanner", "/work/portal"]);
    const goTo = screen.getByRole("navigation", { name: "Go to" });
    expect(within(goTo).getByRole("link", { name: "Work · 4" })).toHaveAttribute("href", "/work");
    expect(within(goTo).getByRole("link", { name: "Skills · 1" })).toHaveAttribute("href", "/skills");
  });

  it("filters as you type and marks the match", async () => {
    const input = renderWindow();

    await userEvent.type(input, "port");

    expect(screen.getAllByRole("option")).toHaveLength(1);
    expect(within(screen.getByRole("option")).getByText("port", { selector: "mark" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Work" })).toBeInTheDocument();
  });

  it("moves the active option with the arrow keys", async () => {
    const input = renderWindow();
    const [first, second] = screen.getAllByRole("option");
    expect(first).toHaveAttribute("aria-selected", "true");

    await userEvent.type(input, "{ArrowDown}");

    expect(second).toHaveAttribute("aria-selected", "true");
    expect(input).toHaveAttribute("aria-activedescendant", second.id);

    await userEvent.type(input, "{ArrowUp}{ArrowUp}");

    expect(screen.getAllByRole("option").at(-1)).toHaveAttribute("aria-selected", "true");
  });

  it("opens the active option on Enter", async () => {
    const input = renderWindow();

    await userEvent.type(input, "azure{Enter}");

    expect(push).toHaveBeenCalledWith("/skills/azure");
  });

  it("clears the query on Escape", async () => {
    const input = renderWindow();

    await userEvent.type(input, "azure{Escape}");

    expect(input).toHaveValue("");
    expect(optionNames()).toHaveLength(3);
  });

  it("offers the full lists when nothing matches", async () => {
    const input = renderWindow();

    await userEvent.type(input, "cobol");

    expect(screen.queryByRole("option")).not.toBeInTheDocument();
    expect(screen.getByText("No results for “cobol”")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Browse all work · 4" })).toHaveAttribute("href", "/work");
    expect(screen.getByRole("link", { name: "Browse all skills · 1" })).toHaveAttribute("href", "/skills");
  });

  it("focuses the search on the slash key", async () => {
    const input = renderWindow();

    await userEvent.keyboard("/");

    expect(input).toHaveFocus();
    expect(input).toHaveValue("");
  });

  it("leaves the slash key alone while typing elsewhere", async () => {
    renderWindow();
    render(<input aria-label="Other field" />);
    const other = screen.getByRole("textbox", { name: "Other field" });

    await userEvent.type(other, "a/b");

    expect(other).toHaveFocus();
    expect(other).toHaveValue("a/b");
  });
});
