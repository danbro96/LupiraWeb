import type { Metadata } from "next";
import Image from "next/image";
import Chip from "@/src/components/Chip";
import ContactCard from "@/src/components/ContactCard";
import Link from "@/src/components/Link";
import PageHeader from "@/src/components/PageHeader";
import SectionCard from "@/src/components/SectionCard";
import Sheet from "@/src/components/Sheet";
import SkillTile from "@/src/components/SkillTile";
import { buttonClass } from "@/src/components/ui";
import { getEngagements, getSkills } from "@/src/api/lupiraWebServerApi";
import type { Engagement } from "@/src/api/models";
import { formatPeriod } from "@/src/dates";
import { roleAt } from "@/src/engagements";
import { loadOr } from "@/src/load";
import { loadProfile } from "@/src/profile";
import { strongestByArea } from "@/src/skills";

export const metadata: Metadata = {
  title: "About",
};

const newestFirst = (a: Engagement, b: Engagement) => b.start.localeCompare(a.start);

function Roles({ engagements }: { engagements: Engagement[] }) {
  return (
    <div className="space-y-6">
      {engagements.map((e) => (
        <div key={e.id}>
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-medium text-fg">{roleAt(e)}</p>
            {!e.end && <Chip tone="signature">Now</Chip>}
          </div>
          <p className="tabular-nums text-xs text-fg-subtle">{formatPeriod(e.start, e.end)}</p>
          {e.summary && <p className="mt-2 leading-relaxed text-fg-muted">{e.summary}</p>}
        </div>
      ))}
    </div>
  );
}

export default async function AboutPage() {
  const [me, engagements, skills] = await Promise.all([
    loadProfile(),
    loadOr("About engagements", async () => (await getEngagements()).data, []),
    loadOr("About skills", async () => (await getSkills()).data, []),
  ]);

  const employment = engagements.filter((e) => e.kind === "Employment").sort(newestFirst);
  const current = employment.filter((e) => !e.end);
  const previous = employment.filter((e) => e.end);
  const education = engagements.filter((e) => e.kind === "Study").sort(newestFirst);
  const strongest = strongestByArea(skills);

  return (
    <>
      <div className="flex flex-col-reverse gap-8 sm:flex-row sm:items-center sm:justify-between">
        <PageHeader title="About" intro={me?.tagline}>
          {me?.bio && <p className="max-w-2xl leading-relaxed text-fg-subtle">{me.bio}</p>}
          <div className="pt-2">
            <a href="/api/resume/pdf" download className={buttonClass("primary")}>
              Download resumé (PDF)
            </a>
          </div>
        </PageHeader>
        {me?.fullName && (
          <Image
            src="/portrait.png"
            alt={me.fullName}
            width={320}
            height={320}
            priority
            className="size-28 shrink-0 rounded-full border-4 border-surface object-cover shadow-float sm:size-40"
          />
        )}
      </div>

      <Sheet>
        <div className="grid gap-6 md:grid-cols-12">
          {current.length > 0 && (
            <SectionCard title="Current role" className="md:col-span-7">
              <Roles engagements={current} />
            </SectionCard>
          )}

          {me && (
            <SectionCard title="Contact" className="md:col-span-5">
              <ContactCard me={me} />
            </SectionCard>
          )}

          {previous.length > 0 && (
            <SectionCard title="Previous roles" className="md:col-span-7">
              <Roles engagements={previous} />
            </SectionCard>
          )}

          {education.length > 0 && (
            <SectionCard title="Education" className="md:col-span-5">
              <Roles engagements={education} />
            </SectionCard>
          )}

          {strongest.length > 0 && (
            <SectionCard
              title="Strongest skills"
              className="md:col-span-12"
              action={
                <div className="flex gap-4 text-sm">
                  <Link href="/skills" tone="quiet">All skills</Link>
                  <Link href="/experience" tone="quiet">Full timeline</Link>
                </div>
              }
            >
              <div className="grid gap-x-7 gap-y-6 sm:grid-cols-2 md:grid-cols-3">
                {strongest.map(({ root, skills: members }) => (
                  <div key={root?.id ?? "other"} role="group" aria-labelledby={`area-${root?.id ?? "other"}`}>
                    <p id={`area-${root?.id ?? "other"}`} className="mb-2 text-sm text-fg-subtle">
                      {root ? <Link href={`/skills/${root.slug}`} tone="quiet">{root.name}</Link> : "Other"}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {members.map((s) => (
                        <SkillTile key={s.id} name={s.name} maturity={s.maturity} href={`/skills/${s.slug}`} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </SectionCard>
          )}
        </div>
      </Sheet>
    </>
  );
}
