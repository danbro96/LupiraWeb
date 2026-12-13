import { unstable_rethrow } from "next/navigation";
import ContactCard from "@/src/components/ContactCard";
import Link from "@/src/components/Link";
import { listWork } from "@/src/api/lupiraWebServerApi";
import type { WorkItemDto } from "@/src/api/models";
import { loadProfile } from "@/src/profile";

async function recentWork(): Promise<WorkItemDto[]> {
  try {
    return (await listWork()).data.slice(0, 3);
  } catch (err) {
    unstable_rethrow(err);
    console.error("Landing work fetch failed", err);
    return [];
  }
}

export default async function LandingPage() {
  const [me, work] = await Promise.all([loadProfile(), recentWork()]);

  return (
    <section className="space-y-6">
      <h1 className="text-3xl font-semibold">
        {me?.fullName ? `Hi, I'm ${me.fullName}` : "Welcome"}
      </h1>

      {me?.tagline && <p className="text-slate-300 text-lg">{me.tagline}</p>}

      {me?.bio && <p className="text-slate-400 max-w-2xl">{me.bio}</p>}

      {work.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-lg font-medium">Recent work</h3>
          <ul className="space-y-1">
            {work.map((w) => (
              <li key={w.slug}>
                <Link href={`/work/${w.slug}`}>{w.title}</Link>
              </li>
            ))}
          </ul>
          <Link href="/work" className="text-sm">
            All work
          </Link>
        </div>
      )}

      {me && (
        <div className="space-y-2">
          <h3 className="text-lg font-medium">Contact me</h3>
          <ContactCard me={me} />
        </div>
      )}
    </section>
  );
}
