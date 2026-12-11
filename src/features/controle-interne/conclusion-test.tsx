"use client";

import { useState } from "react";
import { useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { CoteEfficacite, ExecutionTest } from "@/types/controle-interne";
import { useT } from "@/i18n/client";

const BADGE_CLASSES: Record<CoteEfficacite, string> = {
  efficace: "bg-success-tint text-success",
  partiel: "bg-warning-tint text-warning",
  inefficace: "bg-danger-tint text-danger",
};

/** Section 4 : cote d'efficacité (sélectionnable), synthèse, déficience rattachée et circuit de visas. */
export function ConclusionTest({ execution }: { execution: ExecutionTest }) {
  const t = useT();
  const toast = useToast();
  const { conclusion, deficience } = execution;
  const [cote, setCote] = useState<CoteEfficacite>(conclusion.retenue);
  const [visas, setVisas] = useState(execution.visas);
  const enAttente = visas.some((v) => !v.appose);

  function apposerVisa() {
    if (!enAttente) {
      toast({ title: t("Visa déjà apposé"), description: t("Le test est validé par l'ensemble des signataires."), tone: "info" });
      return;
    }
    setVisas((vs) => vs.map((v) => (v.appose ? v : { ...v, appose: true, statut: "Visa Apposé" })));
    toast({ title: t("Visa de conformité apposé"), description: t("{reference} · horodatage sécurisé WORM enregistré.", { reference: execution.reference }) });
  }

  return (
    <div className="flex flex-col gap-space-lg rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
      <div className="flex items-center gap-2">
        <span className="flex h-6 w-6 items-center justify-center rounded bg-primary font-caption text-small font-bold text-on-primary">4</span>
        <div>
          <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">{t("Conclusion d'efficacité du test")}</h3>
          <p className="font-caption text-caption text-on-surface-variant">{t("Sélectionnez la cote d'efficacité finale en conformité avec la grille COSO / BCEAO")}</p>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-space-md md:grid-cols-3" role="radiogroup" aria-label={t("Cote d'efficacité")}>
        {conclusion.options.map((o) => {
          const choisi = o.cote === cote;
          return (
            <button
              key={o.cote}
              type="button"
              role="radio"
              aria-checked={choisi}
              onClick={() => setCote(o.cote)}
              className={cn(
                "flex cursor-pointer flex-col justify-between rounded-xl p-space-lg text-left",
                choisi ? "relative overflow-hidden bg-surface-bright shadow-md" : "bg-surface-container-low transition-all hover:bg-surface-container",
              )}
            >
              {choisi && <div className="absolute top-0 bottom-0 left-0 w-2 bg-primary-container" />}
              <div className={cn("space-y-1", choisi && "pl-1")}>
                <div className="flex items-center justify-between">
                  <span className={cn("rounded px-2 py-0.5 text-mini font-bold", BADGE_CLASSES[o.cote])}>{o.badge}</span>
                  <span className={cn("flex h-4 w-4 items-center justify-center rounded-full", choisi ? "bg-primary-container" : "bg-surface-container-highest")}>
                    {choisi && <span className="material-symbols-outlined text-icon-2xs text-on-primary">check</span>}
                  </span>
                </div>
                <h4 className={cn("mt-2 font-label-md text-label-md font-bold", choisi ? "text-primary" : "text-on-surface")}>{t(o.titre)}</h4>
                <p className="font-caption text-mini leading-relaxed text-on-surface-variant">{t(o.description)}</p>
              </div>
              <span className={cn("mt-space-md font-caption text-tiny", choisi ? "pl-1 font-bold text-primary" : o.cote === "inefficace" ? "font-medium text-error" : "text-on-surface-variant")}>
                {choisi ? t("Sélectionné par le contrôleur") : o.pied}
              </span>
            </button>
          );
        })}
      </div>
      <div className="flex flex-col gap-space-xs">
        <div className="flex items-center justify-between font-label-sm text-label-sm font-semibold text-on-surface">
          <span>{t("Synthèse de l'évaluateur & Observations d'audit")}</span>
          <span className="font-caption text-caption font-normal text-on-surface-variant">{t("Saisie horodatée • Conforme audit trail")}</span>
        </div>
        <div className="rounded-lg bg-surface p-space-md font-body-sm text-body-sm leading-relaxed text-on-surface shadow-inner">{conclusion.synthese}</div>
      </div>
      <div className="flex items-start gap-space-md rounded-xl bg-surface-container p-space-md">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-tertiary-container text-on-tertiary">
          <span className="material-symbols-outlined text-icon-lg">warning</span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="font-label-sm text-label-sm font-bold text-primary">{t("1 Déficience rattachée : {code}", { code: deficience.code })}</span>
            <span className="rounded bg-tertiary-fixed px-1.5 font-caption text-tiny font-bold text-on-tertiary-fixed">{deficience.risque}</span>
          </div>
          <p className="mt-0.5 font-body-sm text-body-sm text-on-surface-variant">{t(deficience.description)}</p>
        </div>
        <button
          type="button"
          onClick={() => toast({ title: `Déficience ${deficience.code}`, description: deficience.description, tone: "info" })}
          className="shrink-0 font-label-sm text-label-sm font-semibold text-primary hover:underline"
        >
          {t("Consulter")}
        </button>
      </div>
      <div className="flex flex-col items-center justify-between gap-space-lg rounded-xl bg-surface-container-low p-space-lg md:flex-row">
        {visas.map((v, i) => (
          <div key={v.nom} className="contents">
            {i > 0 && <div className="hidden h-10 w-px bg-outline-variant/30 md:block" />}
            <div className="flex w-full items-center gap-space-md md:w-auto">
              <div
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-full font-label-md font-bold",
                  i === 0 ? "bg-primary-container text-on-primary" : "bg-surface-container-highest text-on-surface-variant",
                )}
              >
                {v.initiales}
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="font-label-sm text-label-sm font-bold text-on-surface">{v.nom}</span>
                  <span
                    className={cn("rounded px-1.5 font-caption text-tiny font-bold", v.appose ? "bg-secondary-fixed text-on-secondary-fixed" : "bg-surface-container-highest text-on-surface-variant")}
                  >
                    {v.statut}
                  </span>
                </div>
                <span className="font-caption text-caption text-on-surface-variant">{v.role}</span>
              </div>
            </div>
          </div>
        ))}
        <button
          type="button"
          onClick={apposerVisa}
          className="h-9 w-full rounded-lg bg-surface-container-lowest px-space-lg font-label-sm text-label-sm font-semibold text-on-surface shadow-xs transition-colors hover:bg-surface-bright md:w-auto"
        >
          {t("Apposer le visa de conformité")}
        </button>
      </div>
    </div>
  );
}
