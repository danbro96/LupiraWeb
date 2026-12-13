import type { Metadata } from "next";
import NextLink from "next/link";
import Chip from "@/src/components/Chip";
import PageHeader from "@/src/components/PageHeader";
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
}

const demos: Demo[] = [
  {
    kind: DemoKind.Chat,
    href: "/demos/chat",
    title: "Chat",
    description:
      "Send a prompt to a self-hosted LLM and read the reply. Single-shot, no history.",
  },
  {
    kind: DemoKind.TextToSpeech,
    href: "/demos/text-to-speech",
    title: "Text-to-Speech",
    description:
      "Type some text, pick a voice and speed, and play the synthesized audio.",
  },
  {
    kind: DemoKind.Vision,
    href: "/demos/vision",
    title: "Vision",
    description:
      "Upload an image and run a caption, OCR, or object-detection task.",
  },
];

export default async function DemosIndexPage() {
  const available = await availableDemos();
  const running = demos.filter((d) => available.has(d.kind));

  return (
    <article className="mx-auto max-w-5xl space-y-8">
      <PageHeader
        title="Demos"
        intro="Live demos backed by self-hosted services. Each capability is exposed through LupiraWeb's API; the model behind it is an implementation detail."
      />

      {running.length === 0 && (
        <p className="text-fg-subtle">No demos are running right now.</p>
      )}

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {running.map((d) => (
          <NextLink key={d.href} href={d.href} className={`${cardLink} block space-y-3 p-6`}>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-fg">{d.title}</h2>
              <Chip tone="success" dot>
                Online
              </Chip>
            </div>
            <p className="text-sm leading-relaxed text-fg-muted">{d.description}</p>
          </NextLink>
        ))}
      </div>
    </article>
  );
}
