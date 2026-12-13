import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { getMyInfo, listWork } from "@/src/api/lupiraWebServerApi";
import LandingPage from "./page";

vi.mock("@/src/api/lupiraWebServerApi", () => ({ getMyInfo: vi.fn(), listWork: vi.fn() }));

describe("LandingPage", () => {
  beforeEach(() => {
    vi.mocked(getMyInfo).mockReset();
    vi.mocked(listWork).mockReset().mockResolvedValue({ status: 200, data: [], headers: new Headers() });
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("greets with the profile name", async () => {
    vi.mocked(getMyInfo).mockResolvedValue({
      status: 200,
      data: { id: "1", fullName: "Ada Lovelace", email: "a@example.com" },
      headers: new Headers(),
    });

    render(await LandingPage());

    expect(
      screen.getByRole("heading", { level: 1, name: "Hi, I'm Ada Lovelace" })
    ).toBeInTheDocument();
  });

  it("falls back without exposing the backend error to visitors", async () => {
    vi.mocked(getMyInfo).mockRejectedValue(
      new Error("502 Bad Gateway for /api/resume/me")
    );

    render(await LandingPage());

    expect(
      screen.getByRole("heading", { level: 1, name: "Welcome" })
    ).toBeInTheDocument();
    expect(screen.queryByText(/Bad Gateway/)).not.toBeInTheDocument();
    expect(screen.queryByText(/I'm Daniel/)).not.toBeInTheDocument();
    expect(console.error).toHaveBeenCalled();
  });

  it("links the three most recent work items", async () => {
    vi.mocked(getMyInfo).mockRejectedValue(new Error("down"));
    vi.mocked(listWork).mockResolvedValue({
      status: 200,
      headers: new Headers(),
      data: ["a", "b", "c", "d"].map((slug) => ({ slug, title: `Work ${slug}`, kind: "Professional" as const, status: "Shipped" as const })),
    });

    render(await LandingPage());

    expect(screen.getByRole("link", { name: "Work a" })).toHaveAttribute("href", "/work/a");
    expect(screen.getByRole("link", { name: "Work c" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Work d" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "All work" })).toHaveAttribute("href", "/work");
  });
});
