"use client";

import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/cn";
import type { ControleInterneApi, RecommandationApi } from "@/lib/api/controle-interne-reel";
import { Op } from "@/features/commun/operation-champs";
import { Vide } from "@/features/commun/blocs-module";
import { BOUTON_SECONDAIRE } from "@/features/risques/vue-commune";
import { CARTE_G, PremiersPas, PucesFiltre, TITRE_G } from "@/features/gouvernance/elements-api";
import * as A from "./actions-controle";
import { useT } from "@/i18n/client";

type Filtre = "" | "accepted" | "adapted" | "refused";
const DECISIONS = {
  accepted: { libelle: "Acceptée", icone: "check", classe: "bg-success-tint text-success", barre: "bg-success" },
  adapted: { libelle: "Adaptée", icone: "edit", classe: "bg-warning-tint text-warning", barre: "bg-warning" },
  refused: { libelle: "Refusée", icone: "close", classe: "bg-danger-tint text-danger", barre: "bg-danger" },
} as const;

/** Bouton du bandeau : les packs réglementaires, d’où viennent les recommandations. */
export function ActionsRecommandations() {
  const t = useT();
  return (
    <Link href="/packs" className={BOUTON_SECONDAIRE}>
      <span className="material-symbols-outlined text-icon-md">inventory_2</span>
      {t("Voir les packs")}
    </Link>
  );
}

function Decider({ r, entiteId }: { r: RecommandationApi; entiteId: string }) {
  const caches = { entityId: entiteId, obligationKey: r.obligationKey, controlKey: r.controlKey };
  return (
    <div className="flex shrink-0 flex-row gap-space-xs sm:w-40 sm:flex-col">
      <Op
        op="reco-accepter"
        titre="Accepter la recommandation"
        bouton="Accepter"
        icone="check"
        principal
        description="Le contrôle recommandé rejoint la bibliothèque tel quel."
        envoi="Accepter"
        action={A.deciderRecommandation}
        caches={{ ...caches, decision: "accepted" }}
      />
      <Op
        op="reco-adapter"
        titre="Adapter la recommandation"
        bouton="Adapter"
        icone="edit"
        description="Le contrôle rejoint la bibliothèque avec l’intitulé que vous fixez."
        envoi="Adapter"
        action={A.deciderRecommandation}
        caches={{ ...caches, decision: "adapted" }}
        champs={[
          { nom: "title", label: "Intitulé adapté", requis: true, defaut: r.titre },
          { nom: "reason", label: "Motif", type: "zone", requis: true, motif: true },
        ]}
      />
      <Op
        op="reco-refuser"
        titre="Refuser la recommandation"
        bouton="Refuser"
        icone="close"
        description="Aucun contrôle n’est créé ; la décision et son motif sont tracés."
        envoi="Refuser"
        action={A.deciderRecommandation}
        caches={{ ...caches, decision: "refused" }}
        champs={[{ nom: "reason", label: "Motif", type: "zone", requis: true, motif: true }]}
      />
    </div>
  );
}

