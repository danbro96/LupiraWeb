import type { WorkMilestoneDto } from "@/src/api/models";
import { formatMonth } from "@/src/dates";
import SectionCard from "./SectionCard";
import WorkMedia from "./WorkMedia";

export type WorkMilestonesProps = { milestones: WorkMilestoneDto[] };

export default function WorkMilestones({ milestones }: WorkMilestonesProps): React.ReactElement {
  return (
    <SectionCard title="Milestones">
      <ol className="space-y-5">
        {milestones.map((m) => (
          <li key={`${m.on}-${m.title}`} className="grid gap-x-6 gap-y-2 sm:grid-cols-[7rem_1fr]">
            <time dateTime={m.on} className="text-sm font-medium text-fg-muted">
              {formatMonth(m.on)}
            </time>
            <div className="space-y-2">
              <h3 className="font-semibold text-fg">{m.title}</h3>
              {m.note && <p className="leading-relaxed text-fg-muted">{m.note}</p>}
              {m.media && (
                <figure className="max-w-md overflow-hidden rounded-xl bg-surface-raised">
                  <WorkMedia media={m.media} fit="natural" className="max-h-72" />
                </figure>
              )}
            </div>
          </li>
        ))}
      </ol>
    </SectionCard>
  );
}
