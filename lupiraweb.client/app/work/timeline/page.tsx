import type { Metadata } from "next";
import NextLink from "next/link";
import PageHeader from "@/src/components/PageHeader";
import Sheet from "@/src/components/Sheet";
import TimelineCard from "@/src/components/TimelineCard";
import WorkViewSwitch from "@/src/components/WorkViewSwitch";
import { getEngagements, listWork } from "@/src/api/lupiraWebServerApi";
import { loadOr } from "@/src/load";
import type { SearchParams } from "@/src/url";
import { matchesWork, parseWorkFilters, serializeWorkFilters } from "@/src/workFilters";
import { workTimeline } from "@/src/workTimeline";

export const metadata: Metadata = {
  title: "Work timeline",
};

type Props = { searchParams: Promise<SearchParams> };

const chip = "rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors";

export default async function WorkTimelinePage({ searchParams }: Props) {
  const [items, engagements, params] = await Promise.all([
    loadOr("Work timeline work", async () => (await listWork()).data, []),
    loadOr("Work timeline engagements", async () => (await getEngagements()).data, []),
    searchParams,
  ]);

  const filters = parseWorkFilters(params);
  const query = serializeWorkFilters(filters);
  const filtered = items.filter((item) => matchesWork(item, filters));
  const years = workTimeline(filtered, engagements, Temporal.Now.plainDateISO().toString()).filter(
    (y) => !query || y.items.length > 0
  );

  const kindQuery = (kinds: string) => `/work/timeline${kinds ? `?kind=${kinds}` : ""}`;
  const chips = [
    { label: `All ${items.length}`, href: kindQuery(""), on: filters.kinds.length === 0 },
    {
      label: `Work ${items.filter((i) => i.kind === "Professional").length}`,
      href: kindQuery("Professional"),
      on: filters.kinds.join() === "Professional",
    },
    {
      label: `Personal and open source ${items.filter((i) => i.kind === "Personal" || i.kind === "OpenSource").length}`,
      href: kindQuery("Personal,OpenSource"),
      on: filters.kinds.join() === "Personal,OpenSource",
    },
  ];

  return (
    <>
      <PageHeader title="Work" meta={items.length > 0 && <span className="tabular-nums">{items.length} projects</span>}>
        <WorkViewSwitch view="timeline" gridHref={`/work${query ? `?${query}` : ""}`} timelineHref="/work/timeline" />
      </PageHeader>

      <Sheet>
        {years.length === 0 ? (
          <p className="text-fg-subtle">Nothing published yet.</p>
        ) : (
          <>
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {chips.map(({ label, href, on }) => (
                  <NextLink
                    key={label}
                    href={href}
                    aria-current={on ? "true" : undefined}
                    className={`${chip} ${on ? "border-fg bg-fg text-surface" : "border-line bg-surface text-fg hover:border-fg"}`}
                  >
                    {label}
                  </NextLink>
                ))}
              </div>
              <nav aria-label="Jump to year" className="flex flex-wrap items-center gap-1.5 text-sm">
                <span className="mr-1 font-semibold text-fg-subtle">Jump to</span>
                {years.map((y) => (
                  <NextLink
                    key={y.year}
                    href={`#year-${y.year}`}
                    className="rounded-full border border-line bg-surface px-2.5 py-0.5 font-semibold text-fg tabular-nums hover:border-fg"
                  >
                    {y.year}
                  </NextLink>
                ))}
              </nav>
            </div>

            <div className="space-y-10 sm:border-l-2 sm:border-line-strong/50 sm:pl-8">
              {years.map(({ year, context, items: projects }) => (
                <section
                  key={year}
                  id={`year-${year}`}
                  aria-labelledby={`year-${year}-heading`}
                  className="relative scroll-mt-6 gap-6 md:grid md:grid-cols-[13rem_1fr]"
                >
                  <span
                    aria-hidden="true"
                    className="absolute top-3 -left-[2.6rem] hidden size-3.5 rounded-full border-[3px] border-fg bg-surface-raised sm:block"
                  />
                  <div className="mb-4 md:sticky md:top-6 md:mb-0 md:self-start">
                    <h2
                      id={`year-${year}-heading`}
                      className="text-3xl font-bold tracking-[-0.02em] text-fg tabular-nums"
                    >
                      {year}
                    </h2>
                    {context.length > 0 && (
                      <ul aria-label={`Held in ${year}`} className="mt-2 space-y-1.5 text-sm">
                        {context.map((c) => (
                          <li key={c.institution}>
                            <span className="block font-semibold text-fg">{c.institution}</span>
                            {c.title && <span className="block text-fg-subtle">{c.title}</span>}
                            {c.note && <span className="block text-fg-subtle">{c.note}</span>}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  {projects.length > 0 ? (
                    <div className="grid items-stretch gap-4 lg:grid-cols-2">
                      {projects.map((w) => (
                        <TimelineCard key={w.slug} work={w} />
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-fg-subtle">No listed projects started this year.</p>
                  )}
                </section>
              ))}
            </div>
          </>
        )}
      </Sheet>
    </>
  );
}
