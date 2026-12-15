import NextLink from "next/link";
import { useId } from "react";
import type { WorkItemDto } from "@/src/api/models";
import { formatPeriod } from "@/src/dates";
import Chip from "./Chip";
import WorkMedia from "./WorkMedia";
import { cardLink } from "./ui";

export default function TimelineCard({ work }: { work: WorkItemDto }): React.ReactElement {
  const titleId = useId();
  const meta = [work.organizationName, formatPeriod(work.start, work.end)].filter(Boolean).join(" · ");
  return (
    <NextLink
      href={`/work/${work.slug}`}
      aria-labelledby={titleId}
      className={`${cardLink} flex h-full gap-4 border-l-4 p-4 ${work.organizationName ? "border-l-accent" : "border-l-line-strong"}`}
    >
      {work.thumbnail && (
        <div className="size-20 shrink-0 overflow-hidden rounded-lg">
          <WorkMedia media={work.thumbnail} className="size-full" />
        </div>
      )}
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 id={titleId} className="font-semibold text-fg">
            {work.title}
          </h3>
          {work.prominence === "Featured" && <Chip tone="signature">Featured</Chip>}
        </div>
        <p className="tabular-nums text-xs text-fg-subtle">{meta}</p>
        {work.description && <p className="line-clamp-2 text-sm leading-relaxed text-fg-muted">{work.description}</p>}
      </div>
    </NextLink>
  );
}
