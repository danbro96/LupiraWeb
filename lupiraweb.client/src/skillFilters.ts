import { Maturity, type SkillCategory, type SkillItemDto } from "@/src/api/models";
import { byStrength, featuredThenStrongest } from "@/src/skills";
import { firstParam, listParam, oneOf, toQuery, type SearchParams } from "@/src/url";

export const skillGroupings = { area: "Area", maturity: "Maturity", kind: "Kind" } as const;

export type SkillGrouping = keyof typeof skillGroupings;

export const skillSorts = { strong: "Strongest first", used: "Most used", hours: "Most hours", new: "Newest", az: "A–Z" } as const;

export type SkillSort = keyof typeof skillSorts;

export type SkillFilters = {
  q: string;
  levels: Maturity[];
  group: SkillGrouping;
  sort: SkillSort;
};

export type SkillTileGroup = { key: string; name: string; href?: string; meta: string; skills: SkillItemDto[] };

export const defaultSkillFilters: SkillFilters = { q: "", levels: [], group: "area", sort: "strong" };

const OTHER = "Other";

const levels = Object.values(Maturity);

const kindLabels: Record<SkillCategory, string> = {
  Language: "Languages",
  Framework: "Frameworks",
  Tool: "Tools",
  Platform: "Platforms",
  Method: "Methods",
  Domain: "Domains",
  Other: OTHER,
  SpokenLanguage: "Spoken languages",
};

const pick = <T extends string>(options: Record<T, string>, value: string, fallback: T): T =>
  oneOf(Object.keys(options) as T[], [value])[0] ?? fallback;

export function parseSkillFilters(params: SearchParams): SkillFilters {
  return {
    q: firstParam(params.q),
    levels: oneOf(levels, listParam(params.level)),
    group: pick(skillGroupings, firstParam(params.group), defaultSkillFilters.group),
    sort: pick(skillSorts, firstParam(params.sort), defaultSkillFilters.sort),
  };
}

export function serializeSkillFilters(f: SkillFilters): string {
  return toQuery([
    ["q", f.q.trim() ? [f.q.trim()] : []],
    ["group", f.group === defaultSkillFilters.group ? [] : [f.group]],
    ["sort", f.sort === defaultSkillFilters.sort ? [] : [f.sort]],
    ["level", f.levels],
  ]);
}

export function areaOf(item: SkillItemDto, items: SkillItemDto[]): SkillItemDto | null {
  const parent = item.parentSlug ? items.find((s) => s.slug === item.parentSlug) : undefined;
  if (parent) return areaOf(parent, items);
  return items.some((s) => s.parentSlug === item.slug) ? item : null;
}

export function matchesSkill(item: SkillItemDto, f: SkillFilters): boolean {
  if (f.levels.length > 0 && !f.levels.includes(item.maturity)) return false;
  const q = f.q.trim().toLowerCase();
  return !q || [item.name, ...item.aliases].some((text) => text.toLowerCase().includes(q));
}

export function sortSkills(items: SkillItemDto[], sort: SkillSort): SkillItemDto[] {
  const compare: Record<SkillSort, (a: SkillItemDto, b: SkillItemDto) => number> = {
    strong: featuredThenStrongest,
    used: (a, b) => b.projectCount - a.projectCount || byStrength(a, b),
    hours: (a, b) => (b.usage.hours ?? 0) - (a.usage.hours ?? 0) || byStrength(a, b),
    new: (a, b) => (b.since ?? "").localeCompare(a.since ?? "") || a.name.localeCompare(b.name),
    az: (a, b) => a.name.localeCompare(b.name),
  };
  return [...items].sort(compare[sort]);
}

export const isSkillTile = (item: SkillItemDto, items: SkillItemDto[]): boolean => areaOf(item, items) !== item;

export function skillGroups(items: SkillItemDto[], f: SkillFilters): SkillTileGroup[] {
  const tiles = sortSkills(items.filter((s) => isSkillTile(s, items) && matchesSkill(s, f)), f.sort);
  const groups = new Map<string, Omit<SkillTileGroup, "meta"> & { level?: Maturity }>();
  for (const skill of tiles) {
    const area = f.group === "area" ? areaOf(skill, items) : null;
    const [key, name] =
      f.group === "area" ? [area?.slug ?? OTHER, area?.name ?? OTHER]
      : f.group === "maturity" ? [skill.maturity, skill.maturity]
      : [skill.category, kindLabels[skill.category]];
    const group = groups.get(key) ?? { key, name, href: area ? `/skills/${area.slug}` : undefined, level: area?.maturity, skills: [] };
    group.skills.push(skill);
    groups.set(key, group);
  }

  const rank = (g: { name: string; key: string; skills: SkillItemDto[] }) =>
    f.group === "maturity" ? -levels.indexOf(g.key as Maturity) : -g.skills.length;
  return [...groups.values()]
    .sort((a, b) => Number(a.name === OTHER) - Number(b.name === OTHER) || rank(a) - rank(b) || a.name.localeCompare(b.name))
    .map(({ level, ...g }) => {
      const count = g.skills.length === 1 ? "1 skill" : `${g.skills.length} skills`;
      return { ...g, meta: level ? `${count} · ${level}` : count };
    });
}
