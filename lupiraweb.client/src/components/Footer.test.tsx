import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { getMyInfo } from "@/src/api/lupiraWebServerApi";
import { myInfo } from "@/src/testing/dtos";
import Footer from "./Footer";

vi.mock("@/src/api/lupiraWebServerApi", () => ({ getMyInfo: vi.fn() }));

describe("Footer", () => {
  beforeEach(() => {
    vi.mocked(getMyInfo).mockReset();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("shows the contact details from the profile", async () => {
    vi.mocked(getMyInfo).mockResolvedValue({
      status: 200,
      headers: new Headers(),
      data: myInfo({ id: "1", fullName: "Ada", email: "ada@example.com", phone: "+46 70 000 00 00" }),
    });

    render(await Footer());

    expect(screen.getByRole("link", { name: "ada@example.com" })).toHaveAttribute("href", "mailto:ada@example.com");
    expect(screen.getByRole("link", { name: "+46 70 000 00 00" })).toHaveAttribute("href", "tel:+46700000000");
  });

  it("keeps the rest of the footer when the backend fails", async () => {
    vi.mocked(getMyInfo).mockRejectedValue(new Error("502 Bad Gateway for /api/resume/me"));

    render(await Footer());

    expect(screen.getByText("No cookies. No tracking.")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "No cookies. No tracking." })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /@/ })).not.toBeInTheDocument();
  });
});
