import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { KpisInstances } from "@/types/gouvernance-instances";
import { formatPct } from "../anneau";
import { formatPart } from "./commun";

function CarteKpi({ libelle, valeur, icone, iconeClasse, pied }: { libelle: string; valeur: ReactNode; icone: string; iconeClasse: string; pied: ReactNode }) {
  return (
    <div className="flex flex-col justify-between rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
      <div className="flex items-start justify-between gap-space-sm">
        <div className="flex min-w-0 flex-col">
          <span className="font-caption text-caption font-medium tracking-wider text-on-surface-variant uppercase">{libelle}</span>
          {valeur}
        </div>
        <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface-container-low", iconeClasse)}>
          <span className="material-symbols-outlined text-icon-lg">{icone}</span>
        </div>
      </div>
      <div className="-mx-space-xl mt-space-md -mb-space-xl flex items-center justify-between gap-space-sm rounded-b-xl bg-surface-container-low/60 px-space-xl py-space-sm">{pied}</div>
    </div>
  );
}

const VALEUR = "tabular font-headline-md text-headline-md font-semibold";
const PIED = "font-caption text-caption text-on-surface-variant";

/** Indicateurs des instances statutaires. */
export function KpisInstancesSection({ kpis }: { kpis: KpisInstances }) {
  const conforme = kpis.tauxIndependance >= kpis.seuilIndependance;
  return (
    <div className="grid grid-cols-1 gap-space-xl sm:grid-cols-2 xl:grid-cols-4">
      <CarteKpi
        libelle="Instances statutaires"
        valeur={<span className={cn(VALEUR, "mt-1 text-on-surface")}>{kpis.instances}</span>}
        icone="account_balance"
        iconeClasse="text-primary-container"
        pied={
          <>
            <span className={PIED}>
              Conseil + <span className="tabular">{kpis.comites}</span> comités spécialisés
            </span>
            <span className="flex items-center gap-1 font-caption text-caption font-medium text-on-surface">
              <span className="h-2 w-2 rounded-full bg-secondary" />
              Actives
            </span>
          </>
        }
      />
      <CarteKpi
        libelle="Administrateurs"
        valeur={
          <div className="mt-1 flex items-baseline gap-space-xs">
            <span className={cn(VALEUR, "text-on-surface")}>{kpis.administrateurs}</span>
            <span className={PIED}>en fonction</span>
          </div>
        }
        icone="groups"
        iconeClasse="text-secondary"
        pied={
          <>
            <span className={PIED}>
              Dont <strong className="tabular text-on-surface">{kpis.independants}</strong> indépendants
            </span>
            <span className={PIED}>Circulaire BCEAO n°04-2021</span>
          </>
        }
      />
      <CarteKpi
        libelle="Taux d'indépendance"
        valeur={<span className={cn(VALEUR, "mt-1 text-on-surface")}>{formatPct(kpis.tauxIndependance)} %</span>}
        icone="balance"
        iconeClasse="text-primary-container"
        pied={
          <>
            <span className={PIED}>
              Seuil requis : <strong className="tabular text-on-surface">≥ {formatPart(kpis.seuilIndependance / 100)}</strong>
            </span>
            <span className={cn("rounded px-1.5 py-0.5 text-tiny font-semibold", conforme ? "bg-secondary-fixed text-on-secondary-fixed-variant" : "bg-error-container text-on-error-container")}>
              {conforme ? "Conforme" : "Sous le seuil"}
            </span>
          </>
        }
      />
      <CarteKpi
        libelle="Assiduité moyenne"
        valeur={<span className={cn(VALEUR, "mt-1 text-on-surface")}>{formatPct(kpis.assiduiteMoyenne)} %</span>}
        icone="how_to_reg"
        iconeClasse="text-secondary"
        pied={
          <>
            <span className={PIED}>Sur 12 mois glissants</span>
            <span className="tabular font-caption text-caption font-semibold text-primary">{kpis.seancesTenues} séances tenues en 2025</span>
          </>
        }
      />
    </div>
  );
}
