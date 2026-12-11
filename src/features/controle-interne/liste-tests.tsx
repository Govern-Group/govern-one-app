"use client";

import { useMemo, useState } from "react";
import { useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { AvancementCampagne, TestControle, TonStatutTest, Trimestre } from "@/types/controle-interne";
import { useT } from "@/i18n/client";

type Testeur = { nom: string; initiales: string };

const PERIODES: { valeur: Trimestre | "tous"; libelle: string }[] = [
  { valeur: "tous", libelle: "Tous" },
  { valeur: "T1", libelle: "T1 2025" },
  { valeur: "T2", libelle: "T2" },
  { valeur: "T3", libelle: "T3" },
  { valeur: "T4", libelle: "T4" },
];

const STATUT_CLASSES: Record<TonStatutTest, string> = {
  warning: "bg-warning-tint text-warning",
  success: "bg-success-tint text-success",
  danger: "bg-danger-tint text-danger",
  neutral: "bg-surface-container text-on-surface-variant",
};

const AVATAR_CLASSES: Record<TestControle["avatarTon"], string> = {
  primary: "bg-primary-container text-on-primary",
  secondary: "bg-secondary-fixed text-on-secondary-fixed",
  neutral: "bg-surface-container-highest text-on-surface-variant",
};

const SEGMENT_CLASSES: Record<AvancementCampagne["segments"][number]["ton"], string> = {
  secondary: "bg-secondary",
  warning: "bg-warning",
  outline: "bg-outline-variant",
  error: "bg-error",
};

/** Colonne gauche du plan de tests : filtre par trimestre, recherche, avancement et liste des tests. */
export function ListeTests({ tests, testActif, avancement, testeurs }: { tests: TestControle[]; testActif: string; avancement: AvancementCampagne; testeurs: Record<string, Testeur> }) {
  const tr = useT();
  const toast = useToast();
  const [periode, setPeriode] = useState<Trimestre | "tous">("T1");
  const [recherche, setRecherche] = useState("");

  const visibles = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return tests.filter((t) => {
      if (periode !== "tous" && t.trimestre !== periode) return false;
      if (!q) return true;
      const testeur = testeurs[t.testeurId]?.nom ?? "";
      return [t.code, t.titre, testeur].some((v) => v.toLowerCase().includes(q));
    });
  }, [tests, periode, recherche, testeurs]);

  return (
    <div className="flex flex-col gap-space-md rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
      <div className="flex items-center justify-between pb-space-sm">
        <div className="flex w-full items-center gap-1 rounded-lg bg-surface-container p-1" role="tablist" aria-label={tr("Période de la campagne")}>
          {PERIODES.map((p) => {
            const actif = p.valeur === periode;
            return (
              <button
                key={p.valeur}
                type="button"
                role="tab"
                aria-selected={actif}
                onClick={() => setPeriode(p.valeur)}
                className={cn(
                  "flex-1 rounded py-1 text-center font-caption text-caption",
                  actif ? "bg-surface-container-lowest font-bold text-primary shadow-xs" : "font-medium text-on-surface-variant transition-colors hover:text-on-surface",
                )}
              >
                {tr(p.libelle)}
              </button>
            );
          })}
        </div>
      </div>
      <div className="relative">
        <span className="material-symbols-outlined absolute top-2.5 left-2.5 text-icon-md text-on-surface-variant">search</span>
        <input
          className="h-9 w-full rounded-lg bg-surface pr-3 pl-9 font-body-sm text-body-sm text-on-surface placeholder:text-outline focus:bg-surface-bright focus:outline-hidden"
          placeholder={tr("Filtrer code, testeur, libellé...")}
          type="text"
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          aria-label={tr("Filtrer les tests")}
        />
      </div>
      <div className="flex flex-col gap-space-xs rounded-lg bg-surface-container-low p-space-md">
        <div className="flex items-center justify-between font-caption text-caption text-on-surface-variant">
          <span className="font-semibold text-primary">{tr(avancement.libelle)}</span>
          <span className="font-bold text-primary tabular">{tr("{pourcentage}% complété", { pourcentage: avancement.pourcentage })}</span>
        </div>
        <div className="flex h-2 w-full overflow-hidden rounded-full bg-surface-container-highest">
          {avancement.segments.map((s) => (
            <div key={s.libelle} className={cn("h-full", SEGMENT_CLASSES[s.ton])} style={{ width: `${s.pourcentage}%` }} title={tr(s.libelle)} />
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between pt-1 font-caption text-mini text-on-surface-variant">
          {avancement.segments.map((s) => (
            <span key={s.libelle} className={cn("flex items-center gap-1", s.ton === "error" && "font-semibold text-error")}>
              <span className={cn("h-2 w-2 rounded-full", SEGMENT_CLASSES[s.ton])} />
              {tr(s.legende)}
            </span>
          ))}
        </div>
      </div>
      <div className="mt-1 flex flex-col gap-space-sm">
        {visibles.length === 0 && (
          <p className="rounded-xl bg-surface-container-low p-space-md text-center font-caption text-caption text-on-surface-variant">{tr("Aucun test ne correspond à ces critères.")}</p>
        )}
        {visibles.map((t) => {
          const testeur = testeurs[t.testeurId];
          if (t.code === testActif) {
            return (
              <div key={t.code} aria-current="true" className="relative cursor-pointer overflow-hidden rounded-xl bg-surface-bright p-space-md shadow-md transition-all">
                <div className="absolute top-0 bottom-0 left-0 w-1.5 bg-primary-container" />
                <div className="flex items-start justify-between gap-space-sm pl-1">
                  <div className="flex min-w-0 flex-col">
                    <div className="flex items-center gap-2">
                      <span className="font-label-sm text-mini font-bold tracking-wider text-primary-container tabular">{t.code}</span>
                      <span className={cn("rounded px-1.5 py-0.5 text-tiny font-bold", STATUT_CLASSES[t.statut.ton])}>{tr(t.statut.libelle)}</span>
                    </div>
                    <h2 className="mt-1 line-clamp-2 font-label-md text-label-md font-bold text-on-surface">{tr(t.titre)}</h2>
                  </div>
                </div>
                <div className="mt-space-md flex items-center justify-between rounded-lg bg-surface-container-low/60 p-2 pt-space-sm pl-1">
                  <div className="flex items-center gap-2">
                    <div className={cn("flex h-6 w-6 items-center justify-center rounded-full font-caption text-tiny font-bold", AVATAR_CLASSES[t.avatarTon])}>{testeur?.initiales}</div>
                    <div className="flex flex-col">
                      <span className="font-caption text-mini font-medium text-on-surface">{testeur?.nom}</span>
                      <span className="font-caption text-tiny text-on-surface-variant">{t.echeance}</span>
                    </div>
                  </div>
                  {t.echantillon && (
                    <div className="text-right">
                      <span className="rounded-full bg-surface-container px-2 py-0.5 font-caption text-tiny font-semibold text-primary">{t.echantillon}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          }
          return (
            <button
              key={t.code}
              type="button"
              onClick={() => toast({ title: `Ouverture du test ${t.code}`, description: "La fiche d'exécution détaillée sera chargée depuis l'API.", tone: "info" })}
              className="cursor-pointer rounded-xl bg-surface-container-lowest p-space-md text-left shadow-xs transition-colors hover:bg-surface-container-low"
            >
              <div className="flex items-start justify-between gap-space-sm">
                <div className="flex min-w-0 flex-col">
                  <div className="flex items-center gap-2">
                    <span className="font-label-sm text-mini font-bold text-on-surface-variant tabular">{t.code}</span>
                    <span className={cn("rounded px-1.5 py-0.5 text-tiny font-bold", STATUT_CLASSES[t.statut.ton])}>{tr(t.statut.libelle)}</span>
                  </div>
                  <h3 className="mt-1 line-clamp-2 font-label-md text-body-md font-semibold text-on-surface">{tr(t.titre)}</h3>
                </div>
              </div>
              <div className="mt-space-sm flex items-center justify-between font-caption text-mini text-on-surface-variant">
                <div className="flex items-center gap-1.5">
                  <div className={cn("flex h-5 w-5 items-center justify-center rounded-full text-micro font-bold", AVATAR_CLASSES[t.avatarTon])}>{testeur?.initiales}</div>
                  <span>{testeur?.nom}</span>
                </div>
                <span className={cn(t.echeanceEnRetard && "font-medium text-error")}>{t.echeance}</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
