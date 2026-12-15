import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import PageHeader from "@/src/components/PageHeader";
import Sheet from "@/src/components/Sheet";
import WorkViewSwitch from "@/src/components/WorkViewSwitch";
import WorkExplorer from "@/src/components/WorkExplorer";
import { listWork } from "@/src/api/lupiraWebServerApi";
import type { WorkItemDto } from "@/src/api/models";
import type { SearchParams } from "@/src/url";
import { parseWorkFilters } from "@/src/workFilters";

export const metadata: Metadata = {
  title: "Work",
};

type Props = { searchParams: Promise<SearchParams> };

export default async function WorkPage({ searchParams }: Props) {
  let items: WorkItemDto[] = [];

  try {
    items = (await listWork()).data;
  } catch (err) {
    unstable_rethrow(err);
    console.error("Work list fetch failed", err);
  }

  return (
    <>
      <PageHeader title="Work" meta={items.length > 0 && <span className="tabular-nums">{items.length} projects</span>}>
        <WorkViewSwitch view="grid" gridHref="/work" timelineHref="/work/timeline" />
      </PageHeader>

      <Sheet>
        {items.length === 0 ? (
          <p className="text-fg-subtle">Nothing published yet.</p>
        ) : (
          <WorkExplorer
            items={items}
            initial={parseWorkFilters(await searchParams)}
            today={Temporal.Now.plainDateISO().toString()}
          />
        )}
      </Sheet>
    </>
  );
}
