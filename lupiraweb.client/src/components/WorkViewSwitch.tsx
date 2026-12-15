import NextLink from "next/link";

export type WorkViewSwitchProps = {
  view: "grid" | "timeline";
  gridHref: string;
  timelineHref: string;
};

const base = "rounded-lg px-4 py-1.5 text-sm font-semibold transition-colors";

export default function WorkViewSwitch({ view, gridHref, timelineHref }: WorkViewSwitchProps): React.ReactElement {
  const item = (current: boolean) =>
    `${base} ${current ? "bg-fg text-surface" : "text-fg-muted hover:text-fg"}`;
  return (
    <nav aria-label="Work view" className="inline-flex gap-1 rounded-xl border border-line bg-surface p-1">
      <NextLink href={gridHref} aria-current={view === "grid" ? "page" : undefined} className={item(view === "grid")}>
        Grid
      </NextLink>
      <NextLink href={timelineHref} aria-current={view === "timeline" ? "page" : undefined} className={item(view === "timeline")}>
        Timeline
      </NextLink>
    </nav>
  );
}
