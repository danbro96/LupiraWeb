import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import PageHeader from "@/src/components/PageHeader";
import WorkCard from "@/src/components/WorkCard";
import { listWork } from "@/src/api/lupiraWebServerApi";
import type { WorkItemDto } from "@/src/api/models";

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
      <PageHeader title="Work" />

      {items.length === 0 && (
        <p className="text-fg-subtle">Nothing published yet.</p>
      )}

      {groupByOrganization(items).map(([organization, group], i) => (
        <section
          key={organization}
          aria-labelledby={`work-group-${i}`}
          className="space-y-3"
        >
          <h2 id={`work-group-${i}`} className="text-lg font-medium text-fg">
            {organization}
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2">
            {group.map((work) => (
              <li key={work.slug}>
                <WorkCard work={work} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </section>
  );
}
