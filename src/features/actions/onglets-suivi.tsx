"use client";

import { useState } from "react";
import { Avatar } from "@/components/ui";
import {
  CARTE,
  Action,
  Cellule,
  Chronologie,
  Encadre,
  Lab,
  ListeDetail,
  PanneauDetail,
  Pastille,
  Ref,
  TableSuivi,
} from "@/features/commun/elements-suivi";
import { PucesFiltre } from "@/features/gouvernance/elements-api";
import { cn } from "@/lib/cn";
import type { ActionSuivie, StatutSuivi, SuiviActions } from "@/types/actions";
import { useT } from "@/i18n/client";

/* ------------------------------------------------------------ Reports demandés */

export function ReportsDemandes({ donnees }: { donnees: SuiviActions }) {
  const t = useT();
  return (
    <ListeDetail
      detail={
        <PanneauDetail label="Règles de report">
          <Lab>Règles de report</Lab>
          <ul className="flex flex-col gap-space-sm text-body-sm text-on-surface">
            <li className="flex gap-space-sm">
              <span className="material-symbols-outlined text-icon-md text-forest">
                looks_one
              </span>
              {t("Un premier report est décidé par le valideur de l’action.")}
            </li>
            <li className="flex gap-space-sm">
              <span className="material-symbols-outlined text-icon-md text-warning">
                looks_two
              </span>
              {t("Un deuxième report remonte au directeur du domaine.")}
            </li>
            <li className="flex gap-space-sm">
              <span className="material-symbols-outlined text-icon-md text-danger">
                gavel
              </span>
              {t(
                "Une échéance fixée par un régulateur ne se reporte qu’avec sa décision écrite, jointe à la demande.",
              )}
            </li>
          </ul>
          <Encadre icone="history" ton="neutre">
            {t(
              "Chaque décision est tracée dans l’historique de l’action, avec l’ancienne et la nouvelle échéance.",
            )}
          </Encadre>
        </PanneauDetail>
      }
    >
      {donnees.reports.length === 0 ? (
        <p
          className={cn(
            CARTE,
            "px-space-lg py-space-xl text-center text-body-sm text-on-surface-variant",
          )}
        >
          {t("Aucune demande de report en attente.")}
        </p>
      ) : (
        donnees.reports.map((r) => (
          <article
            key={r.id}
            className={cn(CARTE, "flex flex-col gap-space-md p-space-lg")}
          >
            <header className="flex flex-wrap items-start justify-between gap-space-sm">
              <div className="flex min-w-0 flex-col gap-1">
                <span className="flex flex-wrap items-center gap-space-xs">
                  <Ref>{r.id}</Ref>
                  <Pastille ton={r.rang > 1 ? "warning" : "muted"}>
                    {r.rang > 1
                      ? t("{rang}e report", { rang: r.rang })
                      : t("1er report")}
                  </Pastille>
                  {r.reglementaire && (
                    <Pastille ton="danger-soft">
                      Échéance réglementaire
                    </Pastille>
                  )}
                </span>
                <h2 className="text-body-lg font-semibold text-ink">
                  {t(r.titre)}
                </h2>
                <p className="text-label-sm text-on-surface-variant">
                  {t("Demandé par {qui} le {quand}", {
                    qui: r.demandeur,
                    quand: r.demandeLe,
                  })}
                </p>
              </div>
              <div className="flex items-center gap-space-sm rounded-xl bg-surface-container-low px-space-md py-space-sm text-body-sm tabular">
                <span className="text-on-surface-variant line-through">
                  {r.echeanceActuelle}
                </span>
                <span className="material-symbols-outlined text-icon-md text-outline">
                  arrow_forward
                </span>
                <span className="font-semibold text-ink">
                  {r.echeanceDemandee}
                </span>
                <Pastille ton="warning">{t(r.ecart)}</Pastille>
              </div>
            </header>
            <p className="text-body-sm text-on-surface">
              <span className="font-semibold">{t("Motif :")}</span> {t(r.motif)}
            </p>
            <p className="flex items-center gap-1.5 text-label-sm text-on-surface-variant">
              <span className="material-symbols-outlined text-icon-sm">
                link
              </span>
              {t(r.impact)}
            </p>
            <footer className="flex flex-wrap justify-end gap-space-sm border-t border-line pt-space-md">
              <Action
                icone="close"
                toast="Report refusé"
                detail="Le demandeur est prévenu ; l’échéance actuelle reste en vigueur."
                ton="warning"
              >
                Refuser
              </Action>
              <Action
                variante="principal"
                icone="check"
                toast="Report approuvé"
                detail="La nouvelle échéance est enregistrée dans l’historique de l’action."
              >
                Approuver
              </Action>
            </footer>
          </article>
        ))
      )}
    </ListeDetail>
  );
}

