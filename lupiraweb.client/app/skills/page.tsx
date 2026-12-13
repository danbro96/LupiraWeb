import type { Metadata } from "next";
import Link from "@/src/components/Link";
import MaturityDots from "@/src/components/MaturityDots";
import { getSkills } from "@/src/api/lupiraWebServerApi";
import type { Skill } from "@/src/api/models";
import { loadOr } from "@/src/load";
import { groupSkills } from "@/src/skills";

export const metadata: Metadata = {
  title: "Skills",
};

function SkillLink({ skill }: { skill: Skill }) {
  return (
    <span className="inline-flex items-center gap-2">
      <Link href={`/skills/${skill.slug}`}>{skill.name}</Link>
      <MaturityDots maturity={skill.maturity} />
    </span>
  );
}

export default async function SkillsPage() {
  const skills = await loadOr("Skills", async () => (await getSkills()).data, []);

  return (
    <section className="space-y-8">
      <h1 className="text-3xl font-semibold">Skills</h1>

      {skills.length === 0 && <p className="text-slate-400">Nothing published yet.</p>}

      {groupSkills(skills).map(({ root, skills: members }, i) => (
        <section key={root?.id ?? "other"} aria-labelledby={`skill-group-${i}`} className="space-y-3">
          <div className="flex items-center gap-2">
            <h2 id={`skill-group-${i}`} className="text-lg font-medium text-gray-100">
              {root ? <Link href={`/skills/${root.slug}`}>{root.name}</Link> : "Other"}
            </h2>
            {root && <MaturityDots maturity={root.maturity} />}
          </div>
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {members.map((skill) => (
              <li key={skill.id}>
                <SkillLink skill={skill} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </section>
  );
}
