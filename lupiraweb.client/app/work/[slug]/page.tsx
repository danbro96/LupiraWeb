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
import WorkFacts, { hasWorkFacts } from "@/src/components/WorkFacts";
import WorkMedia from "@/src/components/WorkMedia";
import WorkMilestones from "@/src/components/WorkMilestones";
import { card } from "@/src/components/ui";
import { getWork } from "@/src/api/lupiraWebServerApi";
import { ApiError } from "@/src/api/fetcher";
import type { WorkDetailDto, WorkMediaDto } from "@/src/api/models";
import { formatPeriod } from "@/src/dates";
import { formatHours } from "@/src/hours";
import { isPortrait } from "@/src/workMedia";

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

const FALLBACK_ASPECT = 4 / 3;
const GALLERY_ROW_REM = 14;

function Lead({ media, className = "", maxHeight = "max-h-[70vh]" }: { media: WorkMediaDto; className?: string; maxHeight?: string }) {
  return (
    <figure className={`flex justify-center overflow-hidden rounded-2xl bg-surface-raised shadow-float ${className}`}>
      <WorkMedia media={media} fit="natural" className={maxHeight} />
    </figure>
  );
}

function Narrative({ markdown, className = "" }: { markdown: string; className?: string }) {
  return (
    <div className={`${card} narrative p-6 sm:p-8 ${className}`}>
      <Markdown remarkPlugins={[remarkGfm]}>{markdown}</Markdown>
    </div>
  );
}

function Rail({ work, className = "" }: { work: WorkDetailDto; className?: string }) {
  const hasLinks = work.links.length > 0 || !!work.url;
  return (
    <div className={`space-y-6 ${className}`}>
      {hasWorkFacts(work) && <WorkFacts work={work} />}

      {work.outcome && (
        <SectionCard title="Outcome">
          <p className="leading-relaxed text-fg-muted">{work.outcome}</p>
        </SectionCard>
      )}

      {work.skills.length > 0 && (
        <SectionCard title="Skills">
          <div className="flex flex-wrap gap-1.5">
            {work.skills.map((skill) => (
              <SkillBadge key={skill.slug} label={skill.name} href={`/skills/${skill.slug}`} intensity={skill.intensity} />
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
  );
}

function GalleryItem({ media }: { media: WorkMediaDto }) {
  const aspect = media.width && media.height ? media.width / media.height : FALLBACK_ASPECT;
  return (
    <figure
      className="relative min-w-0 overflow-hidden rounded-2xl bg-surface-raised"
      style={{ flexGrow: aspect, flexBasis: `calc(${aspect} * ${GALLERY_ROW_REM}rem)`, aspectRatio: aspect }}
    >
      <WorkMedia media={media} className="absolute inset-0 h-full" />
      {media.caption && (
        <figcaption className="absolute inset-x-0 bottom-0 bg-fg/80 px-3 py-2 text-sm text-surface">
          {media.caption}
        </figcaption>
      )}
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
  const hasRail = hasWorkFacts(work) || !!work.outcome || work.skills.length > 0 || work.links.length > 0 || !!work.url;
  const sideBySide = !!hero && isPortrait(hero) && (!!work.narrative || hasRail);

  return (
    <>
      <PageHeader
        title={work.title}
        back={{ href: "/work", label: "← Work" }}
        meta={
          <>
            {context && <span>{context}</span>}
            {work.hours && <span>{formatHours(work.hours)}</span>}
            <Chip tone={work.status === "Active" ? "success" : "neutral"} dot={work.status === "Active"}>
              {work.status}
            </Chip>
          </>
        }
        intro={work.description}
      />

      <Sheet>
        {hero && sideBySide ? (
          <div data-layout="portrait" className="grid gap-6 lg:grid-cols-12 lg:items-start">
            <Lead media={hero} maxHeight="max-h-[70vh] lg:max-h-[78vh]" className="lg:col-span-5" />
            <div className="space-y-6 lg:col-span-7">
              {work.narrative && <Narrative markdown={work.narrative} />}
              {hasRail && <Rail work={work} />}
            </div>
          </div>
        ) : (
          <>
            {hero && <Lead media={hero} />}

            {(work.narrative || hasRail) && (
              <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
                {work.narrative && <Narrative markdown={work.narrative} className="lg:col-span-8" />}
                {hasRail && <Rail work={work} className={work.narrative ? "lg:col-span-4" : "lg:col-span-12"} />}
              </div>
            )}
          </>
        )}

        {work.milestones.length > 0 && <WorkMilestones milestones={work.milestones} />}

        {gallery.length > 0 && (
          <section aria-labelledby="gallery" className="space-y-4">
            <h2 id="gallery" className="text-lg font-semibold text-fg">
              Gallery
            </h2>
            <div className="flex flex-wrap gap-3 after:grow after:content-['']">
              {gallery.map((media) => (
                <GalleryItem key={media.url} media={media} />
              ))}
            </div>
          </section>
        )}
      </Sheet>
    </>
  );
}
