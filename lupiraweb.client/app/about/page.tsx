import type { Metadata } from "next";
import Image from "next/image";
import NextLink from "next/link";
import ContactCard from "@/src/components/ContactCard";
import Link from "@/src/components/Link";
import PageHeader from "@/src/components/PageHeader";
import SectionCard from "@/src/components/SectionCard";
import Sheet from "@/src/components/Sheet";
import WorkMedia from "@/src/components/WorkMedia";
import { card } from "@/src/components/ui";
import { getEngagements, listWork } from "@/src/api/lupiraWebServerApi";
import { hobbies } from "@/src/hobbies";
import { pickFreeTime } from "@/src/freeTime";
import { loadOr } from "@/src/load";
import { loadProfile } from "@/src/profile";
import { titleLines } from "@/src/titles";

export const metadata: Metadata = {
  title: "About",
};

const FREE_TIME_TILES = 4;

export default async function AboutPage() {
  const [me, engagements, work] = await Promise.all([
    loadProfile(),
    loadOr("About engagements", async () => (await getEngagements()).data, []),
    loadOr("About work", async () => (await listWork()).data, []),
  ]);

  const current = engagements.find((e) => e.kind === "Employment" && !e.end);
  const title = current ? titleLines(current)[0]?.text : undefined;
  const languages = me?.languages ?? [];
  const freeTime = pickFreeTime(work, FREE_TIME_TILES);

  return (
    <>
      <div className="flex flex-col-reverse gap-8 sm:flex-row sm:items-center sm:justify-between">
        <PageHeader title="About" intro={me?.tagline}>
          {me?.location && <p className="text-fg-muted">{me.location}</p>}
        </PageHeader>
        {me?.fullName && (
          <Image
            src="/portrait.png"
            alt={me.fullName}
            width={320}
            height={320}
            priority
            className="size-28 shrink-0 rounded-full border-4 border-surface object-cover shadow-float sm:size-40"
          />
        )}
      </div>

      <Sheet>
        <div className="grid gap-6 md:grid-cols-12">
          {current && (
            <SectionCard title="Now" className="md:col-span-7">
              <p className="text-xl font-semibold text-fg">
                {title ? `${title} at ${current.institution}` : current.institution}
              </p>
              <p className="mt-2 text-fg-muted">
                The full story is on <Link href={`/experience#engagement-${current.id}`}>Experience</Link>.
              </p>
            </SectionCard>
          )}

          {me && (
            <SectionCard title="Contact" className={current ? "md:col-span-5" : "md:col-span-12"}>
              <ContactCard me={me} />
            </SectionCard>
          )}
        </div>

        <div className="grid gap-6 md:grid-cols-12">
          <SectionCard title="Hobbies" className={languages.length > 0 ? "md:col-span-8" : "md:col-span-12"}>
            <ul className="flex flex-wrap gap-2.5">
              {hobbies.map((hobby) => (
                <li key={hobby} className="rounded-full bg-surface-raised px-4 py-2 text-fg">
                  {hobby}
                </li>
              ))}
            </ul>
          </SectionCard>

          {languages.length > 0 && (
            <SectionCard title="Languages" className="md:col-span-4">
              <ul className="flex flex-wrap gap-2.5">
                {languages.map((language) => (
                  <li key={language.name} className="rounded-full bg-surface-raised px-4 py-2 text-fg">
                    {language.name} <span className="ml-1 text-sm text-fg-subtle">{language.level}</span>
                  </li>
                ))}
              </ul>
            </SectionCard>
          )}
        </div>

        {freeTime.length > 0 && (
          <SectionCard
            title="Built in my free time"
            action={
              <Link href="/work?kind=Personal" tone="quiet">
                All personal projects →
              </Link>
            }
          >
            <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {freeTime.map((w) => (
                <li key={w.slug}>
                  <NextLink href={`/work/${w.slug}`} className="group block space-y-2">
                    <WorkMedia media={w.thumbnail!} className="aspect-[4/3] rounded-xl transition-opacity group-hover:opacity-80" />
                    <span className="block font-medium text-fg">{w.title}</span>
                  </NextLink>
                </li>
              ))}
            </ul>
          </SectionCard>
        )}

        <section aria-label="In memory" className={`${card} flex items-center gap-5 px-6 py-5`}>
          <Image src="/kokos/kokos_1.jpg" alt="" width={144} height={144} className="size-[4.5rem] shrink-0 rounded-xl object-cover" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold uppercase tracking-wider text-fg-subtle">In memory</p>
            <p className="text-lg font-semibold text-fg">Kokos</p>
          </div>
          <Link href="/kokos" tone="quiet">
            Photos →
          </Link>
        </section>
      </Sheet>
    </>
  );
}
