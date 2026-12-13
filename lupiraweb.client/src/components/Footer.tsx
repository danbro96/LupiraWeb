import { loadProfile, telHref } from "@/src/profile";
import Link from "./Link";

export default async function Footer(): Promise<React.ReactElement> {
  const me = await loadProfile();
  return (
    <footer className="border-t border-line text-sm text-fg-subtle">
      <div className="max-w-5xl mx-auto px-6 py-4 space-y-2">
        <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs">
          {me?.email && <Link href={`mailto:${me.email}`} tone="quiet">{me.email}</Link>}
          {me?.email && me.phone && <span aria-hidden="true">·</span>}
          {me?.phone && <Link href={telHref(me.phone)} tone="quiet">{me.phone}</Link>}
        </div>
        <div className="flex justify-between">
          <span>© Lupira.com</span>
          <Link href="/cookies" tone="quiet">No cookies. No tracking.</Link>
        </div>
      </div>
    </footer>
  );
}
