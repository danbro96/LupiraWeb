import NextLink from "next/link";
import NavLink from "./NavLink";

const sections = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/experience", label: "Experience" },
  { href: "/skills", label: "Skills" },
  { href: "/work", label: "Work" },
  { href: "/kokos", label: "Kokos" },
  { href: "/demos", label: "Demos" },
];

export default function Topbar(): React.ReactElement {
  return (
    <header className="border-b border-line">
      <div className="max-w-5xl mx-auto flex flex-wrap items-center gap-x-6 gap-y-2 px-6 py-4">
        <NextLink href="/" aria-label="Back to homepage" className="shrink-0">
          <img src="/logo.svg" alt="Lupira" className="w-8 h-8" />
        </NextLink>
        <nav className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {sections.map(({ href, label }) => (
            <NavLink key={href} href={href}>
              {label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
