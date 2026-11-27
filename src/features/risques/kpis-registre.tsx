import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { RisqueDetaille, SyntheseRegistre } from "@/types/risques";

function Carte({ titre, icone, iconeClassName, children, pied }: { titre: string; icone: string; iconeClassName: string; children: ReactNode; pied: ReactNode }) {
  return (
    <div className="flex flex-col justify-between rounded-xl border border-outline-variant/40 bg-surface-container-lowest p-space-xl shadow-xs">
      <div className="flex items-center justify-between">
        <span className="font-label-sm text-label-sm font-semibold tracking-wider text-outline uppercase">{titre}</span>
        <span className={cn("flex h-8 w-8 items-center justify-center rounded-lg", iconeClassName)}>
          <span className="material-symbols-outlined text-icon-lg">{icone}</span>
        </span>
      </div>
      <div className="mt-space-sm mb-space-xs flex items-baseline gap-space-sm">{children}</div>
      {pied}
    </div>
  );
}

const PIED = "pt-space-xs border-t border-outline-variant/30 text-on-surface-variant font-caption text-caption";

/** Quatre indicateurs du registre, calculés sur le portefeuille. */
export function KpisRegistre({ risques, synthese }: { risques: RisqueDetaille[]; synthese: SyntheseRegistre }) {
  const nb = (f: (r: RisqueDetaille) => boolean) => risques.filter(f).length;
  const critiques = nb((r) => r.residuel.niveau === "critique");
  const ecart = critiques - synthese.seuilCritiques;
  const de = (...codes: string[]) => nb((r) => codes.includes(r.categorie));
  // Codes mockés et codes de la taxonomie de l'organisation (API).
  const repartition = `${de("jur", "CONFORMITE")} réglem. • ${de("op", "OPERATIONNEL", "CONTINUITE")} opérat. • ${de("credit", "FINANCIER")} crédit • ${de("cyber", "SI_CYBER")} cyber • ${de("gouv", "aml", "CORRUPTION")} conf.`;
  const { couverture: cv, campagne: cp } = synthese;
  return (
    <div className="grid grid-cols-1 gap-space-xl md:grid-cols-2 xl:grid-cols-4">
      <Carte
        titre="Total Risques Actifs"
        icone="dataset"
        iconeClassName="bg-surface-container text-secondary"
        pied={
          <div className={cn(PIED, "truncate")} title={repartition}>
            {repartition}
          </div>
        }
      >
        <span className="font-headline-xl text-headline-xl font-bold tracking-tight text-primary tabular">{risques.length}</span>
        <span className="font-caption text-caption font-medium text-secondary">Portefeuille N-1: {synthese.totalPrecedent}</span>
      </Carte>
      <Carte
        titre="Résiduels Critiques"
        icone="warning"
        iconeClassName="bg-error-container/60 text-error"
        pied={
          <div className={PIED}>
            Seuil d&apos;appétence du Conseil fixé à <span className="font-semibold text-primary">≤ {synthese.seuilCritiques}</span>
            {ecart > 0 && ` (+${ecart} en dépassement)`}
          </div>
        }
      >
        <span className="font-headline-xl text-headline-xl font-bold tracking-tight text-error tabular">{critiques}</span>
        {ecart > 0 && <span className="rounded bg-error px-2 py-0.5 text-mini leading-none font-bold text-on-error uppercase">Alerte CA</span>}
      </Carte>
      <Carte
        titre="Couverture Contrôles"
        icone="verified_user"
        iconeClassName="bg-secondary-container/50 text-primary-container"
        pied={<div className={PIED}>{cv.risquesCouverts} risques rattachés à au moins 1 contrôle efficace</div>}
      >
        <span className="font-headline-xl text-headline-xl font-bold tracking-tight text-primary tabular">{cv.taux}</span>
        <div className="flex items-center font-label-sm text-label-sm font-semibold text-secondary">
          <span className="material-symbols-outlined text-icon-sm">trending_up</span>
          <span>{cv.variation}</span>
        </div>
      </Carte>
      <Carte
        titre={cp.libelle}
        icone="event_repeat"
        iconeClassName="bg-surface-container text-primary-container"
        pied={
          <div className={cn(PIED, "flex items-center justify-between")}>
            <span>{cp.revuesEnCours} revues en cours de validation</span>
            <span className="font-semibold text-secondary">{cp.echeance}</span>
          </div>
        }
      >
        <span className="font-headline-xl text-headline-xl font-bold tracking-tight text-primary tabular">{cp.taux}</span>
        <span className="font-caption text-caption font-medium text-outline">{cp.cloture}</span>
      </Carte>
    </div>
  );
}
