"use client";

import Image from "next/image";
import NextLink from "next/link";
import { useState } from "react";
import type { WorkItemDto } from "@/src/api/models";
import { formatYear } from "@/src/dates";
import WorkPreview from "./WorkPreview";

const workDate = (work: WorkItemDto) => work.start ?? work.end ?? "";

export default function WorkIndex({ items }: { items: WorkItemDto[] }): React.ReactElement {
  const [active, setActive] = useState<string | null>(null);
  const newestFirst = [...items].sort((a, b) => workDate(b).localeCompare(workDate(a)));

  return (
    <ul
      onPointerMove={(e) => {
        const list = e.currentTarget;
        list.style.setProperty("--preview-x", `${e.clientX - list.getBoundingClientRect().left}px`);
      }}
      className="divide-y divide-line border-y border-line [--preview-x:60%]"
    >
      {newestFirst.map((work) => {
        const date = workDate(work);
        const dimmed = active !== null && active !== work.slug;
        return (
          <li
            key={work.slug}
            className="relative"
            onPointerEnter={() => setActive(work.slug)}
            onPointerLeave={() => setActive(null)}
          >
            <NextLink
              href={`/work/${work.slug}`}
              onFocus={() => setActive(work.slug)}
              onBlur={() => setActive(null)}
              className="flex items-center gap-4 py-4 sm:py-5"
            >
              {work.thumbnail && (
                <Image
                  src={work.thumbnail.url}
                  alt=""
                  width={112}
                  height={80}
                  unoptimized
                  className="h-10 w-14 shrink-0 rounded object-cover sm:hidden"
                />
              )}
              <span
                className={`flex-1 text-xl font-semibold tracking-tight transition-colors sm:text-3xl ${dimmed ? "text-fg-subtle" : "text-fg"}`}
              >
                {work.title}
              </span>
              {date && <span className="font-mono text-sm text-fg-subtle">{formatYear(date)}</span>}
            </NextLink>
            {active === work.slug && (work.clip || work.thumbnail) && (
              <div
                aria-hidden
                style={{ left: "min(calc(var(--preview-x) + 2rem), calc(100% - 18rem))" }}
                className="pointer-events-none absolute top-1/2 z-10 hidden w-72 -translate-y-1/2 transition duration-200 starting:scale-95 starting:opacity-0 sm:block"
              >
                <WorkPreview work={work} className="aspect-video shadow-2xl" />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
