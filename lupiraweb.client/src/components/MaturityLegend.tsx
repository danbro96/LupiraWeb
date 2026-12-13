import { useId } from "react";
import { Maturity } from "@/src/api/models";
import SkillTile from "./SkillTile";

export default function MaturityLegend(): React.ReactElement {
  const labelId = useId();
  return (
    <div role="group" aria-labelledby={labelId} className="flex flex-wrap items-center gap-2">
      <span id={labelId} className="mr-2 font-mono text-xs text-fg-subtle">
        Maturity
      </span>
      <ul className="flex flex-wrap gap-1.5">
        {Object.values(Maturity).map((m) => (
          <li key={m}>
            <SkillTile name={m} maturity={m} />
          </li>
        ))}
      </ul>
    </div>
  );
}
