import DemoUnavailable from "@/src/components/DemoUnavailable";
import { DemoKind } from "@/src/api/models";
import { availableDemos } from "@/src/demos";
import VisionDemo from "./VisionDemo";

export default async function VisionDemoPage() {
  return (await availableDemos()).has(DemoKind.Vision) ? (
    <VisionDemo />
  ) : (
    <DemoUnavailable title="Vision" />
  );
}
