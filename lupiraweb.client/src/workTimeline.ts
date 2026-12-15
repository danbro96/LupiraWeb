import type { Engagement, WorkItemDto } from "@/src/api/models";

export type YearContext = { institution: string; title?: string; note?: string };

export type TimelineYear = { year: number; context: YearContext[]; items: WorkItemDto[] };

const FAR_FUTURE = "9999-12-31";

const yearOf = (iso: string) => Temporal.PlainDate.from(iso).year;

const monthName = (iso: string) => Temporal.PlainDate.from(iso).toLocaleString("en", { month: "short" });

function titleIn(e: Engagement, year: number): string | undefined {
  if (e.titles.length === 0) return e.title ?? undefined;
  const held = e.titles
    .filter((t) => yearOf(t.from) <= year && (t.to ? yearOf(t.to) >= year : true))
    .sort((a, b) => a.from.localeCompare(b.from))
    .map((t) => t.text);
  return held.length > 0 ? held.join(" → ") : undefined;
}

function noteIn(e: Engagement, year: number): string | undefined {
  const from = yearOf(e.start) === year && Temporal.PlainDate.from(e.start).month > 1 ? monthName(e.start) : null;
  const to = e.end && yearOf(e.end) === year && Temporal.PlainDate.from(e.end).month < 12 ? monthName(e.end) : null;
  if (from && to) return `${from}–${to}`;
  if (from) return `from ${from}`;
  if (to) return `to ${to}`;
  return undefined;
}

export function workTimeline(items: WorkItemDto[], engagements: Engagement[], today: string): TimelineYear[] {
  const byYear = new Map<number, TimelineYear>();
  const entry = (year: number) => {
    const existing = byYear.get(year);
    if (existing) return existing;
    const created: TimelineYear = { year, context: [], items: [] };
    byYear.set(year, created);
    return created;
  };

  for (const item of items) {
    if (item.start) entry(yearOf(item.start)).items.push(item);
  }

  const ranked = [...engagements].sort(
    (a, b) => (b.end ?? FAR_FUTURE).localeCompare(a.end ?? FAR_FUTURE) || b.start.localeCompare(a.start)
  );
  for (const e of ranked) {
    for (let year = yearOf(e.start); year <= yearOf(e.end ?? today); year++) {
      entry(year).context.push({ institution: e.institution, title: titleIn(e, year), note: noteIn(e, year) });
    }
  }

  return [...byYear.values()]
    .sort((a, b) => b.year - a.year)
    .map((y) => ({
      ...y,
      items: y.items.sort((a, b) => b.start!.localeCompare(a.start!) || a.title.localeCompare(b.title)),
    }));
}
