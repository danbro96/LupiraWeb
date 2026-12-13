import NextLink from "next/link";
import type { Maturity } from "@/src/api/models";

const tones: Record<Maturity, string> = {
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
};

export default function SkillTile({ name, maturity, href }: SkillTileProps): React.ReactElement {
  const className = `inline-block rounded-lg px-3 py-1.5 text-sm ${tones[maturity]}`;
  return href ? (
    <NextLink href={href} title={maturity} className={`${className} transition-shadow hover:ring-2 hover:ring-fg`}>
      {name}
    </NextLink>
  ) : (
    <span title={maturity} className={className}>
      {name}
    </span>
  );
}
