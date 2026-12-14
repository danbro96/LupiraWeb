import NextLink from "next/link";
import { useId } from "react";
import type { WorkItemDto } from "@/src/api/models";
import { formatPeriod } from "@/src/dates";
import Chip from "./Chip";
import WorkCover from "./WorkCover";
import WorkMedia from "./WorkMedia";
import { cardLink } from "./ui";

const MAX_SKILLS = 4;
const skillChip = "rounded-md border px-2 py-0.5 font-mono text-xs";

export type WorkCardProps = {
  work: WorkItemDto;
  highlightSkill?: string;
};

export default function WorkCard({ work, highlightSkill }: WorkCardProps): React.ReactElement {
  const titleId = useId();
  const active = work.status === "Active";
  const skills = [...work.skills].sort((a, b) => Number(b.slug === highlightSkill) - Number(a.slug === highlightSkill));
  const hidden = skills.length - MAX_SKILLS;
  return (
    <NextLink
      href={`/work/${work.slug}`}
      aria-labelledby={titleId}
      className={`${cardLink} block h-full overflow-hidden`}
    >
      {work.thumbnail ? <WorkMedia media={work.thumbnail} className="aspect-video rounded-none" /> : <WorkCover />}
      <div className="space-y-2 p-5">
        <Chip tone={active ? "success" : "neutral"} dot={active}>
          {work.status}
        </Chip>
        <h2 id={titleId} className="font-semibold text-fg">
          {work.title}
        </h2>
        <p className="font-mono text-xs text-fg-subtle">{formatPeriod(work.start, work.end)}</p>
        {work.description && <p className="line-clamp-2 text-sm leading-relaxed text-fg-muted">{work.description}</p>}
        {skills.length > 0 && (
          <ul aria-label="Skills" className="flex flex-wrap gap-1.5 pt-1">
            {skills.slice(0, MAX_SKILLS).map((s) => (
              <li key={s.slug}>
                {s.slug === highlightSkill ? (
                  <mark className={`${skillChip} border-accent bg-transparent text-link`}>{s.name}</mark>
                ) : (
                  <span className={`${skillChip} border-line text-fg-muted`}>{s.name}</span>
                )}
              </li>
            ))}
            {hidden > 0 && <li className="px-1 py-0.5 font-mono text-xs text-fg-subtle">+{hidden}</li>}
          </ul>
        )}
      </div>
    </NextLink>
  );
}
