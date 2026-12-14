import Image from "next/image";
import NextLink from "next/link";
import { unstable_rethrow } from "next/navigation";
import CommandWindow from "@/src/components/CommandWindow";
import ContactCard from "@/src/components/ContactCard";
import Sheet from "@/src/components/Sheet";
import WorkCard from "@/src/components/WorkCard";
import { card } from "@/src/components/ui";
import { getEngagements, listSkills, listWork } from "@/src/api/lupiraWebServerApi";
import type { Engagement, WorkItemDto } from "@/src/api/models";
import { commandIndex } from "@/src/commandSearch";
import { formatYear } from "@/src/dates";
import { loadOr } from "@/src/load";
import { loadProfile } from "@/src/profile";
import { isSkillTile } from "@/src/skillFilters";

async function publishedWork(): Promise<WorkItemDto[]> {
  try {
    return (await listWork()).data;
  } catch (err) {
    unstable_rethrow(err);
    console.error("Landing work fetch failed", err);
    return [];
  }
}

function stats(workCount: number, skillCount: number, engagements: Engagement[]): [string, string][] {
  const firstStart = engagements.map((e) => e.start).sort()[0];
  const all: [string, string | null][] = [
    ["Projects", workCount > 0 ? String(workCount) : null],
    ["Skills", skillCount > 0 ? String(skillCount) : null],
    ["Building since", firstStart ? formatYear(firstStart) : null],
  ];
  return all.filter((s): s is [string, string] => s[1] !== null);
}

const workDate = (work: WorkItemDto) => work.start ?? work.end ?? "";

const figurePlaces = ["lg:left-0 lg:top-10", "lg:right-0 lg:top-10", "lg:right-0 lg:top-52"];

const sectionHeading = "text-3xl font-bold tracking-[-0.03em] text-fg";

const kokos = [1, 2, 3, 4].map((n) => `/kokos/kokos_${n}.jpg`);

export default async function LandingPage() {
  const [me, work, skills, engagements] = await Promise.all([
    loadProfile(),
    publishedWork(),
    loadOr("Landing skills", async () => (await listSkills()).data, []),
    loadOr("Landing engagements", async () => (await getEngagements()).data, []),
  ]);
  const skillCount = skills.filter((s) => isSkillTile(s, skills)).length;
  const figures = stats(work.length, skillCount, engagements);
  const newest = [...work].sort((a, b) => workDate(b).localeCompare(workDate(a))).slice(0, 3);

  return (
    <>
      <section className="mx-auto w-full max-w-[55rem] space-y-5 pt-4 text-center">
        <h1 className="text-5xl font-bold tracking-[-0.05em] text-fg sm:text-7xl">
          {me?.fullName ? `Hi, I'm ${me.fullName}` : "Welcome"}
        </h1>
        {(me?.tagline || me?.bio) && (
          <p className="mx-auto max-w-xl text-lg leading-relaxed text-fg-muted">
            {me.tagline && <strong className="font-semibold text-fg">{me.tagline}</strong>} {me.bio}
          </p>
        )}
      </section>

      <div className="relative mt-10 flex flex-col items-center gap-5 lg:block lg:py-4">
        {me?.fullName && (
          <Image
            src="/portrait.png"
            alt={me.fullName}
            width={448}
            height={448}
            priority
            className="size-20 rounded-full border-4 border-surface object-cover shadow-float lg:absolute lg:top-64 lg:left-8 lg:size-24"
          />
        )}
        {figures.length > 0 && (
          <dl className="grid w-full max-w-[42.5rem] grid-cols-3 gap-3 lg:pointer-events-none lg:absolute lg:inset-0 lg:max-w-none">
            {figures.map(([label, value], i) => (
              <div
                key={label}
                className={`rounded-2xl bg-surface px-4 py-3 text-left shadow-float lg:pointer-events-auto lg:absolute lg:px-5 lg:py-3.5 ${figurePlaces[i]}`}
              >
                <dt className="text-xs text-fg-subtle">{label}</dt>
                <dd className="text-2xl font-bold tracking-tight tabular-nums text-fg lg:text-3xl">{value}</dd>
              </div>
            ))}
          </dl>
        )}
        <div className="relative z-10 mx-auto w-full max-w-[42.5rem]">
          <CommandWindow index={commandIndex(work, skills, engagements)} workCount={work.length} skillCount={skillCount} />
        </div>
      </div>

      <Sheet>
        {newest.length > 0 && (
          <section aria-labelledby="work" className="space-y-5">
            <div className="flex items-baseline justify-between gap-4">
              <h2 id="work" className={sectionHeading}>
                Work
              </h2>
              <NextLink href="/work" className="text-sm font-semibold text-link hover:underline">
                All {work.length} projects →
              </NextLink>
            </div>
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {newest.map((w) => (
                <li key={w.slug}>
                  <WorkCard work={w} />
                </li>
              ))}
            </ul>
          </section>
        )}

        <section aria-labelledby="kokos" className="space-y-5">
          <h2 id="kokos" className={sectionHeading}>
            Kokos
          </h2>
          <NextLink href="/kokos" aria-labelledby="kokos" className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {kokos.map((src) => (
              <span key={src} className="relative block aspect-[4/3] overflow-hidden rounded-2xl">
                <Image src={src} alt="" fill sizes="(min-width: 640px) 25vw, 50vw" className="object-cover transition-opacity hover:opacity-80" />
              </span>
            ))}
          </NextLink>
        </section>

        {me && (
          <section aria-labelledby="contact" className="space-y-5">
            <h2 id="contact" className={sectionHeading}>
              Contact me
            </h2>
            <div className={`${card} p-6`}>
              <ContactCard me={me} />
            </div>
          </section>
        )}
      </Sheet>
    </>
  );
}
