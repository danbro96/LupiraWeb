"use client";

import { useId, useState } from "react";
import type { SkillItemDto } from "@/src/api/models";
import {
  defaultSkillFilters,
  isSkillTile,
  serializeSkillFilters,
  skillGroupings,
  skillGroups,
  skillSorts,
  type SkillFilters,
  type SkillGrouping,
  type SkillSort,
} from "@/src/skillFilters";
import { replaceQuery } from "@/src/url";
import Link from "./Link";
import MaturityFilter from "./MaturityFilter";
import { formatHours } from "@/src/hours";
import SkillTile from "./SkillTile";
import { buttonClass, card } from "./ui";

const control = "h-10 rounded-xl border border-line bg-surface px-3 text-sm text-fg focus:border-accent focus:outline-none";

export type SkillExplorerProps = {
  items: SkillItemDto[];
  initial: SkillFilters;
};

export default function SkillExplorer({ items, initial }: SkillExplorerProps): React.ReactElement {
  const [filters, setFilters] = useState(initial);
  const id = useId();

  const update = (next: SkillFilters) => {
    setFilters(next);
    replaceQuery(serializeSkillFilters(next));
  };
  const clear = () => update({ ...defaultSkillFilters, group: filters.group, sort: filters.sort });

  const groups = skillGroups(items, filters);
  const total = items.filter((s) => isSkillTile(s, items)).length;
  const shown = groups.reduce((n, g) => n + g.skills.length, 0);

  return (
    <div className="space-y-6">
      <div className={`${card} space-y-4 p-5`}>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <label htmlFor={`${id}-q`} className="sr-only">
            Search skills
          </label>
          <input
            id={`${id}-q`}
            type="search"
            value={filters.q}
            onChange={(e) => update({ ...filters, q: e.target.value })}
            placeholder="Search skills"
            className={`${control} w-full sm:w-72`}
          />
          <div role="group" aria-labelledby={`${id}-group`} className="flex items-center gap-2.5">
            <span id={`${id}-group`} className="text-sm text-fg-subtle">
              Group by
            </span>
            <div className="flex overflow-hidden rounded-xl border border-line bg-surface">
              {Object.entries(skillGroupings).map(([value, label]) => {
                const pressed = filters.group === value;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={pressed}
                    onClick={() => update({ ...filters, group: value as SkillGrouping })}
                    className={`h-10 border-l border-line px-3.5 text-sm transition-colors first:border-l-0 ${pressed ? "bg-surface-raised text-fg" : "text-fg-subtle hover:text-fg"}`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex items-center gap-2.5 sm:ml-auto">
            <label htmlFor={`${id}-sort`} className="text-sm text-fg-subtle">
              Sort
            </label>
            <select
              id={`${id}-sort`}
              value={filters.sort}
              onChange={(e) => update({ ...filters, sort: e.target.value as SkillSort })}
              className={control}
            >
              {Object.entries(skillSorts).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <MaturityFilter selected={filters.levels} onChange={(levels) => update({ ...filters, levels })} />
          <p aria-live="polite" className="tabular-nums text-sm text-fg-subtle">
            {shown === total ? `${total} skills` : `${shown} of ${total} skills`}
          </p>
        </div>
      </div>

      {groups.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-line px-6 py-12 text-center text-fg-subtle">
          <p>Nothing matches.</p>
          <button type="button" onClick={clear} className={buttonClass("secondary")}>
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
          {groups.map((g) => (
            <section key={g.key} aria-labelledby={`${id}-${g.key}`} className={`${card} space-y-4 p-6`}>
              <div className="flex flex-wrap items-baseline gap-3">
                <h2 id={`${id}-${g.key}`} className="text-lg font-semibold text-fg">
                  {g.href ? (
                    <Link href={g.href} tone="plain">
                      {g.name}
                    </Link>
                  ) : (
                    g.name
                  )}
                </h2>
                <span className="tabular-nums text-xs text-fg-subtle">{g.meta}</span>
              </div>
              <ul className="flex flex-wrap gap-2">
                {g.skills.map((s) => (
                  <li key={s.slug}>
                    <SkillTile
                      name={s.name}
                      maturity={s.maturity}
                      href={`/skills/${s.slug}`}
                      count={filters.sort === "used" && s.projectCount > 0 ? s.projectCount : undefined}
                      hours={filters.sort === "hours" && s.usage.hours ? formatHours(s.usage.hours) : undefined}
                    />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
