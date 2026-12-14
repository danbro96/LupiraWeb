import NextLink from "next/link";
import { siteSections } from "@/src/site";
import NavLink from "./NavLink";

export default function Topbar(): React.ReactElement {
  return (
    <header>
      <div className="max-w-5xl mx-auto flex flex-wrap items-center gap-x-5 gap-y-2 px-6 py-4">
        <NextLink href="/" aria-label="Back to homepage" className="shrink-0">
          <img src="/logo.svg" alt="Lupira" className="w-8 h-8" />
        </NextLink>
        <nav className="order-last flex w-full flex-wrap gap-1 text-sm font-medium sm:order-none sm:w-auto">
          {siteSections.map(({ href, label }) => (
            <NavLink key={href} href={href}>
              {label}
            </NavLink>
          ))}
        </nav>
        <a
          href="/api/resume/pdf"
          download
          className="ml-auto rounded-xl bg-surface px-4 py-2 text-sm font-semibold text-fg shadow-card transition-colors hover:bg-surface-raised"
        >
          Resumé
        </a>
      </div>
    </header>
  );
}
