"use client";

import { useState } from "react";
import {
  CARTE,
  Action,
  Cellule,
  Encadre,
  Lab,
  ListeDetail,
  PanneauDetail,
  Pastille,
  Progression,
  Ref,
  TableSuivi,
} from "@/features/commun/elements-suivi";
import { PucesFiltre } from "@/features/gouvernance/elements-api";
import { cn } from "@/lib/cn";
import type { OngletsTiers } from "@/types/tiers";
import { useT } from "@/i18n/client";

/* ------------------------------------------------------------- Due diligences */

export function DueDiligences({ donnees }: { donnees: OngletsTiers }) {
  const t = useT();
  return (
    <div className="flex flex-col gap-space-md">
      <div className="grid gap-space-md md:grid-cols-2 xl:grid-cols-4">
        {donnees.colonnes.map((c) => (
          <section
            key={c.titre}
            aria-label={t(c.titre)}
            className="flex flex-col gap-space-sm rounded-2xl bg-surface-container-low p-space-sm"
          >
            <h2 className="flex items-center justify-between px-space-xs pt-space-xs text-label-md font-semibold text-ink">
              {t(c.titre)}
              <span className="rounded bg-surface-container-high px-1.5 py-0.5 text-tiny font-semibold text-on-surface-variant tabular">
                {c.cartes.length}
              </span>
            </h2>
            {c.cartes.map((d) => (
              <article
                key={d.ref}
                className={cn(CARTE, "flex flex-col gap-space-sm p-space-md")}
              >
                <span className="flex items-center justify-between gap-space-xs">
                  <Ref>{d.ref}</Ref>
                  <Pastille ton={d.ton}>{t(d.badge)}</Pastille>
                </span>
                <span className="text-body-md font-semibold text-ink">
                  {d.tiers}
                </span>
                <span className="text-label-sm text-on-surface-variant">
                  {t(d.type)}
                </span>
                <Progression
                  pct={d.avancement}
                  ton={
                    d.ton === "danger-soft"
                      ? "danger"
                      : d.ton === "warning"
                        ? "warning"
                        : "forest"
                  }
                />
                <span className="flex items-center justify-between text-label-sm text-on-surface-variant">
                  <span className="flex items-center gap-1">
                    <span className="material-symbols-outlined text-icon-sm">
                      person
                    </span>
                    {t(d.qui)}
                  </span>
                  <span className="tabular">{d.avancement} %</span>
                </span>
              </article>
            ))}
          </section>
        ))}
      </div>
      <Encadre icone="info" ton="neutre">
        {t(
          "Un prestataire essentiel (PSEE) ne passe en décision qu’après l’avis du Comité des risques ; une réserve LCB-FT bloque l’agrément jusqu’à sa levée.",
        )}
      </Encadre>
    </div>
  );
}

/* ------------------------------------------------------------- Questionnaires */

export function Questionnaires({ donnees }: { donnees: OngletsTiers }) {
  const t = useT();
  const [filtre, setFiltre] = useState("tous");
  const garder = (statut: string, f: string) => f === "tous" || statut === f;
  const liste = donnees.questionnaires.filter((q) => garder(q.statut, filtre));
  const repondus = donnees.questionnaires.filter(
    (q) => q.repondues === q.total,
  ).length;
  return (
    <ListeDetail
      detail={
        <PanneauDetail label="Modèles de questionnaire">
          <div>
            <Lab>Taux de réponse</Lab>
            <p className="mt-1 text-headline-md font-semibold text-ink tabular">
              {Math.round(
                (repondus / Math.max(1, donnees.questionnaires.length)) * 100,
              )}{" "}
              %
            </p>
            <p className="text-label-sm text-on-surface-variant">
              {t("{n} questionnaires complets sur {total}", {
                n: repondus,
                total: donnees.questionnaires.length,
              })}
            </p>
          </div>
          <div className="flex flex-col gap-space-sm">
            <Lab>Modèles</Lab>
            {donnees.modelesQuestionnaire.map((m) => (
              <div
                key={m.titre}
                className="flex items-center gap-space-sm rounded-xl border border-line p-space-sm"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-forest-tint text-forest">
                  <span className="material-symbols-outlined text-icon-md">
                    {m.icone}
                  </span>
                </span>
                <span className="min-w-0">
                  <span className="block text-body-sm font-semibold text-ink">
                    {t(m.titre)}
                  </span>
                  <span className="text-label-sm text-on-surface-variant">
                    {t(m.detail)}
                  </span>
                </span>
              </div>
            ))}
          </div>
          <Action
            variante="principal"
            icone="send"
            toast="Questionnaire envoyé"
            detail="Le tiers reçoit un lien sécurisé pour répondre ; ses réponses sont horodatées."
          >
            Envoyer un questionnaire
          </Action>
        </PanneauDetail>
      }
    >
      <PucesFiltre
        label={t("Filtrer les questionnaires")}
        actif={filtre}
        choisir={setFiltre}
        options={[
          "tous",
          "À analyser",
          "En cours",
          "Sans réponse",
          "Analysé",
        ].map((f) => ({
          id: f,
          libelle: f === "tous" ? "Tous" : f,
          n: donnees.questionnaires.filter((q) => garder(q.statut, f)).length,
        }))}
      />
      <TableSuivi
        colonnes={[
          { libelle: "Tiers" },
          { libelle: "Questionnaire" },
          { libelle: "Réponses" },
          { libelle: "Échéance" },
          { libelle: "Statut" },
        ]}
        vide="Aucun questionnaire ne correspond."
        lignes={liste.map((q) => ({
          cle: q.id,
          alerte: q.ton === "danger-soft",
          cellules: [
            <Cellule
              key="t"
              titre={q.tiers}
              sous={t("Envoyé le {date} à {qui}", {
                date: q.envoyeLe,
                qui: t(q.destinataire),
              })}
            />,
            <span key="m" className="text-body-sm">
              {t(q.modele)}
            </span>,
            <span key="r" className="flex min-w-28 flex-col gap-1">
              <span className="text-label-sm tabular">
                {q.repondues} / {q.total}
              </span>
              <Progression
                pct={(q.repondues / q.total) * 100}
                ton={q.repondues === 0 ? "danger" : "forest"}
              />
            </span>,
            <span key="e" className="tabular">
              {q.echeance}
            </span>,
            <Pastille key="s" ton={q.ton}>
              {t(q.statut)}
            </Pastille>,
          ],
        }))}
      />
    </ListeDetail>
  );
}

