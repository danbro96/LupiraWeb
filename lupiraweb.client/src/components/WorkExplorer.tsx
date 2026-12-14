"use client";

import { useId, useState } from "react";
import type { WorkItemDto } from "@/src/api/models";
import {
  activeFilters,
  emptyFilters,
  facetOptions,
  matchesWork,
  serializeWorkFilters,
  skillOptions,
  sortWork,
  workSorts,
  type FacetGroupKey,
  type WorkFilters,
  type WorkSort,
} from "@/src/workFilters";
import FacetGroup from "./FacetGroup";
import FilterChips from "./FilterChips";
import WorkCard from "./WorkCard";
import { buttonClass, fieldLabel } from "./ui";

const control =
  "h-10 w-full rounded-md border border-line bg-surface px-3 text-sm text-fg focus:border-accent focus:outline-none";

const facets: [FacetGroupKey, string][] = [
  ["kinds", "Kind"],
  ["statuses", "Status"],
  ["orgs", "Organization"],
];

export type WorkExplorerProps = {
  items: WorkItemDto[];
  initial: WorkFilters;
  today: string;
};

export default function WorkExplorer({ items, initial, today }: WorkExplorerProps): React.ReactElement {
  const [filters, setFilters] = useState(initial);
  const [open, setOpen] = useState(false);
  const id = useId();
  const sidebarId = `${id}-filters`;

  // replaceState, not router.replace: filtering is in-memory, so no server round trip or history entry.
  const update = (next: WorkFilters) => {
    setFilters(next);
    const query = serializeWorkFilters(next);
    window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
  };
  const clear = () => update({ ...emptyFilters, sort: filters.sort });
  const toggle = (group: FacetGroupKey, value: string) => {
    const selected: string[] = filters[group];
    update({
      ...filters,
      [group]: selected.includes(value) ? selected.filter((v) => v !== value) : [...selected, value],
    });
  };

  const visible = sortWork(
    items.filter((item) => matchesWork(item, filters)),
    filters.sort,
    today
  );
  const chips = activeFilters(filters, items);

  return (
    <div className="space-y-6 md:grid md:grid-cols-[13rem_minmax(0,1fr)] md:items-start md:gap-10 md:space-y-0">
      <div>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls={sidebarId}
          className={`${buttonClass("secondary")} md:hidden`}
        >
          {chips.length > 0 ? `Filters (${chips.length})` : "Filters"}
        </button>
        <aside
          id={sidebarId}
          aria-label="Filters"
          className={`${open ? "flex" : "hidden"} mt-4 flex-col gap-6 md:mt-0 md:flex`}
        >
          <div className="space-y-1.5">
            <label htmlFor={`${id}-q`} className={`${fieldLabel} block`}>
              Search
            </label>
            <input
              id={`${id}-q`}
              type="search"
              value={filters.q}
              onChange={(e) => update({ ...filters, q: e.target.value })}
              placeholder="Title or skill"
              className={control}
            />
          </div>
          {facets.map(([group, legend]) => (
            <FacetGroup
              key={group}
              legend={legend}
              options={facetOptions(items, filters, group)}
              onToggle={(value) => toggle(group, value)}
            />
          ))}
          <div className="space-y-1.5">
            <label htmlFor={`${id}-skill`} className={`${fieldLabel} block`}>
              Skill
            </label>
            <select
              id={`${id}-skill`}
              value={filters.skill}
              onChange={(e) => update({ ...filters, skill: e.target.value })}
              className={control}
            >
              <option value="">Any skill</option>
              {skillOptions(items).map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.name} ({s.count})
                </option>
              ))}
            </select>
          </div>
        </aside>
      </div>

      <section aria-label="Results" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p aria-live="polite" className="font-mono text-sm text-fg-subtle">
            {visible.length} of {items.length} projects
          </p>
          <div className="flex items-center gap-3 text-sm text-fg-subtle">
            <label htmlFor={`${id}-sort`}>Sort</label>
            <select
              id={`${id}-sort`}
              value={filters.sort}
              onChange={(e) => update({ ...filters, sort: e.target.value as WorkSort })}
              className={`${control} h-9 w-auto`}
            >
              {Object.entries(workSorts).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <FilterChips filters={chips} onChange={update} onClear={clear} />

        {visible.length > 0 ? (
          <ul aria-label="Projects" className="grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-4">
            {visible.map((work) => (
              <li key={work.slug}>
                <WorkCard work={work} highlightSkill={filters.skill || undefined} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-line px-6 py-12 text-center text-fg-subtle">
            <p>Nothing matches.</p>
            <button type="button" onClick={clear} className={buttonClass("secondary")}>
              Clear filters
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
