import type { WorkItemDto } from "@/src/api/models";

export function pickFreeTime(items: WorkItemDto[], count: number): WorkItemDto[] {
  return items
    .filter((w) => w.kind === "Personal" && w.thumbnail)
    .sort((a, b) => (b.start ?? "").localeCompare(a.start ?? ""))
    .slice(0, count);
}
