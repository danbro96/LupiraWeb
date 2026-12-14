import { ProjectKind, ProjectStatus, type WorkItemDto } from "@/src/api/models";

export const FREE_TIME = "Free time";

export const workSorts = {
  newest: "Newest",
  active: "Recently active",
  longest: "Longest",
  az: "A–Z",
} as const;

export type WorkSort = keyof typeof workSorts;

export type WorkFilters = {
  q: string;
  kinds: ProjectKind[];
  statuses: ProjectStatus[];
  orgs: string[];
  skill: string;
  sort: WorkSort;
};

export type FacetGroupKey = "kinds" | "statuses" | "orgs";

export type FacetOption = { value: string; label: string; count: number; checked: boolean };

export type SkillOption = { slug: string; name: string; count: number };

export type ActiveFilter = { key: string; label: string; next: WorkFilters };

export const emptyFilters: WorkFilters = { q: "", kinds: [], statuses: [], orgs: [], skill: "", sort: "newest" };

const kindLabels: Record<ProjectKind, string> = {
  Professional: "Professional",
  Personal: "Personal",
  OpenSource: "Open source",
  Academic: "Academic",
};

type SearchParams = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined): string => (Array.isArray(value) ? value[0] : value) ?? "";

const listOf = (value: string | string[] | undefined): string[] => first(value).split(",").filter(Boolean);

const oneOf = <T extends string>(allowed: readonly T[], values: string[]): T[] =>
  values.filter((v): v is T => (allowed as readonly string[]).includes(v));

export function parseWorkFilters(params: SearchParams): WorkFilters {
  const sort = first(params.sort);
  return {
    q: first(params.q),
    kinds: oneOf(Object.values(ProjectKind), listOf(params.kind)),
    statuses: oneOf(Object.values(ProjectStatus), listOf(params.status)),
    orgs: listOf(params.org),
    skill: first(params.skill),
    sort: sort in workSorts ? (sort as WorkSort) : emptyFilters.sort,
  };
}

export function serializeWorkFilters(f: WorkFilters): string {
  const pairs: [string, string[]][] = [
    ["q", f.q.trim() ? [f.q.trim()] : []],
    ["kind", f.kinds],
    ["status", f.statuses],
    ["org", f.orgs],
    ["skill", f.skill ? [f.skill] : []],
    ["sort", f.sort === emptyFilters.sort ? [] : [f.sort]],
  ];
  return pairs
    .filter(([, values]) => values.length > 0)
    .map(([key, values]) => `${key}=${values.map(encodeURIComponent).join(",")}`)
    .join("&");
}

export const organizationOf = (item: WorkItemDto): string => item.organizationName ?? FREE_TIME;

export function matchesWork(item: WorkItemDto, f: WorkFilters, skip?: FacetGroupKey): boolean {
  if (skip !== "kinds" && f.kinds.length > 0 && !f.kinds.includes(item.kind)) return false;
  if (skip !== "statuses" && f.statuses.length > 0 && !f.statuses.includes(item.status)) return false;
  if (skip !== "orgs" && f.orgs.length > 0 && !f.orgs.includes(organizationOf(item))) return false;
  if (f.skill && !item.skills.some((s) => s.slug === f.skill)) return false;
  const q = f.q.trim().toLowerCase();
  if (!q) return true;
  return [item.title, item.description ?? "", ...item.skills.map((s) => s.name)].some((text) =>
    text.toLowerCase().includes(q)
  );
}

const valueOf: Record<FacetGroupKey, (item: WorkItemDto) => string> = {
  kinds: (item) => item.kind,
  statuses: (item) => item.status,
  orgs: organizationOf,
};

function groupValues(items: WorkItemDto[], group: FacetGroupKey): string[] {
  const present = new Set(items.map(valueOf[group]));
  if (group === "kinds") return Object.values(ProjectKind).filter((v) => present.has(v));
  if (group === "statuses") return Object.values(ProjectStatus).filter((v) => present.has(v));
  const latest = new Map<string, string>();
  for (const item of items) {
    const org = organizationOf(item);
    const start = item.start ?? "";
    if (start >= (latest.get(org) ?? "")) latest.set(org, start);
  }
  return [...present]
    .filter((org) => org !== FREE_TIME)
    .sort((a, b) => latest.get(b)!.localeCompare(latest.get(a)!))
    .concat(present.has(FREE_TIME) ? [FREE_TIME] : []);
}

const labelOf = (group: FacetGroupKey, value: string): string =>
  group === "kinds" ? kindLabels[value as ProjectKind] : value;

export function facetOptions(items: WorkItemDto[], f: WorkFilters, group: FacetGroupKey): FacetOption[] {
  const matching = items.filter((item) => matchesWork(item, f, group));
  const selected: string[] = f[group];
  return groupValues(items, group).map((value) => ({
    value,
    label: labelOf(group, value),
    count: matching.filter((item) => valueOf[group](item) === value).length,
    checked: selected.includes(value),
  }));
}

export function skillOptions(items: WorkItemDto[]): SkillOption[] {
  const bySlug = new Map<string, SkillOption>();
  for (const skill of items.flatMap((item) => item.skills)) {
    const option = bySlug.get(skill.slug) ?? { slug: skill.slug, name: skill.name, count: 0 };
    option.count += 1;
    bySlug.set(skill.slug, option);
  }
  return [...bySlug.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export function sortWork(items: WorkItemDto[], sort: WorkSort, today: string): WorkItemDto[] {
  const lastActive = (item: WorkItemDto) => item.end ?? (item.start ? today : "");
  const days = (item: WorkItemDto) =>
    item.start ? Temporal.PlainDate.from(item.start).until(Temporal.PlainDate.from(item.end ?? today)).days : -1;
  const byStart = (a: WorkItemDto, b: WorkItemDto) => (b.start ?? "").localeCompare(a.start ?? "");
  const compare: Record<WorkSort, (a: WorkItemDto, b: WorkItemDto) => number> = {
    newest: byStart,
    active: (a, b) => lastActive(b).localeCompare(lastActive(a)) || byStart(a, b),
    longest: (a, b) => days(b) - days(a),
    az: (a, b) => a.title.localeCompare(b.title),
  };
  return [...items].sort((a, b) => compare[sort](a, b) || a.title.localeCompare(b.title));
}

export function activeFilters(f: WorkFilters, items: WorkItemDto[]): ActiveFilter[] {
  const without = <K extends FacetGroupKey>(group: K, value: string): WorkFilters => ({
    ...f,
    [group]: (f[group] as string[]).filter((v) => v !== value),
  });
  const skillName = items.flatMap((item) => item.skills).find((s) => s.slug === f.skill)?.name ?? f.skill;
  return [
    ...f.kinds.map((v) => ({ key: `kind-${v}`, label: kindLabels[v], next: without("kinds", v) })),
    ...f.statuses.map((v) => ({ key: `status-${v}`, label: v, next: without("statuses", v) })),
    ...f.orgs.map((v) => ({ key: `org-${v}`, label: v, next: without("orgs", v) })),
    ...(f.skill ? [{ key: "skill", label: skillName, next: { ...f, skill: "" } }] : []),
    ...(f.q.trim() ? [{ key: "q", label: `“${f.q.trim()}”`, next: { ...f, q: "" } }] : []),
  ];
}
