import NextLink from "next/link";

export type PageHeaderProps = {
  title: string;
  back?: { href: string; label: string };
  meta?: React.ReactNode;
  intro?: React.ReactNode;
  children?: React.ReactNode;
};

export default function PageHeader({
  title,
  back,
  meta,
  intro,
  children,
}: PageHeaderProps): React.ReactElement {
  return (
    <header className="space-y-4">
      {back && (
        <NextLink
          href={back.href}
          className="inline-block rounded-full bg-surface/70 px-3 py-1 text-sm font-medium text-fg-muted transition-colors hover:bg-surface hover:text-fg"
        >
          {back.label}
        </NextLink>
      )}
      <h1 className="text-4xl font-bold tracking-[-0.04em] text-fg sm:text-5xl">{title}</h1>
      {meta && <div className="flex flex-wrap items-center gap-2 text-sm text-fg-muted">{meta}</div>}
      {intro && <p className="max-w-3xl text-lg text-fg-muted">{intro}</p>}
      {children}
    </header>
  );
}
