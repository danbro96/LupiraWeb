import NextLink from "next/link";
import { useId } from "react";
import type { WorkItemDto } from "@/src/api/models";
import { formatPeriod } from "@/src/dates";
import Chip from "./Chip";
import WorkCover from "./WorkCover";
import WorkMedia from "./WorkMedia";
import { cardLink } from "./ui";

export default function WorkCard({ work }: { work: WorkItemDto }): React.ReactElement {
  const titleId = useId();
  const active = work.status === "Active";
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
        <h3 id={titleId} className="font-semibold text-fg">
          {work.title}
        </h3>
        <p className="font-mono text-xs text-fg-subtle">{formatPeriod(work.start, work.end)}</p>
        {work.description && <p className="text-sm leading-relaxed text-fg-muted">{work.description}</p>}
      </div>
    </NextLink>
  );
}
