import type { Metadata } from "next";
import PageHeader from "@/src/components/PageHeader";
import SkillExplorer from "@/src/components/SkillExplorer";
import { listSkills } from "@/src/api/lupiraWebServerApi";
import { loadOr } from "@/src/load";
import { parseSkillFilters } from "@/src/skillFilters";
import type { SearchParams } from "@/src/url";

export const metadata: Metadata = {
  title: "Skills",
};

type Props = { searchParams: Promise<SearchParams> };

export default async function SkillsPage({ searchParams }: Props) {
  const skills = await loadOr("Skills", async () => (await listSkills()).data, []);

  return (
    <section className="space-y-8">
      <PageHeader title="Skills" />

      {skills.length === 0 ? (
        <p className="text-fg-subtle">Nothing published yet.</p>
      ) : (
        <SkillExplorer items={skills} initial={parseSkillFilters(await searchParams)} />
      )}
    </section>
  );
}