/* ------------------------------------------------------------- Contrats & SLA */

export function ContratsSla({ donnees }: { donnees: OngletsTiers }) {
  const t = useT();
  const proches = donnees.contrats.filter((c) => c.echeanceProche);
  return (
    <div className="flex flex-col gap-space-md">
      {proches.length > 0 && (
        <Encadre icone="event_upcoming" ton="warning">
          <span className="font-semibold">
            {t("{n} contrats arrivent à échéance dans les six mois.", {
              n: proches.length,
            })}
          </span>{" "}
          {t("Lancez leur renouvellement ou leur plan de sortie : {liste}.", {
            liste: proches.map((c) => c.tiers).join(", "),
          })}
        </Encadre>
      )}
      <TableSuivi
        titre="Contrats des prestataires"
        colonnes={[
          { libelle: "Contrat" },
          { libelle: "Échéance" },
          { libelle: "Droit d’audit" },
          { libelle: "Réversibilité" },
          { libelle: "SLA" },
          { libelle: "Dernier test PCA" },
          { libelle: "Clauses" },
        ]}
        vide="Aucun contrat enregistré."
        lignes={donnees.contrats.map((c) => ({
          cle: c.ref,
          cellules: [
            <Cellule key="c" reference={c.ref} titre={c.tiers} />,
            <span
              key="e"
              className={cn(
                "tabular",
                c.echeanceProche && "font-semibold text-danger",
              )}
            >
              {c.echeance}
            </span>,
            <Pastille key="a" ton={c.tonAudit}>
              {t(c.droitAudit)}
            </Pastille>,
            t(c.reversibilite),
            <span key="s" className="tabular">
              {t(c.sla)}
            </span>,
            <span
              key="p"
              className={cn(
                "tabular",
                c.testPca === "Jamais" && "font-semibold text-danger",
              )}
            >
              {t(c.testPca)}
            </span>,
            <Pastille key="l" ton={c.tonClauses}>
              {t(c.clauses)}
            </Pastille>,
          ],
        }))}
      />
    </div>
  );
}

/* -------------------------------------------------------------------- Alertes */

export function AlertesTiers({ donnees }: { donnees: OngletsTiers }) {
  const t = useT();
  const [filtre, setFiltre] = useState("toutes");
  const types = [...new Set(donnees.alertes.map((a) => a.type))];
  const liste = donnees.alertes.filter(
    (a) => filtre === "toutes" || a.type === filtre,
  );
  return (
    <ListeDetail
      detail={
        <PanneauDetail label="Sources surveillées">
          <Lab>Sources surveillées</Lab>
          <ul className="flex flex-col gap-space-md text-body-sm">
            {donnees.sources.map((s) => (
              <li key={s.libelle} className="flex gap-space-sm">
                <span className="material-symbols-outlined text-icon-md text-success">
                  sensors
                </span>
                <span>
                  <span className="block font-semibold text-ink">
                    {t(s.libelle)}
                  </span>
                  <span className="text-label-sm text-on-surface-variant">
                    {t(s.detail)}
                  </span>
                </span>
              </li>
            ))}
          </ul>
          <Encadre icone="info" ton="neutre">
            {t(
              "Une alerte sur un prestataire essentiel relance automatiquement la réévaluation de son score.",
            )}
          </Encadre>
        </PanneauDetail>
      }
    >
      <PucesFiltre
        label={t("Filtrer les alertes")}
        actif={filtre}
        choisir={setFiltre}
        options={[
          { id: "toutes", libelle: "Toutes", n: donnees.alertes.length },
          ...types.map((ty) => ({
            id: ty,
            libelle: ty,
            n: donnees.alertes.filter((a) => a.type === ty).length,
          })),
        ]}
      />
      {liste.map((a) => (
        <article
          key={a.id}
          className={cn(
            CARTE,
            "flex gap-space-md p-space-lg",
            a.ton === "danger-soft" && "border-danger-line",
          )}
        >
          <span
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
              a.ton === "danger-soft"
                ? "bg-danger-tint text-danger"
                : "bg-warning-tint text-warning",
            )}
          >
            <span className="material-symbols-outlined text-icon-lg">
              {a.icone}
            </span>
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="flex flex-wrap items-center gap-space-xs">
              <Pastille ton={a.ton}>{t(a.type)}</Pastille>
              <span className="text-label-sm text-on-surface-variant">
                {a.tiers} · <span className="tabular">{a.date}</span>
              </span>
            </span>
            <h2 className="text-body-md font-semibold text-ink">
              {t(a.titre)}
            </h2>
            <p className="text-body-sm text-on-surface-variant">
              {t(a.detail)}
            </p>
          </div>
          <div className="shrink-0 self-center">
            <Action
              variante={a.ton === "danger-soft" ? "principal" : "secondaire"}
              toast={a.action}
              detail="Données de démonstration : l’action est simulée."
              ton="info"
            >
              {t(a.action)}
            </Action>
          </div>
        </article>
      ))}
    </ListeDetail>
  );
}
