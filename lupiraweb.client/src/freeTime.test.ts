import { describe, it, expect } from "vitest";
import type { WorkItemDto } from "@/src/api/models";
import { pickFreeTime } from "./freeTime";

const thumb = { url: "/t.png", mimeType: "image/png", altText: "t", role: "Thumbnail" } as const;

const work = (over: Partial<WorkItemDto>): WorkItemDto => ({
  slug: "w",
  title: "W",
  kind: "Personal",
  status: "Shipped",
  prominence: "Standard",
  skills: [],
  thumbnail: thumb,
  start: "2020-01-01",
  ...over,
});

describe("pickFreeTime", () => {
  it("keeps personal projects that have a thumbnail, newest first", () => {
    const picked = pickFreeTime(
      [
        work({ slug: "old", start: "2014-05-18" }),
        work({ slug: "pro", kind: "Professional", start: "2023-01-01" }),
        work({ slug: "bare", thumbnail: null, start: "2025-01-01" }),
        work({ slug: "new", start: "2026-10-16" }),
        work({ slug: "oss", kind: "OpenSource", start: "2026-06-04" }),
      ],
      4
    );

    expect(picked.map((w) => w.slug)).toEqual(["new", "old"]);
  });

  it("stops at the requested count", () => {
    const items = ["a", "b", "c", "d", "e"].map((slug, i) => work({ slug, start: `202${i}-01-01` }));

    expect(pickFreeTime(items, 3).map((w) => w.slug)).toEqual(["e", "d", "c"]);
  });
});
