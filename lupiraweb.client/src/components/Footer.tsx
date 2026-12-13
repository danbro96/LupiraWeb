import { loadProfile, telHref } from "@/src/profile";
import Link from "./Link";

export default async function Footer(): Promise<React.ReactElement> {
  const me = await loadProfile();
  return (
    <footer className="border-t border-slate-700 text-sm text-slate-400">
      <div className="max-w-5xl mx-auto px-6 py-4 space-y-2">
        <div className="flex  space-x-4 text-xs">
          {me?.email && <Link href={`mailto:${me.email}`}>{me.email}</Link>}
          {me?.email && me.phone && <span>·</span>}
          {me?.phone && <Link href={telHref(me.phone)}>{me.phone}</Link>}
        </div>
        <div className="flex justify-between">
          <span>© Lupira.com</span>
          <Link href="/cookies">No cookies. No tracking.</Link>
        </div>
      </div>
    </footer>
  );
}
