import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { listDemos } from "@/src/api/lupiraWebServerApi";
import { DemoKind } from "@/src/api/models";
import ChatDemoPage from "./chat/page";
import TextToSpeechDemoPage from "./text-to-speech/page";
import VisionDemoPage from "./vision/page";

vi.mock("@/src/api/lupiraWebServerApi", () => ({ listDemos: vi.fn() }));
vi.mock("./chat/ChatDemo", () => ({ default: () => <p>chat form</p> }));
vi.mock("./text-to-speech/TextToSpeechDemo", () => ({
  default: () => <p>text-to-speech form</p>,
}));
vi.mock("./vision/VisionDemo", () => ({ default: () => <p>vision form</p> }));

const pages = [
  { kind: DemoKind.Chat, title: "Chat", form: "chat form", Page: ChatDemoPage },
  {
    kind: DemoKind.TextToSpeech,
    title: "Text-to-Speech",
    form: "text-to-speech form",
    Page: TextToSpeechDemoPage,
  },
  {
    kind: DemoKind.Vision,
    title: "Vision",
    form: "vision form",
    Page: VisionDemoPage,
  },
];

const availability = (kind: DemoKind, isAvailable: boolean) => ({
  status: 200 as const,
  headers: new Headers(),
  data: [{ kind, isAvailable }],
});

describe.each(pages)("$title demo page", ({ kind, title, form, Page }) => {
  beforeEach(() => {
    vi.mocked(listDemos).mockReset();
  });

  it("shows the demo when its backend is up", async () => {
    vi.mocked(listDemos).mockResolvedValue(availability(kind, true));

    render(await Page());

    expect(screen.getByText(form)).toBeInTheDocument();
  });

  it("shows an offline notice instead of the demo when its backend is down", async () => {
    vi.mocked(listDemos).mockResolvedValue(availability(kind, false));

    render(await Page());

    expect(screen.queryByText(form)).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: title })).toBeInTheDocument();
    expect(
      screen.getByText("This demo is offline right now.")
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "← Demos" })).toHaveAttribute(
      "href",
      "/demos"
    );
  });
});
