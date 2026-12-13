import type { Metadata } from "next";
import Link from "@/src/components/Link";
import MaturityLegend from "@/src/components/MaturityLegend";
import PageHeader from "@/src/components/PageHeader";
import SkillTile from "@/src/components/SkillTile";
import { card } from "@/src/components/ui";
import { getSkills } from "@/src/api/lupiraWebServerApi";
import { loadOr } from "@/src/load";
import { groupSkills } from "@/src/skills";

export const metadata: Metadata = {
  title: "Skills",
};

export default async function SkillsPage() {
  const skills = await loadOr("Skills", async () => (await getSkills()).data, []);

  return (
    <section className="space-y-8">
      <PageHeader title="Skills" />

      {skills.length === 0 ? <p className="text-fg-subtle">Nothing published yet.</p> : <MaturityLegend />}

      {groupSkills(skills).map(({ root, skills: members }, i) => (
        <section key={root?.id ?? "other"} aria-labelledby={`skill-group-${i}`} className={`${card} space-y-4 p-6`}>
          <div className="flex items-baseline gap-3">
            <h2 id={`skill-group-${i}`} className="text-lg font-medium text-fg">
              {root ? <Link href={`/skills/${root.slug}`} tone="plain">{root.name}</Link> : "Other"}
            </h2>
            {root && <span className="font-mono text-xs text-fg-subtle">{root.maturity}</span>}
          </div>
          <ul className="flex flex-wrap gap-2">
            {members.map((skill) => (
              <li key={skill.id}>
                <SkillTile name={skill.name} maturity={skill.maturity} href={`/skills/${skill.slug}`} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </section>
  );
}
