import type { Metadata } from "next";
import Link from "@/src/components/Link";
import SkillBadge from "@/src/components/SkillBadge";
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
      <h3 id={headingId} className="font-medium text-gray-100">{roleAt(e)}</h3>
      <p className="text-xs text-slate-500">{meta}</p>
      {e.summary && <p className="text-slate-400">{e.summary}</p>}
      {e.projects.length > 0 && (
        <ul className="list-disc list-inside text-sm">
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
      <h3 id={headingId} className="font-medium">
        <Link href={`/work/${p.slug}`}>{p.title}</Link>
      </h3>
      <p className="text-xs text-slate-500">{formatPeriod(p.start, p.end)}</p>
      {p.description && <p className="text-slate-400">{p.description}</p>}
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
      <h1 className="text-3xl font-semibold">Experience</h1>

      {entries.length === 0 && <p className="text-slate-400">Nothing published yet.</p>}

      {byYear(entries).map(([year, items]) => (
        <section key={year} aria-labelledby={`year-${year}`} className="grid gap-4 sm:grid-cols-[5rem_1fr]">
          <h2 id={`year-${year}`} className="text-lg font-medium text-teal-400">{year}</h2>
          <div className="space-y-6 border-l border-slate-700 pl-6">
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
