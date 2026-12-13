import Image from "next/image";
import NextLink from "next/link";
import { unstable_rethrow } from "next/navigation";
import ContactCard from "@/src/components/ContactCard";
import Eyebrow from "@/src/components/Eyebrow";
import WorkIndex from "@/src/components/WorkIndex";
import { buttonClass, card } from "@/src/components/ui";
import { getEngagements, getSkills, listWork } from "@/src/api/lupiraWebServerApi";
import type { Engagement, Skill, WorkItemDto } from "@/src/api/models";
import { formatYear } from "@/src/dates";
import { loadOr } from "@/src/load";
import { loadProfile } from "@/src/profile";
import { skillCount } from "@/src/skills";

async function publishedWork(): Promise<WorkItemDto[]> {
  try {
    return (await listWork()).data;
  } catch (err) {
    unstable_rethrow(err);
    console.error("Landing work fetch failed", err);
    return [];
  }
}

function stats(work: WorkItemDto[], skills: Skill[], engagements: Engagement[]): [string, string][] {
  const firstStart = engagements.map((e) => e.start).sort()[0];
  const all: [string, string | null][] = [
    ["Projects", work.length > 0 ? String(work.length) : null],
    ["Skills", skills.length > 0 ? String(skillCount(skills)) : null],
    ["Building since", firstStart ? formatYear(firstStart) : null],
  ];
  return all.filter((s): s is [string, string] => s[1] !== null);
}

const kokos = [1, 2, 3, 4].map((n) => `/kokos/kokos_${n}.jpg`);

export default async function LandingPage() {
  const [me, work, skills, engagements] = await Promise.all([
    loadProfile(),
    publishedWork(),
    loadOr("Landing skills", async () => (await getSkills()).data, []),
    loadOr("Landing engagements", async () => (await getEngagements()).data, []),
  ]);
  const figures = stats(work, skills, engagements);

  return (
    <div className="space-y-14">
      <section className="grid items-center gap-8 sm:grid-cols-[1fr_14rem] sm:gap-10">
        <div className="space-y-4">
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
        </div>
        {me?.fullName && (
          <Image
            src="/portrait.png"
            alt={me.fullName}
            width={448}
            height={448}
            priority
            className="order-first size-32 rounded-full ring-1 ring-line sm:order-last sm:size-56"
          />
        )}
      </section>

      {figures.length > 0 && (
        <dl className="grid grid-cols-3 gap-4">
          {figures.map(([label, value]) => (
            <div key={label} className={`${card} flex flex-col-reverse justify-end gap-1 p-4 sm:p-5`}>
              <dt className="font-mono text-[11px] uppercase tracking-[0.12em] text-fg-subtle">{label}</dt>
              <dd className="font-mono text-3xl font-medium text-link sm:text-4xl">{value}</dd>
            </div>
          ))}
        </dl>
      )}

      {work.length > 0 && (
        <section aria-labelledby="work" className="space-y-4">
          <Eyebrow as="h2" id="work">
            Work
          </Eyebrow>
          <WorkIndex items={work} />
        </section>
      )}

      <section aria-labelledby="kokos" className="space-y-4">
        <Eyebrow as="h2" id="kokos">
          Kokos
        </Eyebrow>
        <NextLink href="/kokos" aria-labelledby="kokos" className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {kokos.map((src) => (
            <span key={src} className="relative block aspect-[4/3] overflow-hidden rounded-lg">
              <Image src={src} alt="" fill sizes="(min-width: 640px) 25vw, 50vw" className="object-cover transition-opacity hover:opacity-80" />
            </span>
          ))}
        </NextLink>
      </section>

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
