import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import Chip from "@/src/components/Chip";
import Link from "@/src/components/Link";
import PageHeader from "@/src/components/PageHeader";
import NextLink from "next/link";
import SectionCard from "@/src/components/SectionCard";
import Sheet from "@/src/components/Sheet";
import SkillBadge from "@/src/components/SkillBadge";
import SkillTile from "@/src/components/SkillTile";
import { getSkill } from "@/src/api/lupiraWebServerApi";
import { ApiError } from "@/src/api/fetcher";
import type { SkillDetailDto } from "@/src/api/models";
import { formatMonth, formatYear } from "@/src/dates";
import { formatHours } from "@/src/hours";
import { roleAt } from "@/src/engagements";

type Props = { params: Promise<{ slug: string }> };

const load = cache(async (slug: string): Promise<SkillDetailDto> => {
  try {
    const res = await getSkill(slug);
    if (res.status === 200) return res.data;
  } catch (err) {
    if (!(err instanceof ApiError && err.status === 404)) throw err;
  }
  notFound();
});

const projectsLine = ({ projects, usage }: SkillDetailDto) =>
  `${projects.length} ${projects.length === 1 ? "project" : "projects"}${usage.coreProjects > 0 ? `, ${usage.coreProjects} core` : ""}`;

const periodLine = ({ usage }: SkillDetailDto) =>
  `Since ${formatYear(usage.firstUsed!)}, ${usage.current || !usage.lastUsed ? "in use" : `last used ${formatYear(usage.lastUsed)}`}`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const skill = await load((await params).slug);
  return { title: skill.name };
}

export default async function SkillPage({ params }: Props) {
  const skill = await load((await params).slug);

  const hasTrajectory = skill.trajectory.length > 0;
  const used = skill.projects.length > 0 || skill.engagements.length > 0;

  return (
    <>
      <PageHeader
        title={skill.name}
        back={{ href: "/skills", label: "← Skills" }}
        meta={
          <>
            <span>{skill.category}</span>
            <span aria-hidden="true">·</span>
            <SkillTile name={skill.maturity} maturity={skill.maturity} />
          </>
        }
      >
        {skill.parent && (
          <p className="text-sm text-fg-subtle">
            Part of <Link href={`/skills/${skill.parent.slug}`}>{skill.parent.name}</Link>
          </p>
        )}
      </PageHeader>

      <Sheet>
        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          {hasTrajectory && (
            <SectionCard title="Maturity over time" className="lg:col-span-7">
              <ol className="ml-1.5 border-l-2 border-line">
                {skill.trajectory.map((point, i) => (
                  <li key={`${point.occurredOn}-${point.maturity}`} className="relative pb-6 pl-6 last:pb-1">
                    <span
                      aria-hidden="true"
                      className={`absolute top-1 -left-[7px] size-3 rounded-full border-2 border-accent ${i === skill.trajectory.length - 1 ? "bg-accent" : "bg-surface"}`}
                    />
                    <p className="tabular-nums text-xs text-fg-subtle">{formatMonth(point.occurredOn)}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <SkillTile name={point.maturity} maturity={point.maturity} />
                      {point.reason && <span className="text-fg-muted">{point.reason}</span>}
                    </div>
                  </li>
                ))}
              </ol>
            </SectionCard>
          )}

          {(used || skill.usedWith.length > 0 || skill.children.length > 0) && (
            <div className={`space-y-6 ${hasTrajectory ? "lg:col-span-5" : "lg:col-span-12"}`}>
              {(skill.projects.length > 0 || skill.usage.firstUsed) && (
                <SectionCard title="Usage">
                  <ul className="space-y-1 text-sm text-fg-muted">
                    {skill.usage.hours && (
                      <li>{`${skill.usage.hoursComplete ? "" : "at least "}${formatHours(skill.usage.hours)}`}</li>
                    )}
                    {skill.projects.length > 0 && (
                      <li>{projectsLine(skill)}</li>
                    )}
                    {skill.usage.firstUsed && (
                      <li>{periodLine(skill)}</li>
                    )}
                  </ul>
                </SectionCard>
              )}

              {used && (
                <SectionCard title="Used in">
                  <ul className="divide-y divide-surface-raised border-t border-surface-raised text-sm">
                    {skill.projects.map((p) => (
                      <li key={p.slug} className="flex items-center justify-between gap-3 py-2.5">
                        <span className="flex min-w-0 flex-col">
                          <NextLink href={`/work/${p.slug}`} className="text-link transition-colors hover:text-fg">
                            {p.title}
                            <span aria-hidden="true"> →</span>
                          </NextLink>
                          {p.via.length > 0 && <span className="text-xs text-fg-subtle">{`via ${p.via.join(", ")}`}</span>}
                        </span>
                        <span className="flex items-center gap-2 text-xs text-fg-subtle">
                          {p.intensity === "Core" && <Chip tone="signature">Core</Chip>}
                          {p.hours && <span className="tabular-nums">{formatHours(p.hours)}</span>}
                        </span>
                      </li>
                    ))}
                    {skill.engagements.map((e) => (
                      <li key={roleAt(e)} className="py-2.5 text-fg-muted">
                        {roleAt(e)}
                      </li>
                    ))}
                  </ul>
                </SectionCard>
              )}

              {skill.usedWith.length > 0 && (
                <SectionCard title="Often used with">
                  <div className="flex flex-wrap gap-1.5">
                    {skill.usedWith.map((other) => (
                      <SkillBadge key={other.slug} label={other.name} href={`/skills/${other.slug}`} />
                    ))}
                  </div>
                </SectionCard>
              )}

              {skill.children.length > 0 && (
                <SectionCard title="Includes">
                  <ul className="divide-y divide-surface-raised border-t border-surface-raised text-sm">
                    {skill.children.map((child) => (
                      <li key={child.slug} className="flex items-center justify-between gap-3 py-2.5">
                        <NextLink href={`/skills/${child.slug}`} className="text-link transition-colors hover:text-fg">
                          {child.name}
                        </NextLink>
                        {child.hours && <span className="text-xs tabular-nums text-fg-subtle">{formatHours(child.hours)}</span>}
                      </li>
                    ))}
                  </ul>
                </SectionCard>
              )}
            </div>
          )}
        </div>
      </Sheet>
    </>
  );
}
