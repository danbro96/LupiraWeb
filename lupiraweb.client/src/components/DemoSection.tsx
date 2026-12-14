import { useId } from "react";

export type DemoSectionProps = {
  title: string;
  output?: boolean;
  children: React.ReactNode;
};

export default function DemoSection({ title, output = false, children }: DemoSectionProps): React.ReactElement {
  const headingId = useId();
  return (
    <section
      aria-labelledby={headingId}
      className={`space-y-3 border-t border-line p-6 first:border-t-0 ${output ? "bg-surface-raised" : ""}`}
    >
      <h2 id={headingId} className="text-sm font-semibold text-fg">
        {title}
      </h2>
      {children}
    </section>
  );
}
