import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import type { WorkItemDto, WorkMediaDto } from "@/src/api/models";
import WorkPreview from "./WorkPreview";

const media = (over: Partial<WorkMediaDto>): WorkMediaDto => ({
  url: "https://s3.test/bench.png",
  mimeType: "image/png",
  altText: "The test bench",
  role: "Thumbnail",
  ...over,
});

const item = (over: Partial<WorkItemDto>): WorkItemDto => ({
  slug: "test-bench",
  title: "Test bench",
  kind: "Professional",
  status: "Shipped",
  skills: [],
  ...over,
});

describe("WorkPreview", () => {
  it("loops the clip silently, with the thumbnail as its poster", () => {
    const { container } = render(
      <WorkPreview
        work={item({
          thumbnail: media({}),
          clip: media({ url: "https://s3.test/bench.mp4", mimeType: "video/mp4" }),
        })}
      />
    );
    const video = container.querySelector("video")!;
    expect(video).toHaveAttribute("src", "https://s3.test/bench.mp4");
    expect(video).toHaveAttribute("poster", "https://s3.test/bench.png");
    expect(video.muted).toBe(true);
    expect(video.loop).toBe(true);
    expect(video.autoplay).toBe(true);
    expect(video.controls).toBe(false);
  });

  it("shows the thumbnail when there is no clip", () => {
    render(<WorkPreview work={item({ thumbnail: media({}) })} />);
    expect(screen.getByRole("img", { name: "The test bench" })).toHaveAttribute(
      "src",
      "https://s3.test/bench.png"
    );
  });

  it("renders nothing without media", () => {
    const { container } = render(<WorkPreview work={item({})} />);
    expect(container).toBeEmptyDOMElement();
  });
});
