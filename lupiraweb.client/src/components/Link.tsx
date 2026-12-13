import NextLink from "next/link";

const tones = {
  accent: "text-link underline decoration-link/40 underline-offset-4 hover:decoration-link",
  plain: "text-fg-muted hover:text-link",
  quiet: "text-fg-subtle hover:text-fg",
};

interface LinkProps {
  href: string;
  children: React.ReactNode;
  tone?: keyof typeof tones;
  className?: string;
}

export default function Link({
  href,
  children,
  tone = "accent",
  className = "",
  ...props
}: LinkProps): React.ReactElement {
  const isInternal = href.startsWith("/");
  const classes = `${tones[tone]} ${className}`;

  if (isInternal) {
    return (
      <NextLink href={href} className={classes} {...props}>
        {children}
      </NextLink>
    );
  }

  return (
    <a href={href} className={classes} {...props}>
      {children}
    </a>
  );
}
