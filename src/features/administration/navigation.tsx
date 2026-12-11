"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { useT } from "@/i18n/client";
import { GROUPES_ADMINISTRATION, type IdOnglet } from "./onglets-donnees";

/** Navigation latérale de l'administration, groupée par thème (Accès, Sécurité, Compte). Horizontale sous 1024 px. `masques` : rubriques hors de vos droits. */
export function NavAdministration({ masques = [] }: { masques?: IdOnglet[] }) {
  const t = useT();
  const chemin = usePathname();
  return (
    <nav aria-label={t("Administration")} className="w-full shrink-0 rounded-xl border border-line bg-surface-container-lowest p-space-sm shadow-hairline lg:sticky lg:top-20 lg:w-60">
      <div className="flex gap-space-md overflow-x-auto lg:flex-col lg:gap-space-sm lg:overflow-visible">
        {GROUPES_ADMINISTRATION.map((groupe) => (
          <div key={groupe.libelle} className="flex shrink-0 items-center gap-1 lg:flex-col lg:items-stretch">
            <p className="hidden px-space-sm pt-space-sm pb-1 text-mini font-bold tracking-wider text-on-surface-variant uppercase lg:block">{t(groupe.libelle)}</p>
            {groupe.onglets
              .filter((o) => !masques.includes(o.id))
              .map((o) => {
                const actif = chemin.endsWith(o.href) || chemin.includes(`${o.href}/`);
                return (
                  <Link
                    key={o.id}
                    href={o.href}
                    aria-current={actif ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-space-sm rounded-lg px-space-sm py-2 text-body-sm font-semibold whitespace-nowrap transition-colors",
                      actif ? "bg-primary-container text-on-primary shadow-xs" : "text-on-surface hover:bg-forest-tint",
                    )}
                  >
                    <span className={cn("material-symbols-outlined text-icon-md", actif ? "text-secondary-fixed" : "text-primary-container")}>{o.icone}</span>
                    <span>{t(o.libelle)}</span>
                  </Link>
                );
              })}
          </div>
        ))}
      </div>
    </nav>
  );
}
