import type { ReactNode } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { Entite } from "@/types/administration-entites";
import { ArchiverEntite } from "./archiver-entite";
import { CARTE, CONSOLIDATION, ETAT_PACK, SURTITRE } from "./constantes";
import { useT } from "@/i18n/client";

/** Fiche de l'entité sélectionnée : identité réglementaire, responsable et packs, avec ses paramètres à droite. */
export function FicheEntite({ entite, children }: { entite: Entite; children?: ReactNode }) {
  const t = useT();
  const conso = CONSOLIDATION[entite.consolidation.statut];
  // Mode API : agrément, forme juridique, détention et responsable ne sont pas encore décrits par l’API.
  const api = !!entite.api;
  const toutes = [
    { cle: "Forme juridique", valeur: entite.formeJuridique },
    { cle: "N° d'agrément", valeur: entite.agrement, mono: true },
    { cle: "Régulateur", valeur: entite.regulateur },
    { cle: "Juridiction", valeur: entite.juridiction },
    { cle: "Détention par la holding", valeur: entite.consolidation.detention, mono: true },
    { cle: "Administrateurs du tenant", valeur: String(entite.administrateurs), mono: true },
    { cle: "Dernière revue", valeur: entite.derniereRevue, mono: true },
  ];
  const lignes = api ? toutes.filter((l) => !["Forme juridique", "N° d'agrément", "Détention par la holding"].includes(l.cle)) : toutes;

  return (
    <section aria-label={t("Fiche réglementaire · {nom}", { nom: entite.nom })} className={cn(CARTE, "flex flex-col gap-space-lg")}>
      <div className="flex flex-col gap-space-xs">
        <span className={SURTITRE}>{t("Fiche de l’entité")}</span>
        <h2 className="font-headline-sm text-headline-sm text-on-surface">{entite.nom}</h2>
        <div className="flex flex-wrap items-center gap-space-xs">
          <Badge tone="muted" size="xs">
            {entite.type}
          </Badge>
          <Badge tone={conso.ton} size="xs" icon={conso.icone}>
            {t(entite.consolidation.libelle)}
          </Badge>
        </div>
        <p className="font-caption text-caption text-on-surface-variant">{entite.consolidation.detail}</p>
      </div>

      <div className="grid grid-cols-1 gap-space-xl xl:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-space-lg">
          <dl className="flex flex-col divide-y divide-outline-variant/40">
            {lignes.map((l) => (
              <div key={l.cle} className="flex items-baseline justify-between gap-space-md py-1.5">
                <dt className="shrink-0 font-caption text-caption text-on-surface-variant">{l.cle}</dt>
                <dd className={cn("text-right font-body-sm text-body-sm text-on-surface", l.mono && "font-mono tabular")}>{l.valeur}</dd>
              </div>
            ))}
          </dl>

          {!api && (
            <div className="flex flex-col gap-space-sm">
              <span className={SURTITRE}>{t("Responsable conformité")}</span>
              <div className="flex items-center gap-space-sm rounded-lg bg-surface-container-low p-space-sm">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-container text-mini font-bold text-on-primary">{entite.responsable.initiales}</div>
                <div className="min-w-0">
                  <div className="font-label-md text-label-md font-semibold text-on-surface">
                    {entite.responsable.prenom} {entite.responsable.nom}
                  </div>
                  <div className="truncate font-caption text-caption text-on-surface-variant">{entite.responsable.fonction}</div>
                  <div className="truncate font-caption text-caption text-on-surface-variant">{entite.responsable.email}</div>
                </div>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-space-sm">
            <div className="flex items-center justify-between gap-space-sm">
              <span className={SURTITRE}>{t("Packs réglementaires ({length})", { length: entite.packs.length })}</span>
              <Link href="/packs" className="flex items-center gap-1 font-label-md text-label-sm font-semibold text-primary-container hover:text-primary">
                {t("Catalogue")}
                <span className="material-symbols-outlined text-icon-sm">arrow_forward</span>
              </Link>
            </div>
            {entite.packs.length === 0 && <p className="font-caption text-caption text-on-surface-variant">{t("Aucun pack activé pour cette entité.")}</p>}
            <ul className="flex flex-col gap-1.5">
              {entite.packs.map((p) => {
                const etat = ETAT_PACK[p.etat];
                return (
                  <li key={p.id} className="flex items-start justify-between gap-space-sm rounded-lg border border-outline-variant/50 px-space-sm py-1.5">
                    <div className="min-w-0">
                      <div className="font-label-md text-label-sm font-semibold text-on-surface">{t(p.titre)}</div>
                      <div className="font-caption text-caption text-on-surface-variant">{p.autorite}</div>
                    </div>
                    <Badge tone={etat.ton} size="xs" icon={etat.icone} className="mt-0.5 shrink-0">
                      {t(etat.libelle)}
                    </Badge>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
        {children && <div className="min-w-0 xl:border-l xl:border-line xl:pl-space-xl">{children}</div>}
      </div>
      {entite.archivable && <ArchiverEntite id={entite.id} nom={entite.nom} />}
    </section>
  );
}
