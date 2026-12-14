import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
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
import { formatMonth } from "@/src/dates";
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
              {used && (
                <SectionCard title="Used in">
                  <ul className="divide-y divide-surface-raised border-t border-surface-raised text-sm">
                    {skill.projects.map((p) => (
                      <li key={p.slug}>
                        <NextLink
                          href={`/work/${p.slug}`}
                          className="flex justify-between gap-3 py-2.5 text-link transition-colors hover:text-fg"
                        >
                          {p.title}
                          <span aria-hidden="true">→</span>
                        </NextLink>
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
                  <div className="flex flex-wrap gap-1.5">
                    {skill.children.map((child) => (
                      <SkillBadge key={child.slug} label={child.name} href={`/skills/${child.slug}`} />
                    ))}
                  </div>
                </SectionCard>
              )}
            </div>
          )}
        </div>
      </Sheet>
    </>
  );
}
