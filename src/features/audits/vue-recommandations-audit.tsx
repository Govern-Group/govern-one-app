"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import type { AuditApi, RecommandationAudit } from "@/lib/api/audit-reel";
import { Op, optionsPersonnes } from "@/features/commun/operation-champs";
import { Barre, Indicateur, PremiersPas, PucesFiltre } from "@/features/gouvernance/elements-api";
import { CarteAnneau, Recherche } from "@/features/controle-interne/elements-ci";
import { Avatar, ecart, grave, jourFr, ORDRE_GRAVITE, PastilleGravite } from "./elements-audit";
import { operationAudit } from "./actions-audit";
import { useT } from "@/i18n/client";

type Filtre = "ouvertes" | "retard" | "graves" | "closes";
type Colonne = "sans-action" | "en-cours" | "a-verifier" | "closes";
const COLONNES: { id: Colonne; libelle: string; aide: string; point: string }[] = [
  { id: "sans-action", libelle: "Sans action", aide: "Aucune action rattachée", point: "bg-outline-variant" },
  { id: "en-cours", libelle: "En cours", aide: "Statut tiré des actions liées", point: "bg-info" },
  { id: "a-verifier", libelle: "À vérifier", aide: "Actions terminées, preuve à examiner", point: "bg-warning" },
  { id: "closes", libelle: "Clôturées", aide: "Vérifiées efficaces par l’audit", point: "bg-success" },
];
const close = (r: RecommandationAudit) => r.statut === "closed";
const colonne = (r: RecommandationAudit): Colonne =>
  close(r) ? "closes" : r.statut === "to-verify" || (r.actions > 0 && r.actionsTerminees >= r.actions) ? "a-verifier" : r.actions ? "en-cours" : "sans-action";

/** Rattacher une action de mise en œuvre : par l’audité ou l’équipe, après émission du rapport. */
function RattacherAction({ r, donnees, principal }: { r: RecommandationAudit; donnees: AuditApi; principal?: boolean }) {
  return (
    <Op
      op="reco-action"
      titre="Rattacher une action de mise en œuvre"
      bouton={principal ? "Rattacher une action" : "Action"}
      icone="add_link"
      petit
      principal={principal}
      envoi="Rattacher l’action"
      action={operationAudit}
      caches={{ id: r.id }}
      champs={[
        { nom: "title", label: "Action", requis: true },
        { nom: "ownerId", label: "Responsable", type: "choix", options: optionsPersonnes(donnees.personnes), requis: true, demi: true },
        { nom: "dueDate", label: "Échéance", type: "date", requis: true, demi: true },
      ]}
    />
  );
}

function Verifier({ r }: { r: RecommandationAudit }) {
  return (
    <Op
      op="reco-verifier"
      titre="Vérifier la mise en œuvre"
      bouton="Vérifier la mise en œuvre"
      icone="fact_check"
      petit
      principal
      description="Par l’audit, jamais par l’audité ni un responsable d’action."
      envoi="Enregistrer la vérification"
      action={operationAudit}
      caches={{ id: r.id }}
      champs={[
        {
          nom: "effective",
          label: "Conclusion",
          type: "cartes",
          requis: true,
          options: [
            { value: "true", label: "Efficace", description: "La recommandation est clôturée.", icone: "verified" },
            { value: "false", label: "Insuffisante", description: "La recommandation est relancée.", icone: "replay" },
          ],
        },
        { nom: "comment", label: "Commentaire", type: "zone", motif: true, requis: true },
        { nom: "evidenceIds", label: "Preuves", aide: "Identifiants séparés par des virgules." },
      ]}
    />
  );
}

