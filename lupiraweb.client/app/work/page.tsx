import type { Metadata } from "next";
import NextLink from "next/link";
import { unstable_rethrow } from "next/navigation";
import WorkMedia from "@/src/components/WorkMedia";
import { listWork } from "@/src/api/lupiraWebServerApi";
import type { WorkItemDto } from "@/src/api/models";
import { formatPeriod } from "@/src/dates";

export const metadata: Metadata = {
  title: "Work",
};

function groupByOrganization(items: WorkItemDto[]): [string, WorkItemDto[]][] {
  const groups = new Map<string, WorkItemDto[]>();
  for (const item of items) {
    const key = item.organizationName ?? "Independent";
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  return [...groups];
}

export default async function WorkPage() {
  let items: WorkItemDto[] = [];

  try {
    items = (await listWork()).data;
  } catch (err) {
    unstable_rethrow(err);
    console.error("Work list fetch failed", err);
  }

  return (
    <section className="space-y-8">
      <h1 className="text-3xl font-semibold">Work</h1>

      {items.length === 0 && (
        <p className="text-slate-400">Nothing published yet.</p>
      )}

      {groupByOrganization(items).map(([organization, group], i) => (
        <section
          key={organization}
          aria-labelledby={`work-group-${i}`}
          className="space-y-3"
        >
          <h2 id={`work-group-${i}`} className="text-lg font-medium">
            {organization}
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2">
            {group.map((work) => (
              <li key={work.slug}>
                <NextLink
                  href={`/work/${work.slug}`}
                  className="block h-full overflow-hidden rounded-xl border border-slate-700 bg-slate-900/40 hover:border-teal-500/60"
                >
                  {work.thumbnail && (
                    <WorkMedia
                      media={work.thumbnail}
                      className="aspect-video rounded-none"
                    />
                  )}
                  <div className="space-y-1 p-4">
                    <h3 className="font-semibold text-gray-100">{work.title}</h3>
                    <p className="text-xs text-slate-500">
                      {formatPeriod(work.start, work.end)}
                    </p>
                    {work.description && (
                      <p className="text-sm text-slate-400">{work.description}</p>
                    )}
                  </div>
                </NextLink>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </section>
  );
}
