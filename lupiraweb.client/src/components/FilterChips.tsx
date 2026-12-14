import type { ActiveFilter, WorkFilters } from "@/src/workFilters";

export type FilterChipsProps = {
  filters: ActiveFilter[];
  onChange: (next: WorkFilters) => void;
  onClear: () => void;
};

export default function FilterChips({ filters, onChange, onClear }: FilterChipsProps): React.ReactElement | null {
  if (filters.length === 0) return null;
  return (
    <div className="flex flex-wrap items-center gap-2">
      {filters.map((f) => (
        <button
          key={f.key}
          type="button"
          onClick={() => onChange(f.next)}
          aria-label={`Remove filter ${f.label}`}
          className="inline-flex h-7 items-center gap-1.5 rounded-full border border-accent px-2.5 text-xs text-link transition-colors hover:bg-accent/10"
        >
          {f.label}
          <span aria-hidden="true">×</span>
        </button>
      ))}
      <button
        type="button"
        onClick={onClear}
        className="h-7 px-1.5 text-xs text-fg-subtle underline transition-colors hover:text-fg"
      >
        Clear all
      </button>
    </div>
  );
}
