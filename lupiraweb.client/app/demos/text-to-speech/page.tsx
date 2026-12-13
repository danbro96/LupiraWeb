import DemoUnavailable from "@/src/components/DemoUnavailable";
import { DemoKind } from "@/src/api/models";
import { availableDemos } from "@/src/demos";
import TextToSpeechDemo from "./TextToSpeechDemo";

export default async function TextToSpeechDemoPage() {
  return (await availableDemos()).has(DemoKind.TextToSpeech) ? (
    <TextToSpeechDemo />
  ) : (
    <DemoUnavailable title="Text-to-Speech" />
  );
}
