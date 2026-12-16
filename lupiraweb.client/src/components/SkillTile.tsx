import NextLink from "next/link";
import type { Maturity } from "@/src/api/models";

export const maturityTones: Record<Maturity, string> = {
  Aware: "bg-data-1 text-fg-muted ring-1 ring-inset ring-data-2",
  Working: "bg-data-2 text-fg",
  Fluent: "bg-data-3 text-fg",
  Expert: "bg-data-4 font-medium text-on-accent",
  Teaching: "bg-data-5 font-medium text-on-accent",
};

export type SkillTileProps = {
  name: string;
  maturity: Maturity;
  href?: string;
  count?: number;
  hours?: string;
};

export default function SkillTile({ name, maturity, href, count, hours }: SkillTileProps): React.ReactElement {
  const className = `inline-block rounded-lg px-3 py-1.5 text-sm ${maturityTones[maturity]}`;
  const label = (
    <>
      {name}
      {count !== undefined && (
        <>
          {" "}
          <span className="ml-1 tabular-nums text-[11px]">
            {count} <span className="sr-only">{count === 1 ? "project" : "projects"}</span>
          </span>
        </>
      )}
      {hours !== undefined && (
        <>
          {" "}
          <span className="ml-1 tabular-nums text-[11px]">{hours}</span>
        </>
      )}
    </>
  );
  return href ? (
    <NextLink href={href} title={maturity} className={`${className} transition-shadow hover:ring-2 hover:ring-fg`}>
      {label}
    </NextLink>
  ) : (
    <span title={maturity} className={className}>
      {label}
    </span>
  );
}
