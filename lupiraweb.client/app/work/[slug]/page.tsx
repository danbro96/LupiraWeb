import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import Chip from "@/src/components/Chip";
import Link from "@/src/components/Link";
import PageHeader from "@/src/components/PageHeader";
import SectionCard from "@/src/components/SectionCard";
import SkillBadge from "@/src/components/SkillBadge";
import WorkMedia from "@/src/components/WorkMedia";
import { getWork } from "@/src/api/lupiraWebServerApi";
import { ApiError } from "@/src/api/fetcher";
import type { WorkDetailDto } from "@/src/api/models";
import { formatPeriod } from "@/src/dates";

type Props = { params: Promise<{ slug: string }> };

const load = cache(async (slug: string): Promise<WorkDetailDto> => {
  try {
    const res = await getWork(slug);
    if (res.status === 200) return res.data;
  } catch (err) {
    if (!(err instanceof ApiError && err.status === 404)) throw err;
  }
  notFound();
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const work = await load((await params).slug);
  return { title: work.title, description: work.description ?? undefined };
}

export default async function WorkDetailPage({ params }: Props) {
  const work = await load((await params).slug);
  const context = [work.organizationName, formatPeriod(work.start, work.end)]
    .filter(Boolean)
    .join(" · ");

  return (
    <article className="space-y-8">
      <PageHeader
        title={work.title}
        back={{ href: "/work", label: "← Work" }}
        meta={
          <>
            {context && <span>{context}</span>}
            <Chip tone={work.status === "Active" ? "success" : "neutral"} dot={work.status === "Active"}>
              {work.status}
            </Chip>
          </>
        }
        intro={work.description}
      />

      {work.media.map((media) => (
        <figure key={media.url} className="space-y-2">
          <WorkMedia media={media} />
          {media.caption && (
            <figcaption className="text-sm text-fg-subtle">
              {media.caption}
            </figcaption>
          )}
        </figure>
      ))}

      {work.narrative && (
        <div className="narrative">
          <Markdown remarkPlugins={[remarkGfm]}>{work.narrative}</Markdown>
        </div>
      )}

      {work.outcome && (
        <SectionCard title="Outcome">
          <p className="leading-relaxed text-fg-muted">{work.outcome}</p>
        </SectionCard>
      )}

      {work.skills.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {work.skills.map((skill) => (
            <SkillBadge key={skill} label={skill} />
          ))}
        </div>
      )}

      {(work.links.length > 0 || work.url) && (
        <ul className="space-y-1">
          {work.url && (
            <li>
              <Link href={work.url}>{work.url}</Link>
            </li>
          )}
          {work.links.map((link) => (
            <li key={link.url}>
              <Link href={link.url}>{link.title}</Link>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
