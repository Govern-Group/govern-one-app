import { Badge } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { Entite } from "@/types/administration-entites";
import type { FilialeId } from "@/types/commun";
import { CARTE, CONSOLIDATION, SURTITRE } from "./constantes";
import { useT } from "@/i18n/client";

type Props = { entites: Entite[]; selection: FilialeId; onSelection: (id: FilialeId) => void };

const TRAIT = "bg-outline-variant";

function NoeudEntite({ entite, actif, onClick, holding }: { entite: Entite; actif: boolean; onClick: () => void; holding?: boolean }) {
  const t = useT();
  const conso = CONSOLIDATION[entite.consolidation.statut];
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={actif}
      className={cn(
        "flex h-full w-full flex-col gap-space-sm rounded-lg border p-space-md text-left transition-colors",
        actif ? "border-primary-container bg-secondary-container/20 ring-1 ring-primary-container" : "border-outline-variant/60 bg-surface-container-lowest hover:bg-surface-container-low",
      )}
    >
      <div className="flex items-start justify-between gap-space-sm">
        <div className="flex min-w-0 items-center gap-space-sm">
          <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg", holding ? "bg-primary-container text-on-primary" : "bg-surface-container-low text-primary-container")}>
            <span className="material-symbols-outlined text-icon-lg">{holding ? "corporate_fare" : entite.type.startsWith("Bureau") ? "apartment" : "account_balance"}</span>
          </div>
          <div className="min-w-0">
            <div className="font-label-md text-label-md font-semibold text-on-surface">{entite.nom}</div>
            <div className="font-caption text-caption text-on-surface-variant">{entite.site}</div>
          </div>
        </div>
        <span className="shrink-0 rounded bg-surface-container-high px-1.5 py-0.5 font-mono text-tiny font-semibold text-on-surface">{entite.parametres.devise}</span>
      </div>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-space-xs border-t border-outline-variant/40 pt-space-sm">
        <span className="truncate text-caption text-on-surface-variant">{entite.juridiction}</span>
        <Badge tone={conso.ton} size="xs" dot={conso.point}>
          {t(entite.consolidation.libelle)}
        </Badge>
      </div>
    </button>
  );
}

/** Arborescence du groupe : holding consolidante puis entités rattachées, reliées par des traits. */
export function Organigramme({ entites, selection, onSelection }: Props) {
  const t = useT();
  const holding = entites.find((e) => !e.parent);
  const filles = entites.filter((e) => e.parent);
  if (!holding) return null;

  return (
    <section aria-labelledby="titre-organigramme" className={cn(CARTE, "flex flex-col gap-space-lg")}>
      <div className="flex flex-col justify-between gap-space-sm md:flex-row md:items-start">
        <div>
          <h2 id="titre-organigramme" className="font-headline-sm text-headline-sm text-on-surface">
            {t("Organigramme · {nom}", { nom: holding.nom })}
          </h2>
          <p className="mt-0.5 font-body-sm text-body-sm text-on-surface-variant">
            {t("Périmètre de surveillance consolidée et cloisonnement des données par entité. Sélectionnez une entité pour afficher sa fiche et ses paramètres.")}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-x-space-md gap-y-1">
          {Object.entries(CONSOLIDATION).map(([statut, c]) => {
            const exemple = entites.find((e) => e.consolidation.statut === statut);
            return (
              exemple && (
                <span key={statut} className="flex items-center gap-1 font-caption text-caption text-on-surface-variant">
                  <span className={cn("h-1.5 w-1.5 rounded-full", c.point)} />
                  {t(exemple.consolidation.libelle)}
                </span>
              )
            );
          })}
        </div>
      </div>

      <div className="flex flex-col">
        <div className="mx-auto w-full max-w-2xl">
          <NoeudEntite entite={holding} holding actif={holding.id === selection} onClick={() => onSelection(holding.id)} />
        </div>
        <div className={cn("mx-auto hidden h-space-xl w-px xl:block", TRAIT)} />
        <span className={cn(SURTITRE, "mt-space-md mb-space-sm xl:hidden")}>{t("Entités rattachées ({length})", { length: filles.length })}</span>
        <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2 xl:grid-cols-4 xl:gap-0">
          {filles.map((e, i) => (
            <div key={e.id} className="relative xl:px-space-sm xl:pt-space-xl">
              <span aria-hidden className={cn("absolute top-0 hidden h-px xl:block", TRAIT, i === 0 ? "right-0 left-1/2" : i === filles.length - 1 ? "right-1/2 left-0" : "inset-x-0")} />
              <span aria-hidden className={cn("absolute top-0 left-1/2 hidden h-space-xl w-px xl:block", TRAIT)} />
              <NoeudEntite entite={e} actif={e.id === selection} onClick={() => onSelection(e.id)} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
