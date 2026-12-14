import type { Engagement, SkillItemDto, WorkItemDto } from "@/src/api/models";
import { formatPeriod, formatYear } from "@/src/dates";
import { defaultSkillFilters, serializeSkillFilters } from "@/src/skillFilters";
import { byStrength } from "@/src/skills";
import { emptyFilters, kindLabels, serializeWorkFilters } from "@/src/workFilters";

export type CommandGroup = "Work" | "Skills" | "Experience";

export type CommandEntry = {
  group: CommandGroup;
  key: string;
  title: string;
  meta: string;
  badge?: string;
  href: string;
  terms: string[];
  thumbnail?: string;
};

export type CommandResult = { group: CommandGroup; entries: CommandEntry[]; total: number; moreHref?: string };

const groups: CommandGroup[] = ["Work", "Skills", "Experience"];

const workDate = (w: WorkItemDto) => w.start ?? w.end ?? "";

const latestTitle = (e: Engagement) =>
  [...e.titles].sort((a, b) => b.from.localeCompare(a.from))[0]?.text ?? e.title ?? "";

function workEntry(w: WorkItemDto): CommandEntry {
  const date = workDate(w);
  return {
    group: "Work",
    key: `work-${w.slug}`,
    title: w.title,
    meta: [date && formatYear(date), kindLabels[w.kind]].filter(Boolean).join(" · "),
    badge: w.status,
    href: `/work/${w.slug}`,
    terms: [w.title, w.description ?? "", w.organizationName ?? "", ...w.skills.map((s) => s.name)],
    thumbnail: w.thumbnail?.mimeType.startsWith("image/") ? w.thumbnail.url : undefined,
  };
}

function skillEntry(s: SkillItemDto): CommandEntry {
  return {
    group: "Skills",
    key: `skill-${s.slug}`,
    title: s.name,
    meta: s.category,
    badge: s.maturity,
    href: `/skills/${s.slug}`,
    terms: [s.name, ...s.aliases],
  };
}

function engagementEntry(e: Engagement): CommandEntry {
  return {
    group: "Experience",
    key: `engagement-${e.id}`,
    title: e.institution,
    meta: [latestTitle(e), formatPeriod(e.start, e.end)].filter(Boolean).join(" · "),
    href: `/experience#engagement-${e.id}`,
    terms: [e.institution, e.title ?? "", ...e.titles.map((t) => t.text), e.summary ?? ""],
  };
}

export function commandIndex(work: WorkItemDto[], skills: SkillItemDto[], engagements: Engagement[]): CommandEntry[] {
  return [
    ...[...work].sort((a, b) => workDate(b).localeCompare(workDate(a))).map(workEntry),
    ...[...skills].sort(byStrength).map(skillEntry),
    ...[...engagements].sort((a, b) => b.start.localeCompare(a.start)).map(engagementEntry),
  ];
}

export const latestWork = (index: CommandEntry[], count = 3): CommandEntry[] =>
  index.filter((e) => e.group === "Work").slice(0, count);

function rank(entry: CommandEntry, q: string): number {
  const title = entry.title.toLowerCase();
  if (title.startsWith(q)) return 0;
  if (title.includes(q)) return 1;
  return entry.terms.some((t) => t.toLowerCase().includes(q)) ? 2 : -1;
}

function moreHref(group: CommandGroup, q: string): string | undefined {
  if (group === "Work") return `/work?${serializeWorkFilters({ ...emptyFilters, q })}`;
  if (group === "Skills") return `/skills?${serializeSkillFilters({ ...defaultSkillFilters, q })}`;
  return undefined;
}

export function searchCommands(index: CommandEntry[], query: string, perGroup = 5): CommandResult[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const ranked = index
    .map((entry, order) => ({ entry, order, rank: rank(entry, q) }))
    .filter((r) => r.rank >= 0)
    .sort((a, b) => a.rank - b.rank || a.order - b.order);
  return groups.flatMap((group) => {
    const hits = ranked.filter((r) => r.entry.group === group).map((r) => r.entry);
    if (hits.length === 0) return [];
    return [
      {
        group,
        entries: hits.slice(0, perGroup),
        total: hits.length,
        moreHref: hits.length > perGroup ? moreHref(group, query.trim()) : undefined,
      },
    ];
  });
}

export function splitMatch(text: string, query: string): [string, string, string] | null {
  const q = query.trim().toLowerCase();
  const at = q ? text.toLowerCase().indexOf(q) : -1;
  if (at < 0) return null;
  return [text.slice(0, at), text.slice(at, at + q.length), text.slice(at + q.length)];
}
