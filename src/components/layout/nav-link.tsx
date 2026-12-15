"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { LANGUES } from "@/i18n/langues";

type Props = {
  href: string;
  /** Préfixes de route qui rendent le lien actif (par défaut : href). */
  match?: string[];
  /** Actif uniquement sur la route exacte. */
  exact?: boolean;
  className: string;
  activeClassName: string;
  inactiveClassName: string;
  /** Info-bulle (utile quand la barre latérale repliée n'affiche que l'icône). */
  title?: string;
  /** Libellé de la bulle de la barre latérale repliée (voir BulleNavigation). */
  bulle?: string;
  children: ReactNode;
};

/** Lien de navigation dont l'état actif suit la route courante. */
export function NavLink({ href, match, exact, className, activeClassName, inactiveClassName, title, bulle, children }: Props) {
  // L’adresse peut porter le préfixe de langue (/fr/actions) : on le retire avant de comparer.
  const pathname = usePathname().replace(new RegExp(`^/(${LANGUES.join("|")})(?=/|$)`), "") || "/";
  const prefixes = match ?? [href];
  const actif = prefixes.some((p) => pathname === p || (!exact && pathname.startsWith(p + "/")));
  return (
    <Link href={href} title={title} data-bulle={bulle} aria-current={actif ? "page" : undefined} className={cn(className, actif ? activeClassName : inactiveClassName)}>
      {children}
    </Link>
  );
}
