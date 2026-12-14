import { useId } from "react";
import { card } from "./ui";

export type SectionCardProps = {
  title: string;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
};

export default function SectionCard({
  title,
  action,
  className = "",
  children,
}: SectionCardProps): React.ReactElement {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className={`${card} p-6 ${className}`}>
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id={headingId} className="text-lg font-semibold text-fg">
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}
