import type { Metadata } from "next";
import NextLink from "next/link";
import Chip from "@/src/components/Chip";
import Link from "@/src/components/Link";
import Monogram from "@/src/components/Monogram";
import PageHeader from "@/src/components/PageHeader";
import Sheet from "@/src/components/Sheet";
import SkillBadge from "@/src/components/SkillBadge";
import StrongestSkills from "@/src/components/StrongestSkills";
import { buttonClass, card } from "@/src/components/ui";
import { getEngagements, getSkills } from "@/src/api/lupiraWebServerApi";
import type { Engagement, Skill } from "@/src/api/models";
import { formatPeriod } from "@/src/dates";
import { loadOr } from "@/src/load";
import { careerSpine } from "@/src/spine";
import { titleLines } from "@/src/titles";

export const metadata: Metadata = {
  title: "Experience",
};

const MAX_SKILLS = 4;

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

function Titles({ engagement: e }: { engagement: Engagement }) {
  const lines = titleLines(e);
  if (lines.length === 0) return <p className="tabular-nums text-xs text-fg-subtle">{formatPeriod(e.start, e.end)}</p>;
  return (
    <ul aria-label="Titles" className="space-y-1">
      {lines.map((line) => (
        <li key={`${line.text}-${line.period}`} className="flex flex-wrap items-baseline gap-x-3">
          <span className="font-medium text-fg">{line.text}</span>
          <span className="tabular-nums text-xs text-fg-subtle">{line.period}</span>
        </li>
      ))}
    </ul>
  );
}

function EngagementEntry({ engagement: e }: { engagement: Engagement }) {
  const headingId = `engagement-${e.id}`;
  return (
    <article aria-labelledby={headingId} className={`${card} space-y-3 p-5`}>
      <div className="flex flex-wrap items-center gap-3">
        <Monogram name={e.institution} />
        <h3 id={headingId} className="text-xl font-semibold text-fg">
          {e.institution}
        </h3>
        {!e.end && <Chip tone="signature">Now</Chip>}
      </div>
      <Titles engagement={e} />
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

function StudyEntry({ engagement: e }: { engagement: Engagement }) {
  const headingId = `engagement-${e.id}`;
  return (
    <article aria-labelledby={headingId} className="space-y-2 rounded-2xl border border-line bg-surface/60 p-4">
      <div className="flex flex-wrap items-center gap-3">
        <Monogram name={e.institution} study small />
        <h3 id={headingId} className="font-semibold text-fg">
          {e.institution}
        </h3>
        <span className="ml-auto text-[11px] font-semibold uppercase tracking-wider text-fg-subtle">Studies</span>
      </div>
      {titleLines(e).map((line) => (
        <p key={line.text} className="text-sm text-fg-muted">
          <span className="font-medium text-fg">{line.text}</span> · <span className="tabular-nums">{line.period}</span>
        </p>
      ))}
      {e.summary && <p className="text-sm leading-relaxed text-fg-muted">{e.summary}</p>}
    </article>
  );
}

export default async function ExperiencePage() {
  const [engagements, skills] = await Promise.all([
    loadOr("Experience engagements", async () => (await getEngagements()).data, []),
    loadOr("Experience skills", async () => (await getSkills()).data, []),
  ]);
  const spine = careerSpine(engagements);

  return (
    <>
      <PageHeader title="Experience">
        <div className="pt-2">
          <a href="/api/resume/pdf" download className={buttonClass("primary")}>
            Download resumé (PDF)
          </a>
        </div>
      </PageHeader>

      <Sheet>
        {spine.length === 0 && <p className="text-fg-subtle">Nothing published yet.</p>}

        {spine.length > 0 && (
          <ol
            aria-label="Career"
            className="relative space-y-6 sm:before:absolute sm:before:inset-y-0 sm:before:left-[3.25rem] sm:before:w-0.5 sm:before:bg-line-strong/50"
          >
            {spine.map(({ engagement, year, until }) => (
              <li key={engagement.id} className="sm:grid sm:grid-cols-[6.5rem_1fr] sm:gap-5">
                <div
                  data-spine-year
                  className="relative z-10 mb-2 w-fit self-start rounded-xl border border-line bg-surface px-3 py-1.5 text-center sm:mb-0 sm:mt-3 sm:w-[5.5rem] sm:justify-self-end"
                >
                  <span className="block text-xl font-bold leading-6 tabular-nums text-fg">{year}</span>
                  <span className="block text-xs text-fg-subtle">{until}</span>
                </div>
                {engagement.kind === "Study" ? (
                  <StudyEntry engagement={engagement} />
                ) : (
                  <EngagementEntry engagement={engagement} />
                )}
              </li>
            ))}
          </ol>
        )}

        <StrongestSkills skills={skills} />

        <p className="text-fg-muted">
          Personal and open-source projects are on <Link href="/work?kind=Personal,OpenSource">Work →</Link>
        </p>
      </Sheet>
    </>
  );
}
