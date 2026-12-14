import type { FacetOption } from "@/src/workFilters";
import { fieldLabel } from "./ui";

export type FacetGroupProps = {
  legend: string;
  options: FacetOption[];
  onToggle: (value: string) => void;
};

export default function FacetGroup({ legend, options, onToggle }: FacetGroupProps): React.ReactElement {
  return (
    <fieldset className="space-y-1">
      <legend className={`${fieldLabel} mb-2`}>{legend}</legend>
      {options.map((o) => {
        const disabled = o.count === 0 && !o.checked;
        return (
          <label
            key={o.value}
            className={`flex min-h-7 items-center gap-2.5 text-sm ${disabled ? "text-fg-subtle/60" : "cursor-pointer text-fg-muted hover:text-fg"}`}
          >
            <input
              type="checkbox"
              checked={o.checked}
              disabled={disabled}
              onChange={() => onToggle(o.value)}
              className="h-4 w-4 accent-accent"
            />
            <span className="flex-1">{o.label}</span>{" "}
            <span className="tabular-nums text-xs text-fg-subtle">{o.count}</span>
          </label>
        );
      })}
    </fieldset>
  );
}
