import { Maturity, type Skill } from "@/src/api/models";

export type SkillGroup = { root: Skill | null; skills: Skill[] };

const levels = Object.values(Maturity);

export const maturityLevel = (maturity: Maturity) => levels.indexOf(maturity);

export const byStrength = (a: Skill, b: Skill) =>
  maturityLevel(b.maturity) - maturityLevel(a.maturity) || a.name.localeCompare(b.name);

export function groupSkills(skills: Skill[]): SkillGroup[] {
  const byId = new Map(skills.map((s) => [s.id, s]));
  const rootOf = (skill: Skill): Skill => {
    const parent = skill.parentSkillId ? byId.get(skill.parentSkillId) : undefined;
    return parent ? rootOf(parent) : skill;
  };

  const members = new Map<Skill, Skill[]>();
  for (const skill of skills) {
    const root = rootOf(skill);
    if (root !== skill) members.set(root, [...(members.get(root) ?? []), skill]);
  }

  const groups: SkillGroup[] = [...members]
    .map(([root, list]) => ({ root, skills: list.sort(byStrength) }))
    .sort((a, b) => a.root!.name.localeCompare(b.root!.name));
  const standalone = skills
    .filter((s) => rootOf(s) === s && !members.has(s))
    .sort(byStrength);
  return standalone.length > 0 ? [...groups, { root: null, skills: standalone }] : groups;
}
