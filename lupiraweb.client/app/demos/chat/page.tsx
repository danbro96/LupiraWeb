import DemoUnavailable from "@/src/components/DemoUnavailable";
import { DemoKind } from "@/src/api/models";
import { availableDemos } from "@/src/demos";
import ChatDemo from "./ChatDemo";

export default async function ChatDemoPage() {
  return (await availableDemos()).has(DemoKind.Chat) ? (
    <ChatDemo />
  ) : (
    <DemoUnavailable title="Chat" />
  );
}
