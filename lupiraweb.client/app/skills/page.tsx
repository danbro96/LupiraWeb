import type { Metadata } from "next";
import PageHeader from "@/src/components/PageHeader";
import Sheet from "@/src/components/Sheet";
import SkillExplorer from "@/src/components/SkillExplorer";
import { listSkills } from "@/src/api/lupiraWebServerApi";
import { loadOr } from "@/src/load";
import { isSkillTile, parseSkillFilters } from "@/src/skillFilters";
import type { SearchParams } from "@/src/url";

export const metadata: Metadata = {
  title: "Skills",
};

type Props = { searchParams: Promise<SearchParams> };

export default async function SkillsPage({ searchParams }: Props) {
  const skills = await loadOr("Skills", async () => (await listSkills()).data, []);

  const tiles = skills.filter((s) => isSkillTile(s, skills)).length;

  return (
    <>
      <PageHeader title="Skills" meta={tiles > 0 && <span className="tabular-nums">{tiles} skills</span>} />

      <Sheet>
        {skills.length === 0 ? (
          <p className="text-fg-subtle">Nothing published yet.</p>
        ) : (
          <SkillExplorer items={skills} initial={parseSkillFilters(await searchParams)} />
        )}
      </Sheet>
    </>
  );
}
