"use client";

import NextLink from "next/link";
import { usePathname } from "next/navigation";

export default function NavLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}): React.ReactElement {
  const pathname = usePathname();
  const active = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <NextLink
      href={href}
      aria-current={active ? "page" : undefined}
      className={`rounded-lg px-3.5 py-1.5 transition-colors ${
        active ? "bg-fg text-surface" : "text-fg-muted hover:bg-surface/60 hover:text-fg"
      }`}
    >
      {children}
    </NextLink>
  );
}
