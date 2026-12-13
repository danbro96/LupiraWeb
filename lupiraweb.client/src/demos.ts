import { unstable_rethrow } from "next/navigation";
import { listDemos } from "@/src/api/lupiraWebServerApi";
import type { DemoKind } from "@/src/api/models";

export async function availableDemos(): Promise<Set<DemoKind>> {
  try {
    const { data } = await listDemos();
    return new Set(data.filter((d) => d.isAvailable).map((d) => d.kind));
  } catch (err) {
    unstable_rethrow(err);
    console.error("Demo availability fetch failed", err);
    return new Set();
  }
}
