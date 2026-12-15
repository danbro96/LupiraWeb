import { describe, it, expect } from "vitest";
import type { WorkMediaDto } from "@/src/api/models";
import { isPortrait } from "./workMedia";

const media = (over: Partial<WorkMediaDto>): WorkMediaDto => ({
  url: "https://s3.test/x.jpg",
  mimeType: "image/jpeg",
  altText: "X",
  role: "Hero",
  ...over,
});

describe("isPortrait", () => {
  it("is true for an image taller than wide", () => {
    expect(isPortrait(media({ width: 1072, height: 1920 }))).toBe(true);
  });

  it("is false for landscape and square images", () => {
    expect(isPortrait(media({ width: 1920, height: 1072 }))).toBe(false);
    expect(isPortrait(media({ width: 1000, height: 1000 }))).toBe(false);
  });

  it("is false when a dimension is missing", () => {
    expect(isPortrait(media({ width: 600 }))).toBe(false);
    expect(isPortrait(media({ height: 1200 }))).toBe(false);
  });

  it("is false for video", () => {
    expect(isPortrait(media({ mimeType: "video/mp4", width: 600, height: 1200 }))).toBe(false);
  });
});
