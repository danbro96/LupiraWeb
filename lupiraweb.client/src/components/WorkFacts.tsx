import type { WorkDetailDto } from "@/src/api/models";
import { AUDIENCE_LABEL, formatTeam } from "@/src/workFacts";
import SectionCard from "./SectionCard";

export type WorkFactsProps = { work: WorkDetailDto; className?: string };

export function hasWorkFacts(work: WorkDetailDto): boolean {
  return !!work.role || !!work.teamSize || !!work.audience || work.impact.length > 0;
}

export default function WorkFacts({ work, className = "" }: WorkFactsProps): React.ReactElement {
  const rows: [string, string][] = [
    ...(work.role ? [["Role", work.role] as [string, string]] : []),
    ...(work.teamSize ? [["Team", formatTeam(work.teamSize)] as [string, string]] : []),
    ...(work.audience ? [["Audience", AUDIENCE_LABEL[work.audience]] as [string, string]] : []),
    ...work.impact.map((i): [string, string] => [i.label, i.value]),
  ];
  return (
    <SectionCard title="At a glance" className={className}>
      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-fg-muted">{label}</dt>
            <dd className="font-medium text-fg">{value}</dd>
          </div>
        ))}
      </dl>
    </SectionCard>
  );
}
