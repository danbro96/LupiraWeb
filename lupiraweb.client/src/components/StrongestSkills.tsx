import type { Skill } from "@/src/api/models";
import { strongestByArea } from "@/src/skills";
import Link from "./Link";
import SectionCard from "./SectionCard";
import SkillTile from "./SkillTile";

export default function StrongestSkills({ skills }: { skills: Skill[] }): React.ReactElement | null {
  const strongest = strongestByArea(skills);
  if (strongest.length === 0) return null;
  return (
    <SectionCard
      title="Strongest skills"
      action={
        <Link href="/skills" tone="quiet">
          All skills
        </Link>
      }
    >
      <div className="grid gap-x-7 gap-y-6 sm:grid-cols-2 md:grid-cols-3">
        {strongest.map(({ root, skills: members }) => (
          <div key={root?.id ?? "other"} role="group" aria-labelledby={`area-${root?.id ?? "other"}`}>
            <p id={`area-${root?.id ?? "other"}`} className="mb-2 text-sm text-fg-subtle">
              {root ? (
                <Link href={`/skills/${root.slug}`} tone="quiet">
                  {root.name}
                </Link>
              ) : (
                "Other"
              )}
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
  );
}
