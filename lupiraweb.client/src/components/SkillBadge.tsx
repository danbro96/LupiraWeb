import NextLink from "next/link";

export type SkillBadgeProps = {
  label: string;
  href?: string;
};

const classes = "rounded-md border border-line px-2 py-0.5 tabular-nums text-xs text-fg-muted";

export default function SkillBadge({
  label,
  href,
}: SkillBadgeProps): React.ReactElement {
  if (href) {
    return (
      <NextLink href={href} className={`${classes} transition-colors hover:border-accent hover:text-link`}>
        {label}
      </NextLink>
    );
  }
  return <span className={classes}>{label}</span>;
}
