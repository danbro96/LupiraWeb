import type { Metadata } from "next";
import ContactCard from "@/src/components/ContactCard";
import Link from "@/src/components/Link";
import SectionCard from "@/src/components/SectionCard";
import SkillBadge from "@/src/components/SkillBadge";
import { getEngagements, getMyInfo, getSkills } from "@/src/api/lupiraWebServerApi";
import type { Engagement, MyInfo } from "@/src/api/models";
import { formatPeriod } from "@/src/dates";
import { roleAt } from "@/src/engagements";
import { loadOr } from "@/src/load";
import { byStrength, maturityLevel } from "@/src/skills";

export const metadata: Metadata = {
  title: "About",
};

const STRONG = maturityLevel("Fluent");

const newestFirst = (a: Engagement, b: Engagement) => b.start.localeCompare(a.start);

function Roles({ engagements }: { engagements: Engagement[] }) {
  return (
    <div className="space-y-6">
      {engagements.map((e) => (
        <div key={e.id}>
          <p className="font-medium text-gray-200">{roleAt(e)}</p>
          <p className="text-xs text-slate-500">{formatPeriod(e.start, e.end)}</p>
          {e.summary && <p className="mt-1 text-slate-400">{e.summary}</p>}
        </div>
      ))}
    </div>
  );
}

export default async function AboutPage() {
  const [me, engagements, skills] = await Promise.all([
    loadOr<MyInfo | null>("About profile", async () => {
      const res = await getMyInfo();
      return res.status === 200 ? res.data : null;
    }, null),
    loadOr("About engagements", async () => (await getEngagements()).data, []),
    loadOr("About skills", async () => (await getSkills()).data, []),
  ]);

  const employment = engagements.filter((e) => e.kind === "Employment").sort(newestFirst);
  const current = employment.filter((e) => !e.end);
  const previous = employment.filter((e) => e.end);
  const education = engagements.filter((e) => e.kind === "Study").sort(newestFirst);
  const strongest = skills.filter((s) => maturityLevel(s.maturity) >= STRONG).sort(byStrength);

  return (
    <article className="mx-auto max-w-5xl space-y-12">
      <header className="space-y-4">
        <h1 className="text-3xl font-semibold tracking-tight text-gray-100">About</h1>
        {me?.tagline && <p className="text-lg text-slate-300">{me.tagline}</p>}
        {me?.bio && <p className="max-w-3xl text-slate-400">{me.bio}</p>}
      </header>

      {current.length > 0 && (
        <SectionCard title="Current role">
          <Roles engagements={current} />
        </SectionCard>
      )}

      {previous.length > 0 && (
        <SectionCard title="Previous roles">
          <Roles engagements={previous} />
        </SectionCard>
      )}

      {education.length > 0 && (
        <SectionCard title="Education">
          <Roles engagements={education} />
        </SectionCard>
      )}

      {strongest.length > 0 && (
        <SectionCard title="Strongest skills">
          <div className="flex flex-wrap gap-2">
            {strongest.map((s) => (
              <SkillBadge key={s.id} label={s.name} href={`/skills/${s.slug}`} />
            ))}
          </div>
          <div className="mt-4 flex gap-4 text-sm">
            <Link href="/skills">All skills</Link>
            <Link href="/experience">Full timeline</Link>
          </div>
        </SectionCard>
      )}

      {me && (
        <SectionCard title="Contact">
          <ContactCard me={me} />
        </SectionCard>
      )}

      <div className="flex justify-end border-t border-slate-800 pt-6">
        <a
          href="/api/resume/pdf"
          download
          className="inline-flex items-center gap-2 rounded-md border border-slate-600 px-4 py-2 text-sm text-gray-200 hover:border-teal-400 hover:text-teal-300 transition-colors"
        >
          Download resumé (PDF)
        </a>
      </div>
    </article>
  );
}
