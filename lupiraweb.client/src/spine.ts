import type { Engagement } from "@/src/api/models";
import { formatYear } from "@/src/dates";

export type SpineRow = { engagement: Engagement; year: string; until: string };

const FAR_FUTURE = "9999-12-31";

export function careerSpine(engagements: Engagement[]): SpineRow[] {
  return [...engagements]
    .sort(
      (a, b) =>
        (b.end ?? FAR_FUTURE).localeCompare(a.end ?? FAR_FUTURE) || b.start.localeCompare(a.start)
    )
    .map((engagement) => ({
      engagement,
      year: formatYear(engagement.start),
      until: engagement.end ? `– ${formatYear(engagement.end)}` : "– now",
    }));
}
