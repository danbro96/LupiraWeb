import NextLink from "next/link";
import type { Intensity } from "@/src/api/models";

export type SkillBadgeProps = {
  label: string;
  href?: string;
  intensity?: Intensity;
};

const classes = "rounded-md border px-2 py-0.5 tabular-nums text-xs";

const tones = (intensity?: Intensity) =>
  intensity === "Core" ? "border-accent font-medium text-fg" : "border-line text-fg-muted";

export default function SkillBadge({
  label,
  href,
  intensity,
}: SkillBadgeProps): React.ReactElement {
  const className = `${classes} ${tones(intensity)}`;
  if (href) {
    return (
      <NextLink
        href={href}
        data-intensity={intensity}
        className={`${className} transition-colors hover:border-accent hover:text-link`}
      >
        {label}
      </NextLink>
    );
  }
  return (
    <span data-intensity={intensity} className={className}>
      {label}
    </span>
  );
}
