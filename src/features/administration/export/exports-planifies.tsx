"use client";

import { useState } from "react";
import { ToastButton, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { ExportPlanifie, FormatExport, PerimetreExport } from "@/types/administration-export";
import { Bascule, BOUTON, BOUTON_ICONE, EnTeteSection, ETIQUETTE, SECTION, TITRE_CARTE } from "./commun";
import { useT } from "@/i18n/client";

type Props = {
  planifies: ExportPlanifie[];
  formats: Pick<FormatExport, "id" | "libelle">[];
  perimetres: Pick<PerimetreExport, "id" | "libelleCourt">[];
  nombreEntites: number;
};

/** Exports planifiés vers des destinations SFTP chiffrées, activables individuellement. */
export function ExportsPlanifies({ planifies, formats, perimetres, nombreEntites }: Props) {
  const t = useT();
  const toast = useToast();
  const [actifs, setActifs] = useState<Record<string, boolean>>(() => Object.fromEntries(planifies.map((p) => [p.id, p.actif])));
  const nombreActifs = planifies.filter((p) => actifs[p.id]).length;

  const basculer = (p: ExportPlanifie, valeur: boolean) => {
    setActifs((a) => ({ ...a, [p.id]: valeur }));
    if (!valeur) {
      toast({ title: `${p.id} suspendu`, description: t("« {libelle} » ne sera plus exécuté jusqu'à sa réactivation.", { libelle: p.libelle }), tone: "warning" });
    } else if (p.note) {
      toast({
        title: t("{id} réactivé", { id: p.id }),
        description: t("Prochaine exécution le {prochaineExecution}. La clé OpenPGP du coffre doit être renouvelée avant cette date.", { prochaineExecution: p.prochaineExecution }),
        tone: "warning",
      });
    } else {
      toast({ title: t("{id} réactivé", { id: p.id }), description: t("Prochaine exécution le {prochaineExecution}.", { prochaineExecution: p.prochaineExecution }) });
    }
  };

  return (
    <section className={SECTION}>
      <EnTeteSection
        icone="event_repeat"
        titre={t("Exports planifiés")}
        badges={
          <span className={cn(ETIQUETTE, "bg-secondary-fixed text-on-secondary-fixed-variant tabular")}>
            {nombreActifs}/{planifies.length} actifs
          </span>
        }
        description={t("Dépôts automatiques sur SFTP (clé SSH Ed25519), fichiers chiffrés OpenPGP pour le destinataire.")}
      />
      <ul className="flex flex-col gap-space-sm">
        {planifies.map((p) => {
          const actif = actifs[p.id];
          const perimetre = p.perimetres.length === perimetres.length ? "Complet" : p.perimetres.map((id) => perimetres.find((x) => x.id === id)?.libelleCourt).join(" · ");
          return (
            <li
              key={p.id}
              className={cn("flex flex-col gap-space-sm rounded-lg border p-space-md transition-colors", actif ? "border-outline-variant/60" : "border-outline-variant/40 bg-surface-container-low/50")}
            >
              <div className="flex items-start justify-between gap-space-md">
                <div className="flex min-w-0 flex-col gap-0.5">
                  <div className="flex flex-wrap items-center gap-x-space-sm gap-y-0.5">
                    <span className="font-mono text-caption font-semibold text-primary-container">{p.id}</span>
                    <span className={cn(TITRE_CARTE, !actif && "text-on-surface-variant")}>{t(p.libelle)}</span>
                  </div>
                  <span className="font-caption text-caption text-on-surface-variant">
                    {p.frequence} · {perimetre} · {t(formats.find((f) => f.id === p.format)?.libelle)} ·{" "}
                    {p.entites.length === nombreEntites ? t("toutes entités") : t("{length} entité{v2}", { length: p.entites.length, v2: p.entites.length > 1 ? "s" : "" })}
                  </span>
                </div>
                <Bascule id={`planif-${p.id}`} label={t("Activer {libelle}", { libelle: p.libelle })} checked={actif} onChange={(v) => basculer(p, v)} />
              </div>
              <div className="flex min-w-0 items-center gap-1.5 rounded border border-outline-variant/40 bg-surface-container-low/60 px-space-sm py-1">
                <span className="material-symbols-outlined text-icon-sm text-primary-container">lock</span>
                <span className="min-w-0 truncate font-mono text-caption text-on-surface" title={p.destination}>
                  {p.destination}
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-x-space-md gap-y-1 font-caption text-caption text-on-surface-variant">
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-icon-xs">key</span>
                  {p.chiffrement}
                </span>
                <span className="flex items-center gap-space-sm">
                  <span className={cn("flex items-center gap-1", p.derniereExecution.resultat === "echec" ? "text-error" : "text-secondary")}>
                    <span className="material-symbols-outlined text-icon-xs">{p.derniereExecution.resultat === "echec" ? "error" : "check_circle"}</span>
                    <span className="tabular">{p.derniereExecution.date}</span>
                  </span>
                  <span className="tabular">{actif ? t("Prochaine : {prochaineExecution}", { prochaineExecution: p.prochaineExecution }) : t("Suspendu")}</span>
                  <ToastButton
                    toast={t("Exécution immédiate de {id}", { id: p.id })}
                    toastDescription={t("Dépôt vers {v1} dans quelques minutes.", { v1: p.destination.replace(/^sftp:\/\//, "").split("/")[0] })}
                    toastTone="info"
                    disabled={!actif}
                    aria-label={t("Exécuter {id} maintenant", { id: p.id })}
                    title={t("Exécuter maintenant")}
                    className={cn(BOUTON_ICONE, "h-7 w-7 disabled:cursor-not-allowed disabled:opacity-40")}
                  >
                    <span className="material-symbols-outlined text-icon-sm">play_arrow</span>
                  </ToastButton>
                </span>
              </div>
              {p.note && !actif && (
                <p className="flex items-start gap-1 font-caption text-caption font-medium text-tertiary">
                  <span className="material-symbols-outlined text-icon-xs">info</span>
                  {t(p.note)}
                </p>
              )}
            </li>
          );
        })}
      </ul>
      <ToastButton
        toast={t("Nouvelle planification")}
        toastDescription={t("Choisissez périmètres, fréquence et destination SFTP ; la clé publique du destinataire sera vérifiée avant activation.")}
        toastTone="info"
        className={cn(BOUTON, "self-start")}
      >
        <span className="material-symbols-outlined text-icon-md text-primary-container">add</span>
        {t("Planifier un export")}
      </ToastButton>
    </section>
  );
}
