import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import Link from "@/src/components/Link";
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
      <header className="space-y-2">
        <Link href="/work" className="text-sm">
          ← Work
        </Link>
        <h1 className="text-3xl font-semibold">{work.title}</h1>
        {context && <p className="text-slate-400">{context}</p>}
        {work.description && (
          <p className="text-lg text-slate-300">{work.description}</p>
        )}
      </header>

      {work.media.map((media) => (
        <figure key={media.url} className="space-y-2">
          <WorkMedia media={media} />
          {media.caption && (
            <figcaption className="text-sm text-slate-500">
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
          <p className="text-slate-300">{work.outcome}</p>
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
