import { Maturity, type Skill } from "@/src/api/models";

export type SkillGroup = { root: Skill | null; skills: Skill[] };

const levels = Object.values(Maturity);

export const maturityLevel = (maturity: Maturity) => levels.indexOf(maturity);

type Ranked = Pick<Skill, "name" | "maturity">;

export const byStrength = (a: Ranked, b: Ranked) =>
  maturityLevel(b.maturity) - maturityLevel(a.maturity) || a.name.localeCompare(b.name);

export function skillCount(skills: Skill[]): number {
  const ids = new Set(skills.map((s) => s.id));
  const parents = new Set(skills.map((s) => s.parentSkillId));
  const isArea = (s: Skill) => (!s.parentSkillId || !ids.has(s.parentSkillId)) && parents.has(s.id);
  return skills.filter((s) => !isArea(s)).length;
}

const STRONG = maturityLevel("Fluent");

export function strongestByArea(skills: Skill[]): SkillGroup[] {
  const ids = new Set(skills.map((s) => s.id));
  const childrenOf = (skill: Skill) => skills.filter((s) => s.parentSkillId === skill.id);
  const strong = (skill: Skill) => maturityLevel(skill.maturity) >= STRONG;
  const topLevel = skills.filter((s) => !s.parentSkillId || !ids.has(s.parentSkillId));

  const areas: SkillGroup[] = topLevel
    .map((root) => ({ root, skills: childrenOf(root).filter(strong).sort(byStrength) }))
    .filter((g) => g.skills.length > 0)
    .sort((a, b) => a.root.name.localeCompare(b.root.name));
  const standalone = topLevel
    .filter((s) => childrenOf(s).length === 0 && strong(s))
    .sort(byStrength);
  return standalone.length > 0 ? [...areas, { root: null, skills: standalone }] : areas;
}
