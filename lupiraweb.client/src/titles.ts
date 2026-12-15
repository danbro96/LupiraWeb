import type { Engagement } from "@/src/api/models";
import { formatPeriod } from "@/src/dates";

export type TitleLine = { text: string; period: string };

export function titleLines({ title, titles, start, end }: Pick<Engagement, "title" | "titles" | "start" | "end">): TitleLine[] {
  if (titles.length > 0) {
    return [...titles]
      .sort((a, b) => b.from.localeCompare(a.from))
      .map((t) => ({ text: t.text, period: formatPeriod(t.from, t.to ?? end) }));
  }
  return title ? [{ text: title, period: formatPeriod(start, end) }] : [];
}
