import { Badge } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { Entite } from "@/types/administration-entites";
import type { FilialeId } from "@/types/commun";
import { CARTE, CONSOLIDATION, SURTITRE } from "./constantes";

type Props = { entites: Entite[]; selection: FilialeId; onSelection: (id: FilialeId) => void };

const LIGNE = "flex items-baseline justify-between gap-space-sm";
const CLE = "shrink-0 font-caption text-caption text-on-surface-variant";
const TRAIT = "bg-outline-variant";

function NoeudEntite({ entite, actif, onClick, holding }: { entite: Entite; actif: boolean; onClick: () => void; holding?: boolean }) {
  const conso = CONSOLIDATION[entite.consolidation.statut];
  const packsActifs = entite.packs.filter((p) => p.etat !== "en-cours").length;
  const packsEnCours = entite.packs.length - packsActifs;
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

      <div className={cn("grid gap-x-space-lg gap-y-1", holding && "md:grid-cols-2")}>
        <div className={LIGNE}>
          <span className={CLE}>Juridiction</span>
          <span className="truncate font-caption text-caption font-semibold text-on-surface">{entite.juridiction}</span>
        </div>
        <div className={LIGNE}>
          <span className={CLE}>Régulateur</span>
          <span className="text-right font-caption text-caption text-on-surface">{entite.regulateur}</span>
        </div>
        {entite.api ? (
          <div className={LIGNE}>
            <span className={CLE}>Fuseau</span>
            <span className="truncate font-caption text-caption text-on-surface">{entite.api.fuseau || "—"}</span>
          </div>
        ) : (
          <>
            <div className={LIGNE}>
              <span className={CLE}>Agrément</span>
              <span className="truncate font-mono text-tiny text-on-surface tabular">{entite.agrement}</span>
            </div>
            <div className={LIGNE}>
              <span className={CLE}>Conformité</span>
              <span className="truncate font-caption text-caption text-on-surface">
                {entite.responsable.prenom} {entite.responsable.nom}
              </span>
            </div>
          </>
        )}
      </div>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-space-xs border-t border-outline-variant/40 pt-space-sm">
        <div className="flex items-center gap-space-md font-caption text-caption text-on-surface-variant">
          <span className="flex items-center gap-1" title="Utilisateurs">
            <span className="material-symbols-outlined text-icon-xs">group</span>
            <span className="font-semibold text-on-surface tabular">{entite.utilisateurs}</span>
          </span>
          <span className="flex items-center gap-1" title="Packs réglementaires activés">
            <span className="material-symbols-outlined text-icon-xs">inventory_2</span>
            <span className="font-semibold text-on-surface tabular">{packsActifs}</span>
            {packsEnCours > 0 && <span className="text-warning tabular">+{packsEnCours}</span>}
          </span>
        </div>
        <Badge tone={conso.ton} size="xs" dot={conso.point}>
          {entite.consolidation.libelle}
        </Badge>
      </div>
    </button>
  );
}

/** Arborescence du groupe : holding consolidante puis entités rattachées, reliées par des traits. */
export function Organigramme({ entites, selection, onSelection }: Props) {
  const holding = entites.find((e) => !e.parent);
  const filles = entites.filter((e) => e.parent);
  if (!holding) return null;

  return (
    <section aria-labelledby="titre-organigramme" className={cn(CARTE, "flex flex-col gap-space-lg")}>
      <div className="flex flex-col justify-between gap-space-sm md:flex-row md:items-start">
        <div>
          <h2 id="titre-organigramme" className="font-headline-sm text-headline-sm text-on-surface">
            Organigramme — {holding.nom}
          </h2>
          <p className="mt-0.5 font-body-sm text-body-sm text-on-surface-variant">
            Périmètre de surveillance consolidée et cloisonnement des données par entité. Sélectionnez une entité pour afficher sa fiche et ses paramètres.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-x-space-md gap-y-1">
          {Object.entries(CONSOLIDATION).map(([statut, c]) => {
            const exemple = entites.find((e) => e.consolidation.statut === statut);
            return (
              exemple && (
                <span key={statut} className="flex items-center gap-1 font-caption text-caption text-on-surface-variant">
                  <span className={cn("h-1.5 w-1.5 rounded-full", c.point)} />
                  {exemple.consolidation.libelle}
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
        <span className={cn(SURTITRE, "mt-space-md mb-space-sm xl:hidden")}>Entités rattachées ({filles.length})</span>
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