/* -------------------------------------------------------------- Suivies par moi */

const STATUTS: Record<
  StatutSuivi,
  { libelle: string; ton: "info" | "danger-soft" | "warning" | "muted" }
> = {
  "en-cours": { libelle: "En cours", ton: "info" },
  "en-retard": { libelle: "En retard", ton: "danger-soft" },
  "sans-responsable": { libelle: "Sans responsable", ton: "warning" },
  "a-demarrer": { libelle: "À démarrer", ton: "muted" },
};

type Filtre = "toutes" | "miennes" | "en-retard" | "sans-responsable";

export function ActionsSuivies({ donnees }: { donnees: SuiviActions }) {
  const t = useT();
  const [filtre, setFiltre] = useState<Filtre>("toutes");
  const garder = (a: ActionSuivie) =>
    filtre === "toutes" ||
    (filtre === "miennes" ? a.creeeParMoi : a.statut === filtre);
  const liste = donnees.suivies.filter(garder);
  const n = (f: Filtre) =>
    donnees.suivies.filter(
      (a) =>
        f === "toutes" || (f === "miennes" ? a.creeeParMoi : a.statut === f),
    ).length;
  const tonRelance = {
    normal: "fait",
    attention: "en-cours",
    escalade: "alerte",
  } as const;
  return (
    <ListeDetail
      detail={
        <PanneauDetail label="Relances automatiques">
          <div>
            <Lab>Relances automatiques</Lab>
            <p className="mt-1 text-label-sm text-on-surface-variant">
              {t("Envoyées sans action de votre part, selon l’échéance.")}
            </p>
          </div>
          <Chronologie
            etapes={donnees.relances.map((r) => ({
              titre: r.quand,
              detail: r.quoi,
              etat: tonRelance[r.ton],
              icone: r.ton === "escalade" ? "priority_high" : "notifications",
            }))}
          />
          {donnees.orpheline && (
            <div className="flex flex-col gap-space-sm rounded-xl border border-warning/30 bg-warning-tint p-space-md">
              <p className="flex items-center gap-1.5 text-label-sm font-semibold text-warning">
                <span className="material-symbols-outlined text-icon-md">
                  person_off
                </span>
                {t("Action orpheline")}
              </p>
              <p className="text-body-sm text-on-surface">
                <span className="font-mono">{donnees.orpheline.id}</span> ·{" "}
                {t(donnees.orpheline.motif)}
              </p>
              <Action
                variante="principal"
                icone="person_add"
                toast="Action réaffectée"
                detail="Le nouveau responsable est prévenu et reprend l’historique de l’action."
              >
                Réaffecter
              </Action>
            </div>
          )}
        </PanneauDetail>
      }
    >
      <PucesFiltre
        label={t("Filtrer les actions suivies")}
        actif={filtre}
        choisir={setFiltre}
        options={[
          { id: "toutes", libelle: "Toutes", n: n("toutes") },
          { id: "miennes", libelle: "Créées par moi", n: n("miennes") },
          { id: "en-retard", libelle: "En retard", n: n("en-retard") },
          {
            id: "sans-responsable",
            libelle: "Sans responsable",
            n: n("sans-responsable"),
          },
        ]}
      />
      <TableSuivi
        titre="Actions que je suis"
        colonnes={[
          { libelle: "Action" },
          { libelle: "Responsable" },
          { libelle: "Échéance" },
          { libelle: "Statut" },
          { libelle: "Dernière relance" },
        ]}
        vide="Aucune action ne correspond à ce filtre."
        lignes={liste.map((a) => ({
          cle: a.id,
          alerte: a.statut === "en-retard",
          cellules: [
            <Cellule key="a" reference={a.id} titre={a.titre} />,
            a.responsable ? (
              <span key="r" className="flex items-center gap-space-xs">
                <Avatar
                  initiales={a.responsable
                    .split(" ")
                    .map((m) => m[0])
                    .join("")
                    .slice(0, 2)}
                  size="sm"
                />
                {a.responsable}
              </span>
            ) : (
              <span key="r" className="text-on-surface-variant italic">
                {t("À désigner")}
              </span>
            ),
            <span
              key="e"
              className={cn(
                "tabular",
                a.statut === "en-retard" && "font-semibold text-danger",
              )}
            >
              {a.echeance}
            </span>,
            <Pastille key="s" ton={STATUTS[a.statut].ton}>
              {STATUTS[a.statut].libelle}
            </Pastille>,
            <span key="d" className="text-label-sm text-on-surface-variant">
              {t(a.derniereRelance)}
            </span>,
          ],
        }))}
      />
    </ListeDetail>
  );
}
