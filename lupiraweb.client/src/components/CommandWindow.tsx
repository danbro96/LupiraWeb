"use client";

import Image from "next/image";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { latestWork, searchCommands, splitMatch, type CommandEntry } from "@/src/commandSearch";
import { siteSections } from "@/src/site";
import { buttonClass } from "./ui";

export type CommandWindowProps = {
  index: CommandEntry[];
  workCount: number;
  skillCount: number;
};

type Option = { key: string; href: string; entry?: CommandEntry; label?: string };

type Section = { label: string; options: Option[] };

const keyHint = "rounded-md border border-line bg-surface-raised px-1.5 py-0.5 text-[11px] font-semibold text-fg-subtle";

const tile = "flex h-[34px] w-11 shrink-0 items-center justify-center rounded-lg text-xs font-bold";

const isEditable = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

function Thumb({ entry }: { entry?: CommandEntry }) {
  if (!entry) return <span aria-hidden="true" className={`${tile} bg-surface-raised text-fg-muted`}>→</span>;
  if (entry.thumbnail)
    return <Image src={entry.thumbnail} alt="" width={88} height={68} unoptimized className="h-[34px] w-11 shrink-0 rounded-lg object-cover" />;
  const tones = { Work: "bg-data-2 text-fg", Skills: "bg-data-1 text-link", Experience: "bg-surface-raised text-fg-muted" };
  return (
    <span aria-hidden="true" className={`${tile} ${tones[entry.group]}`}>
      {entry.group === "Work" ? "" : entry.title.slice(0, 2)}
    </span>
  );
}

function Highlight({ text, query }: { text: string; query: string }) {
  const parts = splitMatch(text, query);
  if (!parts) return <>{text}</>;
  return (
    <>
      {parts[0]}
      <mark className="rounded bg-data-2 text-fg">{parts[1]}</mark>
      {parts[2]}
    </>
  );
}

