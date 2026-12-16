import { describe, it, expect, vi, beforeEach } from "vitest";
import { getMyInfo } from "@/src/api/lupiraWebServerApi";
import { myInfo } from "@/src/testing/dtos";
import { generateMetadata } from "./layout";

vi.mock("@/src/api/lupiraWebServerApi", () => ({ getMyInfo: vi.fn() }));

describe("site metadata", () => {
  beforeEach(() => {
    vi.mocked(getMyInfo).mockReset();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("describes the site with the profile name", async () => {
    vi.mocked(getMyInfo).mockResolvedValue({
      status: 200,
      headers: new Headers(),
      data: myInfo({ id: "1", fullName: "Ada Lovelace" }),
    });

    const metadata = await generateMetadata();

    expect(metadata.description).toBe("Portfolio of Ada Lovelace.");
    expect(metadata.openGraph?.description).toBe("Portfolio of Ada Lovelace.");
    expect(metadata.openGraph?.images).toEqual([{ url: "/og", width: 1200, height: 630, alt: "Ada Lovelace" }]);
  });

  it("omits the description when the profile cannot be loaded", async () => {
    vi.mocked(getMyInfo).mockRejectedValue(new Error("502 Bad Gateway for /api/resume/me"));

    const metadata = await generateMetadata();

    expect(metadata.description).toBeUndefined();
    expect(metadata.openGraph?.images).toEqual([{ url: "/og", width: 1200, height: 630, alt: "lupira.com" }]);
    expect(metadata.title).toEqual({ template: "%s - Lupira", default: "Lupira" });
  });
});
