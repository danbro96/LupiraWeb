import { useId } from "react";
import Eyebrow from "./Eyebrow";
import { card } from "./ui";

export type SectionCardProps = {
  title: string;
  children: React.ReactNode;
};

export default function SectionCard({
  title,
  children,
}: SectionCardProps): React.ReactElement {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className={`${card} p-6`}>
      <Eyebrow as="h2" id={headingId} className="mb-4">
        {title}
      </Eyebrow>
      {children}
    </section>
  );
}
