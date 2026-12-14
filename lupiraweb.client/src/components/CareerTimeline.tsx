import type { Engagement } from "@/src/api/models";
import { careerTimeline, type TimelineTone } from "@/src/timeline";

const bars: Record<TimelineTone, string> = {
  current: "bg-accent shadow-[0_0_12px] shadow-accent/35",
  past: "bg-data-3",
  study: "border-[1.5px] border-data-4",
};

const legend: [TimelineTone, string][] = [
  ["current", "Current"],
  ["past", "Past"],
  ["study", "Study"],
];

const tickAlign = (left: number, first: boolean) =>
  first ? "" : left === 100 ? "-translate-x-full" : "-translate-x-1/2";

export type CareerTimelineProps = {
  engagements: Engagement[];
  today: Temporal.PlainDate;
};

export default function CareerTimeline({ engagements, today }: CareerTimelineProps): React.ReactElement {
  const { rows, ticks } = careerTimeline(engagements, today);
  const gridlines = ticks.map((t) => (
    <span key={t.year} className="absolute inset-y-0 border-l border-line/50" style={{ left: `${t.left}%` }} />
  ));

  return (
    <div className="space-y-4">
      <div>
        <ol>
          {rows.map((row) => (
            <li key={row.id} className="grid gap-x-5 sm:grid-cols-[15rem_1fr]">
              <span className="relative min-w-0 self-center overflow-hidden pt-2 sm:py-1.5">
                {row.title && (
                  <span className={`block truncate text-sm ${row.tone === "current" ? "text-fg" : "text-fg-muted"}`}>
                    {row.title}
                    <span className="sr-only"> — </span>
                  </span>
                )}
                <span className={`block truncate ${row.title ? "text-xs text-fg-subtle" : "text-sm text-fg-muted"}`}>
                  {row.institution}
                </span>
                <span className="sr-only">, {row.period}</span>
              </span>
              <div className="relative h-7 sm:h-auto">
                {gridlines}
                <span
                  className={`absolute top-1/2 h-3 -translate-y-1/2 rounded ${bars[row.tone]}`}
                  style={{ left: `${row.left}%`, width: `${row.width}%` }}
                />
              </div>
            </li>
          ))}
        </ol>
        <div aria-hidden="true" className="grid gap-x-5 sm:grid-cols-[15rem_1fr]">
          <span className="hidden sm:block" />
          <div className="relative h-6 tabular-nums text-[11px] text-fg-subtle">
            {ticks.map((t, i) => (
              <span key={t.year} className={`absolute top-1.5 ${tickAlign(t.left, i === 0)}`} style={{ left: `${t.left}%` }}>
                {t.year}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="flex flex-wrap gap-5 tabular-nums text-[11px] text-fg-subtle">
        {legend.map(([tone, label]) => (
          <span key={tone} className="inline-flex items-center gap-1.5">
            <span className={`h-2 w-3.5 rounded-sm ${bars[tone]}`} />
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}
