"use client";

import { useState } from "react";
import { Icon, useToast } from "@/components/ui";
import { Recap, useConfirmation } from "@/features/commun/confirmation";
import type { EntitePerimetre } from "@/types/rapports";
import { useT } from "@/i18n/client";

const PASTILLES: Record<EntitePerimetre["pastille"], string> = {
  secondary: "bg-secondary",
  "primary-container": "bg-primary-container",
  "secondary-container": "bg-secondary-container",
};

/** Périmètre de consolidation : entités retirables/réajoutables, période et comparaison N-1. */
export function PerimetreConsolidation({
  entites,
  synchronisation,
  periode,
  comparaison,
  variationGlobale,
}: {
  entites: EntitePerimetre[];
  synchronisation: string;
  periode: string;
  comparaison: string;
  variationGlobale: string;
}) {
  const t = useT();
  const [consolidation, setConsolidation] = useState(true);
  const [retirees, setRetirees] = useState<string[]>([]);
  const [comparer, setComparer] = useState(true);
  const toast = useToast();
  const { confirmer, fenetre } = useConfirmation();
  const actives = entites.filter((e) => !retirees.includes(e.id));

  const ajouter = () => {
    const [suivante] = retirees;
    if (!suivante) {
      toast({
        title: t("Toutes les entités du Groupe sont déjà dans le périmètre"),
        tone: "info",
      });
      return;
    }
    setRetirees((l) => l.slice(1));
    toast({
      title: t("{entite} ajoutée au périmètre", { entite: t(entites.find((e) => e.id === suivante)?.libelle ?? "") }),
    });
  };

  return (
    <section className="space-y-space-md rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
      <div className="flex flex-col justify-between gap-space-md lg:flex-row lg:items-center">
        <div className="flex items-center gap-space-md">
          <span className="flex items-center gap-1.5 text-label-md font-bold text-primary">
            <Icon
              name="apartment"
              size="lg"
              className="text-primary-container"
            />
            {t("Périmètre de Consolidation :")}
          </span>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-surface-container px-2.5 py-1 text-body-sm font-medium text-on-surface select-none">
            <input
              type="checkbox"
              className="peer sr-only"
              checked={consolidation}
              onChange={(e) => setConsolidation(e.target.checked)}
            />
            <div className="relative h-4 w-8 rounded-full bg-outline-variant peer-checked:bg-primary-container peer-focus:outline-hidden after:absolute after:top-0.5 after:left-0.5 after:h-3 after:w-3.5 after:rounded-full after:bg-surface-container-lowest after:transition-all after:content-[''] peer-checked:after:translate-x-full" />
            <span className="text-caption font-semibold text-primary">
              {consolidation
                ? t("Consolidation Groupe active ({length} entités)", {
                    length: actives.length,
                  })
                : t("Consolidation Groupe désactivée")}
            </span>
          </label>
        </div>
        <div className="flex items-center gap-space-sm text-caption text-outline">
          <span className="h-2 w-2 animate-pulse rounded-full bg-secondary" />
          <span>
            {t("Données synchronisées en temps réel ({synchronisation})", {
              synchronisation,
            })}
          </span>
          <button
            type="button"
            title={t("Rafraîchir les flux")}
            aria-label={t("Rafraîchir les flux")}
            onClick={() =>
              confirmer({
                titre: "Rafraîchir les flux des filiales",
                description:
                  "Les données des entités sont relues ; les chiffres de l’aperçu peuvent changer.",
                icone: "sync",
                envoi: "Rafraîchir",
                toast: "Flux des filiales rafraîchis",
                detail: t("Les données des {n} entités sont à jour.", { n: entites.length }),
              })
            }
            className="flex items-center rounded p-1 text-primary transition-colors hover:bg-surface-container"
          >
            <Icon name="sync" size="sm" />
          </button>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {actives.map((e) => (
          <div
            key={e.id}
            className="inline-flex items-center gap-2 rounded-full bg-surface-container px-3 py-1 text-body-sm text-on-surface"
          >
            <span className={`h-2 w-2 rounded-full ${PASTILLES[e.pastille]}`} />
            <span className="font-medium">{t(e.libelle)}</span>
            <span className="text-tiny font-bold text-outline uppercase">
              {e.juridiction}
            </span>
            <button
              type="button"
              aria-label={t("Retirer {libelle} du périmètre", {
                libelle: e.libelle,
              })}
              onClick={() => setRetirees((l) => [...l, e.id])}
              className="ml-1 flex items-center text-outline hover:text-error"
            >
              <Icon name="close" size="xs" />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={ajouter}
          className="inline-flex items-center gap-1 rounded-full bg-surface-container-low px-3 py-1 text-caption font-medium text-primary transition-colors hover:bg-surface-container"
        >
          <Icon name="add" size="sm" />
          <span>{t("Ajouter une entité")}</span>
        </button>
      </div>
      <div className="h-px bg-surface-container" />
      <div className="flex flex-col justify-between gap-space-md pt-1 md:flex-row md:items-center">
        <div className="flex flex-wrap items-center gap-space-md text-body-sm">
          <div className="flex items-center gap-2">
            <span className="font-medium text-outline">
              {t("Période sous revue :")}
            </span>
            <span className="rounded bg-surface-container px-2 py-0.5 font-bold text-on-surface tabular">
              {periode}
            </span>
          </div>
          <label className="flex cursor-pointer items-center gap-2 text-on-surface-variant">
            <input
              type="checkbox"
              checked={comparer}
              onChange={(e) => setComparer(e.target.checked)}
              className="h-4 w-4 rounded accent-primary-container focus:ring-0"
            />
            <span>
              {t("Comparer avec l'exercice précédent :")}{" "}
              <strong>{comparaison}</strong>
            </span>
          </label>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {comparer && (
            <span className="inline-flex items-center gap-1 rounded bg-secondary-container/40 px-2 py-0.5 text-label-sm font-bold text-secondary tabular">
              <Icon name="trending_up" size="sm" />
              {variationGlobale}
            </span>
          )}
          <button
            type="button"
            onClick={() =>
              confirmer({
                titre: "Actualiser l’aperçu",
                description: "L’aperçu est recalculé sur le périmètre choisi.",
                icone: "refresh",
                envoi: "Actualiser",
                toast: "Aperçu actualisé",
                detail: t("{n} entités consolidées sur l'exercice 2026.", { n: actives.length }),
                recapitulatif: (
                  <Recap
                    lignes={[
                      ["Entités", actives.map((e) => e.libelle).join(", ")],
                    ]}
                  />
                ),
              })
            }
            className="rounded-lg bg-surface-container px-space-md py-1.5 text-label-sm font-medium text-primary transition-colors hover:bg-surface-variant"
          >
            {t("Actualiser l'aperçu")}
          </button>
        </div>
      </div>
      {fenetre}
    </section>
  );
}
