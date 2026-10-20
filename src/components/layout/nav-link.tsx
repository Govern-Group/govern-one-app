"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Props = {
  href: string;
  /** Préfixes de route qui rendent le lien actif (par défaut : href). */
  match?: string[];
  /** Actif uniquement sur la route exacte. */
  exact?: boolean;
  className: string;
  activeClassName: string;
  inactiveClassName: string;
  children: ReactNode;
};

/** Lien de navigation dont l'état actif suit la route courante. */
export function NavLink({ href, match, exact, className, activeClassName, inactiveClassName, children }: Props) {
  const pathname = usePathname();
  const prefixes = match ?? [href];
  const actif = prefixes.some((p) => pathname === p || (!exact && pathname.startsWith(p + "/")));
  return (
    <Link href={href} aria-current={actif ? "page" : undefined} className={cn(className, actif ? activeClassName : inactiveClassName)}>
      {children}
    </Link>
  );
}
