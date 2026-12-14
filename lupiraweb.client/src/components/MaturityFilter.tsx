import { useId } from "react";
import { Maturity } from "@/src/api/models";
import { maturityTones } from "./SkillTile";

export type MaturityFilterProps = {
  selected: Maturity[];
  onChange: (levels: Maturity[]) => void;
};

export default function MaturityFilter({ selected, onChange }: MaturityFilterProps): React.ReactElement {
  const labelId = useId();
  return (
    <div role="group" aria-labelledby={labelId} className="flex flex-wrap items-center gap-2">
      <span id={labelId} className="mr-1 tabular-nums text-xs text-fg-subtle">
        Maturity
      </span>
      {Object.values(Maturity).map((m) => {
        const pressed = selected.includes(m);
        return (
          <button
            key={m}
            type="button"
            aria-pressed={pressed}
            onClick={() => onChange(pressed ? selected.filter((l) => l !== m) : [...selected, m])}
            className={`rounded-lg px-3 py-1.5 text-sm ${maturityTones[m]} ${pressed ? "shadow-[0_0_0_2px_var(--color-surface),0_0_0_4px_var(--color-fg)]" : ""}`}
          >
            {m}
          </button>
        );
      })}
      {selected.length > 0 && (
        <button
          type="button"
          onClick={() => onChange([])}
          className="px-1.5 text-xs text-fg-subtle underline transition-colors hover:text-fg"
        >
          Show all levels
        </button>
      )}
    </div>
  );
}
