import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import Chip from "@/src/components/Chip";
import Link from "@/src/components/Link";
import PageHeader from "@/src/components/PageHeader";
import SectionCard from "@/src/components/SectionCard";
import Sheet from "@/src/components/Sheet";
import SkillBadge from "@/src/components/SkillBadge";
import WorkMedia from "@/src/components/WorkMedia";
import { card } from "@/src/components/ui";
import { getWork } from "@/src/api/lupiraWebServerApi";
import { ApiError } from "@/src/api/fetcher";
import type { WorkDetailDto, WorkMediaDto } from "@/src/api/models";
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

function Figure({ media, className }: { media: WorkMediaDto; className: string }) {
  return (
    <figure className="space-y-2">
      <WorkMedia media={media} className={className} />
      {media.caption && <figcaption className="text-sm text-fg-subtle">{media.caption}</figcaption>}
    </figure>
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const work = await load((await params).slug);
  return { title: work.title, description: work.description ?? undefined };
}

export default async function WorkDetailPage({ params }: Props) {
  const work = await load((await params).slug);
  const context = [work.organizationName, formatPeriod(work.start, work.end)]
    .filter(Boolean)
    .join(" · ");

  const [hero, ...gallery] = work.media;
  const hasLinks = work.links.length > 0 || !!work.url;
  const hasRail = !!work.outcome || work.skills.length > 0 || hasLinks;

  return (
    <>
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

      <Sheet>
        {hero && <Figure media={hero} className="aspect-video rounded-2xl shadow-float" />}

        {(work.narrative || hasRail) && (
          <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
            {work.narrative && (
              <div className={`${card} narrative p-6 sm:p-8 lg:col-span-8`}>
                <Markdown remarkPlugins={[remarkGfm]}>{work.narrative}</Markdown>
              </div>
            )}

            {hasRail && (
              <div className={`space-y-6 ${work.narrative ? "lg:col-span-4" : "lg:col-span-12"}`}>
                {work.outcome && (
                  <SectionCard title="Outcome">
                    <p className="leading-relaxed text-fg-muted">{work.outcome}</p>
                  </SectionCard>
                )}

                {work.skills.length > 0 && (
                  <SectionCard title="Skills">
                    <div className="flex flex-wrap gap-1.5">
                      {work.skills.map((skill) => (
                        <SkillBadge key={skill} label={skill} />
                      ))}
                    </div>
                  </SectionCard>
                )}

                {hasLinks && (
                  <SectionCard title="Links">
                    <ul className="space-y-1.5 text-sm">
                      {work.url && (
                        <li className="truncate">
                          <Link href={work.url}>{work.url}</Link>
                        </li>
                      )}
                      {work.links.map((link) => (
                        <li key={link.url}>
                          <Link href={link.url}>{link.title}</Link>
                        </li>
                      ))}
                    </ul>
                  </SectionCard>
                )}
              </div>
            )}
          </div>
        )}

        {gallery.length > 0 && (
          <section aria-labelledby="gallery" className="space-y-4">
            <h2 id="gallery" className="text-lg font-semibold text-fg">
              Gallery
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {gallery.map((media) => (
                <Figure key={media.url} media={media} className="aspect-[4/3] rounded-2xl" />
              ))}
            </div>
          </section>
        )}
      </Sheet>
    </>
  );
}
