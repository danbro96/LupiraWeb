import Chip from "./Chip";
import PageHeader from "./PageHeader";

export default function DemoUnavailable({ title }: { title: string }) {
  return (
    <article className="max-w-3xl space-y-4">
      <PageHeader
        title={title}
        back={{ href: "/demos", label: "← Demos" }}
        meta={<Chip>Offline</Chip>}
      />
      <p className="text-fg-muted">This demo is offline right now.</p>
    </article>
  );
}
