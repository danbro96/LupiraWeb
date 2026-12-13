import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import Link from "@/src/components/Link";
import MaturityDots from "@/src/components/MaturityDots";
import PageHeader from "@/src/components/PageHeader";
import SectionCard from "@/src/components/SectionCard";
import SkillBadge from "@/src/components/SkillBadge";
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

  return (
    <article className="space-y-8">
      <PageHeader
        title={skill.name}
        back={{ href: "/skills", label: "← Skills" }}
        meta={
          <>
            <span>{skill.category}</span>
            <span aria-hidden="true">·</span>
            <span>{skill.maturity}</span>
            <MaturityDots maturity={skill.maturity} />
          </>
        }
      >
        {skill.parent && (
          <p className="text-sm text-fg-subtle">
            Part of <Link href={`/skills/${skill.parent.slug}`}>{skill.parent.name}</Link>
          </p>
        )}
      </PageHeader>

      {skill.children.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {skill.children.map((child) => (
            <SkillBadge key={child.slug} label={child.name} href={`/skills/${child.slug}`} />
          ))}
        </div>
      )}

      {skill.trajectory.length > 0 && (
        <SectionCard title="Maturity over time">
          <ol className="space-y-2">
            {skill.trajectory.map((point) => (
              <li key={`${point.occurredOn}-${point.maturity}`} className="flex flex-wrap gap-x-3">
                <span className="w-20 font-mono text-xs leading-6 text-fg-subtle">{formatMonth(point.occurredOn)}</span>
                <span className="font-medium text-fg">{point.maturity}</span>
                {point.reason && <span className="text-fg-muted">{point.reason}</span>}
              </li>
            ))}
          </ol>
        </SectionCard>
      )}

      {(skill.projects.length > 0 || skill.engagements.length > 0) && (
        <SectionCard title="Used in">
          <ul className="space-y-1">
            {skill.projects.map((p) => (
              <li key={p.slug}>
                <Link href={`/work/${p.slug}`}>{p.title}</Link>
              </li>
            ))}
            {skill.engagements.map((e) => (
              <li key={roleAt(e)} className="text-fg-muted">
                {roleAt(e)}
              </li>
            ))}
          </ul>
        </SectionCard>
      )}
    </article>
  );
}
