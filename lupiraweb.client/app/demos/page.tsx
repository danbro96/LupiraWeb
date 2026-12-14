import type { Metadata } from "next";
import NextLink from "next/link";
import Chip from "@/src/components/Chip";
import PageHeader from "@/src/components/PageHeader";
import Sheet from "@/src/components/Sheet";
import { cardLink } from "@/src/components/ui";
import { DemoKind } from "@/src/api/models";
import { availableDemos } from "@/src/demos";

export const metadata: Metadata = {
  title: "Demos",
};

interface Demo {
  kind: DemoKind;
  href: string;
  title: string;
  description: string;
  icon: React.ReactNode;
}

const demos: Demo[] = [
  {
    kind: DemoKind.Chat,
    href: "/demos/chat",
    title: "Chat",
    description:
      "Send a prompt to a self-hosted LLM and read the reply. Single-shot, no history.",
    icon: <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" />,
  },
  {
    kind: DemoKind.TextToSpeech,
    href: "/demos/text-to-speech",
    title: "Text-to-Speech",
    description:
      "Type some text, pick a voice and speed, and play the synthesized audio.",
    icon: (
      <>
        <path d="M11 5 6 9H3v6h3l5 4V5Z" />
        <path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" />
      </>
    ),
  },
  {
    kind: DemoKind.Vision,
    href: "/demos/vision",
    title: "Vision",
    description:
      "Upload an image and run a caption, OCR, or object-detection task.",
    icon: (
      <>
        <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
        <circle cx="12" cy="12" r="3" />
      </>
    ),
  },
];

export default async function DemosIndexPage() {
  const available = await availableDemos();
  const running = demos.filter((d) => available.has(d.kind));

  return (
    <>
      <PageHeader
        title="Demos"
        intro="Live demos backed by self-hosted services. Each capability is exposed through LupiraWeb's API; the model behind it is an implementation detail."
      />

      <Sheet>
        {running.length === 0 && (
          <p className="text-fg-subtle">No demos are running right now.</p>
        )}

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {running.map((d) => (
            <NextLink key={d.href} href={d.href} className={`${cardLink} flex flex-col gap-3.5 p-6`}>
              <div className="flex items-start justify-between gap-3">
                <span aria-hidden="true" className="flex size-11 items-center justify-center rounded-xl bg-data-2 text-data-5">
                  <svg
                    viewBox="0 0 24 24"
                    className="size-[22px] fill-none stroke-current stroke-2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    {d.icon}
                  </svg>
                </span>
                <Chip tone="success" dot>
                  Online
                </Chip>
              </div>
              <h2 className="text-lg font-semibold text-fg">{d.title}</h2>
              <p className="text-sm leading-relaxed text-fg-muted">{d.description}</p>
              <span className="mt-auto text-sm font-semibold text-link">Try it →</span>
            </NextLink>
          ))}
        </div>
      </Sheet>
    </>
  );
}
