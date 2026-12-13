import NextLink from "next/link";
import { unstable_rethrow } from "next/navigation";
import ContactCard from "@/src/components/ContactCard";
import Eyebrow from "@/src/components/Eyebrow";
import WorkIndex from "@/src/components/WorkIndex";
import { buttonClass } from "@/src/components/ui";
import { listWork } from "@/src/api/lupiraWebServerApi";
import type { WorkItemDto } from "@/src/api/models";
import { loadProfile } from "@/src/profile";

async function publishedWork(): Promise<WorkItemDto[]> {
  try {
    return (await listWork()).data;
  } catch (err) {
    unstable_rethrow(err);
    console.error("Landing work fetch failed", err);
    return [];
  }
}

export default async function LandingPage() {
  const [me, work] = await Promise.all([loadProfile(), publishedWork()]);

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
        <section aria-labelledby="work" className="space-y-4">
          <Eyebrow as="h2" id="work">
            Work
          </Eyebrow>
          <WorkIndex items={work} />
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
