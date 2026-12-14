import Chip from "./Chip";
import PageHeader from "./PageHeader";
import Sheet from "./Sheet";
import { card } from "./ui";

export default function DemoUnavailable({ title }: { title: string }) {
  return (
    <>
      <PageHeader
        title={title}
        back={{ href: "/demos", label: "← Demos" }}
        meta={<Chip>Offline</Chip>}
      />
      <Sheet>
        <div className={`${card} max-w-3xl p-6`}>
          <p className="text-fg-muted">This demo is offline right now.</p>
        </div>
      </Sheet>
    </>
  );
}
