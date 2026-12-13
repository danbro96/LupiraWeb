import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { usePathname } from "next/navigation";
import NavLink from "./NavLink";

vi.mock("next/navigation", () => ({ usePathname: vi.fn() }));

function renderAt(pathname: string, href: string) {
  vi.mocked(usePathname).mockReturnValue(pathname);
  render(<NavLink href={href}>Section</NavLink>);
  return screen.getByRole("link", { name: "Section" });
}

describe("NavLink", () => {
  it("marks the link of the current page", () => {
    expect(renderAt("/work", "/work")).toHaveAttribute("aria-current", "page");
  });

  it("marks the section of a nested page", () => {
    expect(renderAt("/work/test-bench", "/work")).toHaveAttribute("aria-current", "page");
  });

  it("leaves other sections unmarked", () => {
    expect(renderAt("/workshop", "/work")).not.toHaveAttribute("aria-current");
  });

  it("marks home only on the home page", () => {
    expect(renderAt("/work", "/")).not.toHaveAttribute("aria-current");
  });

  it("marks home on the home page", () => {
    expect(renderAt("/", "/")).toHaveAttribute("aria-current", "page");
  });
});