export function RecommandationsAuditApi({ donnees }: { donnees: AuditApi }) {
  const t = useT();
  const { recommandations, aujourdhui } = donnees;
  const [filtre, setFiltre] = useState<Filtre>("ouvertes");
  const [q, setQ] = useState("");

  if (!recommandations.length)
    return (
      <PremiersPas
        icone="task_alt"
        titre="Aucune recommandation à suivre"
        texte="Les recommandations apparaissent à l’émission du rapport. Leur statut suit les actions rattachées ; l’audit vérifie la mise en œuvre."
        etapes={[
          ["Émettre le rapport", "Les constats deviennent suivis."],
          ["Rattacher des actions", "Par l’audité ou l’équipe."],
          ["Mettre en œuvre", "Suivi dans Mes actions."],
          ["Vérifier", "Efficace : clôturée."],
        ]}
      />
    );

  const retard = (r: RecommandationAudit) => !close(r) && (r.statut === "overdue" || (!!r.echeance && ecart(r.echeance, aujourdhui) < 0));
  const ouvertes = recommandations.filter((r) => !close(r));
  const m = q.trim().toLowerCase();
  const visibles = recommandations
    .filter((r) => {
      if (filtre === "ouvertes" && close(r)) return false;
      if (filtre === "retard" && !retard(r)) return false;
      if (filtre === "graves" && (close(r) || !grave(r.gravite))) return false;
      if (filtre === "closes" && !close(r)) return false;
      return !m || [r.titre, r.reference, r.mission, r.audite].some((v) => v.toLowerCase().includes(m));
    })
    .sort((a, b) => ORDRE_GRAVITE.indexOf(a.gravite) - ORDRE_GRAVITE.indexOf(b.gravite));
  const colonnes = filtre === "closes" ? COLONNES.filter((c) => c.id === "closes") : COLONNES.filter((c) => c.id !== "closes");

  return (
    <>
      <div className="grid gap-space-md sm:grid-cols-2 xl:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <CarteAnneau
          pct={(recommandations.filter(close).length / recommandations.length) * 100}
          titre="Mises en œuvre vérifiées"
          detail={t("{a} sur {b}", { a: recommandations.filter(close).length, b: recommandations.length })}
        />
        <Indicateur icone="schedule" valeur={recommandations.filter(retard).length} libelle="En retard" ton="danger" />
        <Indicateur icone="fact_check" valeur={ouvertes.filter((r) => colonne(r) === "a-verifier").length} libelle="À vérifier par l’audit" ton="warning" />
        <Indicateur icone="link_off" valeur={ouvertes.filter((r) => !r.actions).length} libelle="Sans action" ton="info" />
      </div>

      <div className="flex flex-wrap items-center gap-space-sm">
        <PucesFiltre<Filtre>
          label={t("Filtrer les recommandations")}
          actif={filtre}
          choisir={setFiltre}
          options={[
            { id: "ouvertes", libelle: "Ouvertes", n: ouvertes.length },
            { id: "retard", libelle: "En retard", n: recommandations.filter(retard).length },
            { id: "graves", libelle: "Critiques et élevées", n: ouvertes.filter((r) => grave(r.gravite)).length },
            { id: "closes", libelle: "Clôturées", n: recommandations.length - ouvertes.length },
          ]}
        />
        <span className="flex-1" />
        <Recherche valeur={q} changer={setQ} placeholder="Recommandation, mission, audité…" />
      </div>

      <div className={cn("grid items-start gap-space-md", colonnes.length > 1 ? "md:grid-cols-3" : "max-w-sm")}>
        {colonnes.map((c) => {
          const cartes = visibles.filter((r) => colonne(r) === c.id);
          return (
            <section key={c.id} className="flex flex-col gap-space-sm rounded-2xl bg-surface-container-low p-space-sm">
              <header className="px-space-xs pt-space-xs">
                <p className="flex items-center gap-space-xs">
                  <span className={cn("h-2 w-2 rounded-full", c.point)} />
                  <span className="text-body-sm font-bold text-ink">{t(c.libelle)}</span>
                  <span className="tabular text-label-sm text-on-surface-variant">{cartes.length}</span>
                </p>
                <p className="text-label-sm text-on-surface-variant">{t(c.aide)}</p>
              </header>
              {cartes.length ? (
                cartes.map((r) => {
                  const enRetard = retard(r);
                  return (
                    <article key={r.id} className={cn("rounded-xl border bg-surface-container-lowest p-space-md", enRetard ? "border-danger/40" : "border-line")}>
                      <p className="flex items-center gap-space-xs">
                        <PastilleGravite v={r.gravite} />
                        <span className="tabular text-label-sm text-on-surface-variant">{r.reference}</span>
                      </p>
                      <p className="mt-space-xs text-body-sm font-semibold leading-snug text-ink">{r.titre || r.recommandation}</p>
                      {r.mission && <p className="mt-0.5 text-label-sm text-on-surface-variant">{r.mission}</p>}
                      {r.actions > 0 && (
                        <div className="mt-space-sm">
                          <p className="flex justify-between text-label-sm text-on-surface-variant">
                            <span>{t("Actions terminées")}</span>
                            <span className="tabular font-semibold">
                              {r.actionsTerminees} / {r.actions}
                            </span>
                          </p>
                          <Barre pct={(r.actionsTerminees / r.actions) * 100} ton={c.id === "closes" ? "forest" : c.id === "a-verifier" ? "warning" : "info"} className="mt-1" />
                        </div>
                      )}
                      {r.relancee && !close(r) && (
                        <p className="mt-space-xs flex items-center gap-1 text-label-sm text-danger">
                          <span className="material-symbols-outlined text-[15px]">replay</span>
                          {t("Relancée : mise en œuvre jugée insuffisante")}
                        </p>
                      )}
                      <p className="mt-space-sm flex items-center gap-space-xs border-t border-line/60 pt-space-xs">
                        {r.audite && <Avatar nom={r.audite} petit />}
                        <span className="flex-1 truncate text-label-sm text-on-surface-variant">{r.audite || "–"}</span>
                        <span className={cn("tabular text-label-sm font-semibold", enRetard ? "text-danger" : "text-on-surface-variant")}>{jourFr(r.echeance)}</span>
                      </p>
                      {!close(r) && (
                        <div className="mt-space-sm flex flex-wrap gap-space-xs">
                          {c.id === "a-verifier" ? <Verifier r={r} /> : <RattacherAction r={r} donnees={donnees} principal={c.id === "sans-action"} />}
                        </div>
                      )}
                    </article>
                  );
                })
              ) : (
                <p className="px-space-xs pb-space-sm text-label-sm text-on-surface-variant">{t("Aucune recommandation.")}</p>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}
