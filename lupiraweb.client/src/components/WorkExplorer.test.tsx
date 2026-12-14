import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { WorkItemDto } from "@/src/api/models";
import { emptyFilters, type WorkFilters } from "@/src/workFilters";
import WorkExplorer from "./WorkExplorer";

const kicad = { name: "KiCad", slug: "kicad" };
const plc = { name: "Beckhoff PLC", slug: "beckhoff-plc" };

const items: WorkItemDto[] = [
  {
    slug: "conveyor",
    title: "Print-extraction conveyor",
    kind: "Professional",
    status: "Shipped",
    start: "2019-05-01",
    end: "2021-06-30",
    organizationName: "RapAdd MFG AB",
    prominence: "Standard",
    skills: [plc, kicad],
  },
  {
    slug: "forge",
    title: "Induction forge",
    kind: "Personal",
    status: "Active",
    start: "2025-02-01",
    prominence: "Standard",
    skills: [kicad],
  },
  {
    slug: "portal",
    title: "Customer portal",
    kind: "Professional",
    status: "Active",
    start: "2024-03-01",
    organizationName: "Strivo AB",
    prominence: "Standard",
    skills: [],
  },
];

const renderExplorer = (initial: Partial<WorkFilters> = {}) =>
  render(<WorkExplorer items={items} initial={{ ...emptyFilters, ...initial }} today="2026-12-14" />);

const titles = () =>
  within(screen.getByRole("list", { name: "Projects" }))
    .queryAllByRole("heading")
    .map((h) => h.textContent);

const lastUrl = () => vi.mocked(window.history.replaceState).mock.lastCall?.[2];

describe("WorkExplorer", () => {
  beforeEach(() => {
    vi.spyOn(window.history, "replaceState").mockImplementation(() => {});
  });

  it("shows all work newest first", () => {
    renderExplorer();
    expect(titles()).toEqual(["Induction forge", "Customer portal", "Print-extraction conveyor"]);
    expect(screen.getByText("3 of 3 projects")).toBeInTheDocument();
  });

  it("narrows the cards, the count and the other groups' counts when a box is checked", async () => {
    renderExplorer();
    await userEvent.click(screen.getByRole("checkbox", { name: /^Active/ }));

    expect(titles()).toEqual(["Induction forge", "Customer portal"]);
    expect(screen.getByText("2 of 3 projects")).toBeInTheDocument();
    const orgs = screen.getByRole("group", { name: "Organization" });
    expect(within(orgs).getByRole("checkbox", { name: "RapAdd MFG AB 0" })).toBeDisabled();
    expect(within(orgs).getByRole("checkbox", { name: "Free time 1" })).toBeEnabled();
    expect(lastUrl()).toBe("?status=Active");
  });

  it("removes a filter from its chip and clears them all", async () => {
    renderExplorer({ kinds: ["Professional"], statuses: ["Active"] });
    expect(titles()).toEqual(["Customer portal"]);

    await userEvent.click(screen.getByRole("button", { name: "Remove filter Active" }));
    expect(titles()).toEqual(["Customer portal", "Print-extraction conveyor"]);
    expect(lastUrl()).toBe("?kind=Professional");

    await userEvent.click(screen.getByRole("button", { name: "Clear all" }));
    expect(titles()).toHaveLength(3);
    expect(screen.queryByRole("button", { name: /^Remove filter/ })).not.toBeInTheDocument();
    expect(lastUrl()).toBe(window.location.pathname);
  });

  it("filters by skill and highlights it on the cards", async () => {
    const { container } = renderExplorer();
    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Skill" }), "beckhoff-plc");

    expect(titles()).toEqual(["Print-extraction conveyor"]);
    expect(container.querySelector("mark")).toHaveTextContent("Beckhoff PLC");
    expect(screen.getByRole("button", { name: "Remove filter Beckhoff PLC" })).toBeInTheDocument();
    expect(lastUrl()).toBe("?skill=beckhoff-plc");
  });

  it("lists skills by use count", () => {
    renderExplorer();
    const options = within(screen.getByRole("combobox", { name: "Skill" })).getAllByRole("option").map((o) => o.textContent);
    expect(options).toEqual(["Any skill", "KiCad (2)", "Beckhoff PLC (1)"]);
  });

  it("searches titles and skill names", async () => {
    renderExplorer();
    await userEvent.type(screen.getByRole("searchbox", { name: "Search" }), "kicad");
    expect(titles()).toEqual(["Induction forge", "Print-extraction conveyor"]);
    expect(lastUrl()).toBe("?q=kicad");
  });

  it("re-sorts on demand", async () => {
    renderExplorer();
    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Sort" }), "az");
    expect(titles()).toEqual(["Customer portal", "Induction forge", "Print-extraction conveyor"]);
    expect(lastUrl()).toBe("?sort=az");
  });

  it("starts from the filters in the URL", () => {
    renderExplorer({ orgs: ["Free time"] });
    expect(titles()).toEqual(["Induction forge"]);
    expect(screen.getByRole("checkbox", { name: /^Free time/ })).toBeChecked();
    expect(screen.getByRole("button", { name: "Filters (1)" })).toHaveAttribute("aria-expanded", "false");
  });

  it("offers a way out when nothing matches", async () => {
    renderExplorer({ q: "nothing like this" });
    expect(screen.getByText("Nothing matches.")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(titles()).toHaveLength(3);
  });
});
