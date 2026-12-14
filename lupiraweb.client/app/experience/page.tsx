import type { Metadata } from "next";
import NextLink from "next/link";
import CareerTimeline from "@/src/components/CareerTimeline";
import Chip from "@/src/components/Chip";
import Link from "@/src/components/Link";
import PageHeader from "@/src/components/PageHeader";
import SectionCard from "@/src/components/SectionCard";
import Sheet from "@/src/components/Sheet";
import SkillBadge from "@/src/components/SkillBadge";
import { card } from "@/src/components/ui";
import { getEngagements, getProjects } from "@/src/api/lupiraWebServerApi";
import type { Engagement, EngagementKind, Project, Skill } from "@/src/api/models";
import { formatPeriod } from "@/src/dates";
import { roleAt } from "@/src/engagements";
import { loadOr } from "@/src/load";

export const metadata: Metadata = {
  title: "Experience",
};

type Entry =
  | { kind: "engagement"; start: string; engagement: Engagement }
  | { kind: "project"; start: string; project: Project & { start: string } };

const kindLabels: Partial<Record<EngagementKind, string>> = {
  Study: "Study",
  Hobby: "Hobby",
  Volunteer: "Volunteer",
  OpenSource: "Open source",
};

const MAX_SKILLS = 4;

const entryCard = `${card} space-y-2.5 p-5`;

function Skills({ skills }: { skills: Skill[] }) {
  if (skills.length === 0) return null;
  const hidden = skills.length - MAX_SKILLS;
  return (
    <div className="flex flex-wrap items-center gap-1.5 pt-1">
      {skills.slice(0, MAX_SKILLS).map((s) => (
        <SkillBadge key={s.id} label={s.name} href={`/skills/${s.slug}`} />
      ))}
      {hidden > 0 && <span className="px-1 tabular-nums text-xs text-fg-subtle">+{hidden}</span>}
    </div>
  );
}

function EngagementEntry({ engagement: e }: { engagement: Engagement }) {
  const headingId = `engagement-${e.id}`;
  const meta = [formatPeriod(e.start, e.end), kindLabels[e.kind]].filter(Boolean).join(" · ");
  return (
    <article aria-labelledby={headingId} className={entryCard}>
      <div className="flex flex-wrap items-center gap-2">
        <h3 id={headingId} className="font-semibold text-fg">{roleAt(e)}</h3>
        {!e.end && <Chip tone="signature">Now</Chip>}
      </div>
      <p className="tabular-nums text-xs text-fg-subtle">{meta}</p>
      {e.summary && <p className="leading-relaxed text-fg-muted">{e.summary}</p>}
      {e.projects.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {e.projects.map((p) => (
            <li key={p.id}>
              <NextLink
                href={`/work/${p.slug}`}
                className="inline-block rounded-lg bg-surface-raised px-2.5 py-1 text-sm font-medium text-link transition-colors hover:bg-line"
              >
                {p.title}
                <span aria-hidden="true"> →</span>
              </NextLink>
            </li>
          ))}
        </ul>
      )}
      <Skills skills={e.skills} />
    </article>
  );
}

function ProjectEntry({ project: p }: { project: Project }) {
  const headingId = `project-${p.id}`;
  return (
    <article aria-labelledby={headingId} className={entryCard}>
      <div className="flex flex-wrap items-center gap-2">
        <h3 id={headingId} className="font-semibold">
          <Link href={`/work/${p.slug}`}>{p.title}</Link>
        </h3>
        {!p.end && <Chip tone="signature">Now</Chip>}
      </div>
      <p className="tabular-nums text-xs text-fg-subtle">{formatPeriod(p.start, p.end)}</p>
      {p.description && <p className="leading-relaxed text-fg-muted">{p.description}</p>}
      <Skills skills={p.skills} />
    </article>
  );
}

function byYear(entries: Entry[]): [string, Entry[]][] {
  const years = new Map<string, Entry[]>();
  for (const entry of [...entries].sort((a, b) => b.start.localeCompare(a.start))) {
    const year = entry.start.slice(0, 4);
    years.set(year, [...(years.get(year) ?? []), entry]);
  }
  return [...years];
}

export default async function ExperiencePage() {
  const [engagements, projects] = await Promise.all([
    loadOr("Experience engagements", async () => (await getEngagements()).data, []),
    loadOr("Experience projects", async () => (await getProjects()).data, []),
  ]);

  const entries: Entry[] = [
    ...engagements.map((engagement) => ({ kind: "engagement" as const, start: engagement.start, engagement })),
    ...projects
      .filter((p): p is Project & { start: string } => !p.engagementId && !!p.start)
      .map((project) => ({ kind: "project" as const, start: project.start, project })),
  ];

  return (
    <>
      <PageHeader title="Experience" />

      <Sheet>
        {engagements.length > 0 && (
          <SectionCard title="Timeline">
            <CareerTimeline engagements={engagements} today={Temporal.Now.plainDateISO()} />
          </SectionCard>
        )}

        {entries.length === 0 && <p className="text-fg-subtle">Nothing published yet.</p>}

        {byYear(entries).map(([year, items]) => (
          <section key={year} aria-labelledby={`year-${year}`} className="grid gap-4 sm:grid-cols-[6rem_1fr]">
            <h2 id={`year-${year}`} className="tabular-nums text-2xl font-bold tracking-[-0.02em] text-fg sm:sticky sm:top-6 sm:self-start">
              {year}
            </h2>
            <div className="space-y-4">
              {items.map((entry) =>
                entry.kind === "engagement" ? (
                  <EngagementEntry key={entry.engagement.id} engagement={entry.engagement} />
                ) : (
                  <ProjectEntry key={entry.project.id} project={entry.project} />
                )
              )}
            </div>
          </section>
        ))}
      </Sheet>
    </>
  );
}
