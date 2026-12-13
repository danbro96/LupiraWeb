import Link from "./Link";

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
    <header className="space-y-3">
      {back && (
        <Link href={back.href} tone="quiet" className="text-sm">
          {back.label}
        </Link>
      )}
      <h1 className="text-3xl font-semibold tracking-tight text-fg">{title}</h1>
      {meta && <div className="flex flex-wrap items-center gap-3 text-fg-subtle">{meta}</div>}
      {intro && <p className="max-w-3xl text-lg text-fg-muted">{intro}</p>}
      {children}
    </header>
  );
}
