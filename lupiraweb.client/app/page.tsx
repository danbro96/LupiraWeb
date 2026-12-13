import NextLink from "next/link";
import { unstable_rethrow } from "next/navigation";
import ContactCard from "@/src/components/ContactCard";
import Eyebrow from "@/src/components/Eyebrow";
import Link from "@/src/components/Link";
import WorkCard from "@/src/components/WorkCard";
import { buttonClass } from "@/src/components/ui";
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
    <div className="space-y-14">
      <section className="space-y-4">
        <h1 className="text-4xl font-bold tracking-tight text-fg sm:text-5xl">
          {me?.fullName ? (
            <>
              Hi, I&apos;m{" "}
              <span className="underline decoration-signature decoration-4 underline-offset-8">
                {me.fullName}
              </span>
            </>
          ) : (
            "Welcome"
          )}
        </h1>

        {me?.tagline && <p className="text-lg text-fg-muted">{me.tagline}</p>}

        {me?.bio && <p className="max-w-2xl leading-relaxed text-fg-subtle">{me.bio}</p>}

        <div className="flex flex-wrap gap-3 pt-2">
          <a href="/api/resume/pdf" download className={buttonClass("primary")}>
            Download resumé (PDF)
          </a>
          <NextLink href="/work" className={buttonClass("secondary")}>
            View work
          </NextLink>
        </div>
      </section>

      {work.length > 0 && (
        <section aria-labelledby="recent-work" className="space-y-4">
          <div className="flex items-baseline justify-between">
            <Eyebrow as="h2" id="recent-work">
              Recent work
            </Eyebrow>
            <Link href="/work" tone="quiet" className="text-sm">
              All work
            </Link>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {work.map((w) => (
              <li key={w.slug}>
                <WorkCard work={w} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {me && (
        <section aria-labelledby="contact" className="space-y-3">
          <Eyebrow as="h2" id="contact">
            Contact me
          </Eyebrow>
          <ContactCard me={me} />
        </section>
      )}
    </div>
  );
}