export default function CommandWindow({ index, workCount, skillCount }: CommandWindowProps): React.ReactElement {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const id = useId();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey || isEditable(e.target)) return;
      e.preventDefault();
      inputRef.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const entryOption = (entry: CommandEntry): Option => ({ key: entry.key, href: entry.href, entry });
  const searching = query.trim() !== "";
  const sections: Section[] = searching
    ? searchCommands(index, query).map((r) => ({
        label: r.group,
        options: [
          ...r.entries.map(entryOption),
          ...(r.moreHref ? [{ key: `more-${r.group}`, href: r.moreHref, label: `All ${r.total} in ${r.group} →` }] : []),
        ],
      }))
    : [{ label: "Latest work", options: latestWork(index).map(entryOption) }];
  const options = sections.flatMap((s) => s.options);
  const offsets = sections.map((_, s) => sections.slice(0, s).reduce((n, x) => n + x.options.length, 0));
  const current = Math.min(active, options.length - 1);
  const optionId = (i: number) => `${id}-option-${i}`;

  const change = (value: string) => {
    setQuery(value);
    setActive(0);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const n = options.length;
    if (e.key === "ArrowDown" && n > 0) {
      e.preventDefault();
      setActive((current + 1) % n);
    } else if (e.key === "ArrowUp" && n > 0) {
      e.preventDefault();
      setActive((current - 1 + n) % n);
    } else if (e.key === "Enter" && options[current]) {
      e.preventDefault();
      router.push(options[current].href);
    } else if (e.key === "Escape") {
      if (query) change("");
      else inputRef.current?.blur();
    }
  };

  return (
    <div className="overflow-hidden rounded-[22px] bg-surface text-left shadow-float focus-within:ring-2 focus-within:ring-accent/30">
      <div className="flex items-center gap-3 border-b border-line px-5 py-4">
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[18px] shrink-0 fill-none stroke-fg-subtle stroke-2">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" strokeLinecap="round" />
        </svg>
        <label htmlFor={`${id}-input`} className="sr-only">
          Search work, skills and experience
        </label>
        <input
          ref={inputRef}
          id={`${id}-input`}
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={options[current] ? optionId(current) : undefined}
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(e) => change(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Search work, skills, experience…"
          className="min-w-0 flex-1 bg-transparent text-base text-fg caret-accent placeholder:text-fg-subtle focus:outline-none"
        />
        <kbd className={keyHint}>{query ? "esc" : "/"}</kbd>
      </div>

      <div id={`${id}-list`} role="listbox" aria-label="Results" className="py-1.5">
        {sections.map((section, s) => (
          <div key={section.label} role="group" aria-labelledby={`${id}-${section.label}`}>
            <div id={`${id}-${section.label}`} className="px-5 pt-2.5 pb-1 text-xs font-semibold text-fg-subtle">
              {section.label}
            </div>
            {section.options.map((option, o) => {
              const i = offsets[s] + o;
              const selected = i === current;
              return (
                <NextLink
                  key={option.key}
                  id={optionId(i)}
                  role="option"
                  aria-selected={selected}
                  tabIndex={-1}
                  href={option.href}
                  onMouseEnter={() => setActive(i)}
                  className={`flex min-h-11 items-center gap-3.5 px-5 py-2 ${selected ? "bg-surface-raised shadow-[inset_3px_0_0_var(--color-accent)]" : ""}`}
                >
                  <Thumb entry={option.entry} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-semibold text-fg">
                      {option.entry ? <Highlight text={option.entry.title} query={query} /> : option.label}
                    </span>
                    {option.entry?.meta && <span className="block truncate text-xs text-fg-subtle">{option.entry.meta}</span>}
                  </span>
                  {option.entry?.badge && <span className={keyHint}>{option.entry.badge}</span>}
                </NextLink>
              );
            })}
          </div>
        ))}
      </div>

      {searching && options.length === 0 && (
        <div className="space-y-4 px-6 pt-6 pb-8 text-center">
          <div>
            <p className="font-semibold text-fg">No results for “{query.trim()}”</p>
            <p className="text-sm text-fg-subtle">Try a project, skill or employer, or browse everything.</p>
          </div>
          <div className="flex flex-wrap justify-center gap-2.5">
            <NextLink href="/work" className={buttonClass("primary")}>
              Browse all work · {workCount}
            </NextLink>
            <NextLink href="/skills" className={buttonClass("secondary")}>
              Browse all skills · {skillCount}
            </NextLink>
          </div>
        </div>
      )}

      {!searching && (
        <nav aria-label="Go to" className="border-t border-line px-5 pt-3 pb-4">
          <p aria-hidden="true" className="pb-2 text-xs font-semibold text-fg-subtle">
            Go to
          </p>
          <ul className="flex flex-wrap gap-2">
            {siteSections
              .filter((s) => s.href !== "/")
              .map((s) => (
                <li key={s.href}>
                  <NextLink
                    href={s.href}
                    className="inline-block rounded-lg bg-surface-raised px-2.5 py-1 text-xs font-semibold text-fg-muted transition-colors hover:text-fg"
                  >
                    {s.href === "/work" ? `${s.label} · ${workCount}` : s.href === "/skills" ? `${s.label} · ${skillCount}` : s.label}
                  </NextLink>
                </li>
              ))}
          </ul>
        </nav>
      )}

      <div className="hidden items-center gap-4 border-t border-line px-5 py-2.5 text-xs text-fg-subtle sm:flex">
        <span>
          <kbd className={keyHint}>↑↓</kbd> Navigate
        </span>
        <span>
          <kbd className={keyHint}>↵</kbd> Open
        </span>
        <span>
          <kbd className={keyHint}>esc</kbd> Clear
        </span>
      </div>

      <div className="flex flex-wrap gap-2.5 border-t border-line bg-surface-raised/60 px-5 py-3.5">
        <a href="/api/resume/pdf" download className={buttonClass("primary")}>
          Download resumé (PDF)
        </a>
        <NextLink href="/work" className={buttonClass("secondary")}>
          View all work
        </NextLink>
      </div>
    </div>
  );
}
