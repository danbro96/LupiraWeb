import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { listDemos } from "@/src/api/lupiraWebServerApi";
import { DemoKind } from "@/src/api/models";
import DemosIndexPage from "./page";

vi.mock("@/src/api/lupiraWebServerApi", () => ({ listDemos: vi.fn() }));

const demos = (available: DemoKind[]) => ({
  status: 200 as const,
  headers: new Headers(),
  data: Object.values(DemoKind).map((kind) => ({
    kind,
    isAvailable: available.includes(kind),
  })),
});

describe("DemosIndexPage", () => {
  beforeEach(() => {
    vi.mocked(listDemos).mockReset();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("lists only demos whose backend is up", async () => {
    vi.mocked(listDemos).mockResolvedValue(
      demos([DemoKind.Chat, DemoKind.Vision])
    );

    render(await DemosIndexPage());

    expect(screen.getByRole("link", { name: /Chat/ })).toHaveAttribute(
      "href",
      "/demos/chat"
    );
    expect(screen.getByRole("link", { name: /Vision/ })).toHaveAttribute(
      "href",
      "/demos/vision"
    );
    expect(
      screen.queryByRole("link", { name: /Text-to-Speech/ })
    ).not.toBeInTheDocument();
  });

  it("says so when no demo is running", async () => {
    vi.mocked(listDemos).mockResolvedValue(demos([]));

    render(await DemosIndexPage());

    expect(
      screen.getByText("No demos are running right now.")
    ).toBeInTheDocument();
    expect(screen.queryAllByRole("link")).toHaveLength(0);
  });

  it("hides every demo when availability cannot be fetched", async () => {
    vi.mocked(listDemos).mockRejectedValue(new Error("down"));

    render(await DemosIndexPage());

    expect(
      screen.getByText("No demos are running right now.")
    ).toBeInTheDocument();
  });
});