export function RecommandationsApi({ donnees }: { donnees: ControleInterneApi }) {
  const t = useT();
  const { recommandations, entiteId } = donnees;
  const [filtre, setFiltre] = useState<Filtre>("");
  const compte = (d: Filtre) => recommandations.filter((r) => r.decision === d).length;

  if (!recommandations.length)
    return (
      <PremiersPas
        icone="recommend"
        titre="Aucune recommandation pour cette entité"
        texte="Les packs réglementaires activés pour l’entité proposent des contrôles pour leurs obligations. Activez un pack pour recevoir ses recommandations."
        etapes={[
          ["Activer un pack", "Depuis Packs réglementaires."],
          ["Examiner", "Un contrôle proposé par obligation."],
          ["Décider", "Accepter, adapter ou refuser."],
          ["Retrouver", "Dans la bibliothèque des contrôles."],
        ]}
        action={<ActionsRecommandations />}
      />
    );

  const visibles = recommandations.filter((r) => r.decision === filtre);
  const packs = [...new Set(recommandations.map((r) => r.pack || "–"))].map((p) => ({
    p,
    aDecider: recommandations.filter((r) => (r.pack || "–") === p && !r.decision).length,
    total: recommandations.filter((r) => (r.pack || "–") === p).length,
  }));
  const repartition: { cle: Filtre; libelle: string; barre: string }[] = [
    { cle: "accepted", libelle: "Acceptées", barre: DECISIONS.accepted.barre },
    { cle: "adapted", libelle: "Adaptées", barre: DECISIONS.adapted.barre },
    { cle: "refused", libelle: "Refusées", barre: DECISIONS.refused.barre },
    { cle: "", libelle: "À décider", barre: "bg-outline-variant" },
  ];

  return (
    <div className="grid items-start gap-space-lg xl:grid-cols-[minmax(0,1fr)_360px]">
      <div className="flex flex-col gap-space-md">
        <PucesFiltre<Filtre>
          label={t("Filtrer les recommandations")}
          actif={filtre}
          choisir={setFiltre}
          options={[
            { id: "", libelle: "À décider", n: compte("") },
            { id: "accepted", libelle: "Acceptées", n: compte("accepted") },
            { id: "adapted", libelle: "Adaptées", n: compte("adapted") },
            { id: "refused", libelle: "Refusées", n: compte("refused") },
          ]}
        />
        {visibles.length ? (
          visibles.map((r) => {
            const d = r.decision ? DECISIONS[r.decision] : null;
            return (
              <article key={`${r.obligationKey}-${r.controlKey}`} className={cn(CARTE_G, "flex flex-col gap-space-md p-space-lg sm:flex-row")}>
                <span className={cn("hidden w-1 shrink-0 rounded-full sm:block", d ? d.barre : "bg-info")} />
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-1.5 text-label-sm text-on-surface-variant">
                    <span className="material-symbols-outlined text-icon-sm">inventory_2</span>
                    {r.pack || t("Pack")}
                    <span>·</span>
                    <span className="tabular">{r.obligationKey}</span>
                    {r.obligation && <span>· {r.obligation}</span>}
                  </p>
                  <h3 className="mt-space-xs text-body-lg font-semibold text-ink">{r.titre || r.controlKey}</h3>
                  {r.description && <p className="mt-0.5 text-body-sm text-on-surface-variant">{r.description}</p>}
                  <p className="tabular mt-space-xs text-label-sm text-on-surface-variant">{t("Contrôle proposé : {k}", { k: r.controlKey })}</p>
                  {r.motif && <p className="mt-space-xs text-label-sm italic text-on-surface-variant">{t("Motif : {m}", { m: r.motif })}</p>}
                </div>
                {d ? (
                  <span className={cn("inline-flex h-fit items-center gap-1 self-start rounded-full px-2.5 py-0.5 text-label-sm font-semibold", d.classe)}>
                    <span className="material-symbols-outlined text-regular">{d.icone}</span>
                    {t(d.libelle)}
                  </span>
                ) : (
                  <Decider r={r} entiteId={entiteId} />
                )}
              </article>
            );
          })
        ) : (
          <Vide>{t("Aucune recommandation dans cette catégorie.")}</Vide>
        )}
      </div>

      <aside className="flex flex-col gap-space-lg">
        <section className={cn(CARTE_G, "p-space-lg")}>
          <h2 className={TITRE_G}>{t("Avancement des décisions")}</h2>
          <div className="mt-space-md flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-surface-container-high">
            {repartition.map((x) => {
              const n = compte(x.cle);
              return n ? <span key={x.libelle} className={x.barre} style={{ width: `${(n / recommandations.length) * 100}%` }} /> : null;
            })}
          </div>
          <ul className="mt-space-md flex flex-col gap-space-xs">
            {repartition.map((x) => (
              <li key={x.libelle} className="flex items-center gap-space-sm text-body-sm">
                <span className={cn("h-2 w-2 rounded-full", x.barre)} />
                <span className="flex-1">{t(x.libelle)}</span>
                <span className="tabular font-semibold">{compte(x.cle)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-space-md border-t border-line pt-space-md text-label-sm text-on-surface-variant">
            {t("Un contrôle accepté ou adapté rejoint la bibliothèque. Aucun contrôle n’est activé sans décision humaine.")}
          </p>
        </section>
        <section className={cn(CARTE_G, "p-space-lg")}>
          <h2 className={TITRE_G}>{t("Packs à l’origine des recommandations")}</h2>
          <ul className="mt-space-sm flex flex-col divide-y divide-line/60">
            {packs.map((p) => (
              <li key={p.p} className="flex items-center gap-space-sm py-space-sm">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-info-tint text-info">
                  <span className="material-symbols-outlined text-icon-sm">inventory_2</span>
                </span>
                <span className="tabular min-w-0 flex-1 truncate text-body-sm font-semibold text-ink">{p.p}</span>
                <span className={cn("rounded-full px-2 py-0.5 text-label-sm font-semibold", p.aDecider ? "bg-warning-tint text-warning" : "bg-success-tint text-success")}>
                  {p.aDecider ? t("{n} à décider", { n: p.aDecider }) : t("Tout décidé")}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </aside>
    </div>
  );
}
