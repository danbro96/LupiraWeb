import type { Engagement } from "@/src/api/models";
import { formatPeriod } from "@/src/dates";

export type TimelineTone = "current" | "past" | "study";

export type TimelineRow = {
  id: string;
  title: string | null;
  institution: string;
  period: string;
  tone: TimelineTone;
  left: number;
  width: number;
};

export type TimelineTick = { year: number; left: number };

const MIN_WIDTH = 0.75;
const TICK_COUNT = 5;

const toneOf = (e: Engagement): TimelineTone => (!e.end ? "current" : e.kind === "Study" ? "study" : "past");

export function careerTimeline(
  engagements: Engagement[],
  today: Temporal.PlainDate
): { rows: TimelineRow[]; ticks: TimelineTick[] } {
  const date = (iso: string) => Temporal.PlainDate.from(iso);
  const endOf = (e: Engagement) => (e.end ? date(e.end) : today);
  const firstYear = Math.min(...engagements.map((e) => date(e.start).year));
  const lastYear = Math.max(today.year, ...engagements.map((e) => endOf(e).year)) + 1;
  const origin = Temporal.PlainDate.from({ year: firstYear, month: 1, day: 1 });
  const span = origin.until(Temporal.PlainDate.from({ year: lastYear, month: 1, day: 1 })).days;
  const percent = (d: Temporal.PlainDate) => (origin.until(d).days / span) * 100;

  const rows = [...engagements]
    .sort((a, b) => b.start.localeCompare(a.start))
    .map((e) => ({
      id: e.id,
      title: e.title ?? null,
      institution: e.institution,
      period: formatPeriod(e.start, e.end),
      tone: toneOf(e),
      left: percent(date(e.start)),
      width: Math.max(MIN_WIDTH, percent(endOf(e)) - percent(date(e.start))),
    }));

  const step = Math.ceil((lastYear - firstYear) / TICK_COUNT);
  const ticks: TimelineTick[] = [];
  for (let year = firstYear; year <= lastYear; year += step) {
    ticks.push({ year, left: percent(Temporal.PlainDate.from({ year, month: 1, day: 1 })) });
  }
  return { rows, ticks };
}
