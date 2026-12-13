import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { getMyInfo } from "@/src/api/lupiraWebServerApi";
import LandingPage from "./page";

vi.mock("@/src/api/lupiraWebServerApi", () => ({ getMyInfo: vi.fn() }));

describe("LandingPage", () => {
  beforeEach(() => {
    vi.mocked(getMyInfo).mockReset();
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
    expect(console.error).toHaveBeenCalled();
  });
});
