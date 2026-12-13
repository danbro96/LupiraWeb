import type { Metadata } from "next";
import CareerTimeline from "@/src/components/CareerTimeline";
import Chip from "@/src/components/Chip";
import Eyebrow from "@/src/components/Eyebrow";
import Link from "@/src/components/Link";
import PageHeader from "@/src/components/PageHeader";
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

function Skills({ skills }: { skills: Skill[] }) {
  if (skills.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {skills.map((s) => (
        <SkillBadge key={s.id} label={s.name} href={`/skills/${s.slug}`} />
      ))}
    </div>
  );
}

function EngagementEntry({ engagement: e }: { engagement: Engagement }) {
  const headingId = `engagement-${e.id}`;
  const meta = [formatPeriod(e.start, e.end), kindLabels[e.kind]].filter(Boolean).join(" · ");
  return (
    <article aria-labelledby={headingId} className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <h3 id={headingId} className="font-medium text-fg">{roleAt(e)}</h3>
        {!e.end && <Chip tone="signature">Now</Chip>}
      </div>
      <p className="font-mono text-xs text-fg-subtle">{meta}</p>
      {e.summary && <p className="leading-relaxed text-fg-muted">{e.summary}</p>}
      {e.projects.length > 0 && (
        <ul className="list-disc list-inside space-y-1 text-sm marker:text-fg-subtle">
          {e.projects.map((p) => (
            <li key={p.id}>
              <Link href={`/work/${p.slug}`}>{p.title}</Link>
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
    <article aria-labelledby={headingId} className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <h3 id={headingId} className="font-medium">
          <Link href={`/work/${p.slug}`}>{p.title}</Link>
        </h3>
        {!p.end && <Chip tone="signature">Now</Chip>}
      </div>
      <p className="font-mono text-xs text-fg-subtle">{formatPeriod(p.start, p.end)}</p>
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
    <section className="space-y-8">
      <PageHeader title="Experience" />

      {engagements.length > 0 && (
        <section aria-labelledby="timeline" className={`${card} space-y-4 p-6`}>
          <Eyebrow as="h2" id="timeline">
            Timeline
          </Eyebrow>
          <CareerTimeline engagements={engagements} today={Temporal.Now.plainDateISO()} />
        </section>
      )}

      {entries.length === 0 && <p className="text-fg-subtle">Nothing published yet.</p>}

      {byYear(entries).map(([year, items]) => (
        <section key={year} aria-labelledby={`year-${year}`} className="grid gap-4 sm:grid-cols-[5rem_1fr]">
          <h2 id={`year-${year}`} className="font-mono text-lg text-link">{year}</h2>
          <div className="space-y-8 border-l border-line pl-6">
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
    </section>
  );
}
