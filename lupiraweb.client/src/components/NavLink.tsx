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
      className={`border-b-2 py-1 transition-colors ${
        active ? "border-accent text-fg" : "border-transparent text-fg-subtle hover:text-fg"
      }`}
    >
      {children}
    </NextLink>
  );
}
