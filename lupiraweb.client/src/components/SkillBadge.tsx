import NextLink from "next/link";

export type SkillBadgeProps = {
  label: string;
  href?: string;
};

const classes = "rounded-md border border-slate-600 px-2 py-1 text-sm text-slate-300";

export default function SkillBadge({
  label,
  href,
}: SkillBadgeProps): React.ReactElement {
  if (href) {
    return (
      <NextLink href={href} className={`${classes} hover:border-teal-400 hover:text-teal-300`}>
        {label}
      </NextLink>
    );
  }
  return <span className={classes}>{label}</span>;
}
