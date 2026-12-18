"use client";

import { cn } from "@/lib/cn";
import type { AuditApi, ConstatAudite, DemandeAudite } from "@/lib/api/audit-reel";
import { Op } from "@/features/commun/operation-champs";
import { CARTE_G, PremiersPas, TITRE_G } from "@/features/gouvernance/elements-api";
import { ecart, ETAPES_MISSION, etapeMission, GRAVITE, jourFr, PastilleGravite } from "./elements-audit";
import { operationAudit } from "./actions-audit";
import { useT } from "@/i18n/client";

const ACCORDS = [
  { value: "agree", label: "Accord", icone: "check", classe: "border-success/40 text-success hover:bg-success-tint", aide: "Le plan d’action est attendu." },
  { value: "partially", label: "Accord partiel", icone: "rule", classe: "border-warning/40 text-warning hover:bg-warning-tint", aide: "Précisez ce que vous acceptez." },
  { value: "disagree", label: "Désaccord", icone: "forum", classe: "border-danger/40 text-danger hover:bg-danger-tint", aide: "Motivez votre désaccord : l’audit prendra position." },
];
const ouverte = (d: DemandeAudite) => d.statut !== "closed" && d.statut !== "answered";

function Echeance({ iso, aujourdhui }: { iso: string; aujourdhui: string }) {
  const t = useT();
  if (!iso) return null;
  const n = ecart(iso, aujourdhui);
  const classe = n < 0 ? "bg-danger-tint text-danger" : n <= 7 ? "bg-warning-tint text-warning" : "bg-surface-container-high text-on-surface-variant";
  return (
    <span className={cn("inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-label-sm font-semibold", classe)}>
      <span className="material-symbols-outlined text-compact">{n < 0 ? "warning" : "schedule"}</span>
      {n < 0 ? t("En retard de {n} j", { n: -n }) : t("Avant le {d}", { d: jourFr(iso) })}
    </span>
  );
}

function RepondreDemande({ d }: { d: DemandeAudite }) {
  return (
    <Op
      op="audite-repondre"
      titre="Répondre à la demande"
      bouton="Répondre"
      icone="reply"
      petit
      principal
      description={d.question}
      envoi="Transmettre la réponse"
      action={operationAudit}
      caches={{ id: d.id }}
      champs={[
        { nom: "text", label: "Réponse", type: "zone", requis: true },
        { nom: "evidenceIds", label: "Preuves jointes", aide: "Identifiants des preuves, séparés par des virgules." },
      ]}
    />
  );
}

function RepondreConstat({ c }: { c: ConstatAudite }) {
  return (
    <div className="mt-space-sm grid grid-cols-3 gap-space-xs">
      {ACCORDS.map((a) => (
        <Op
          key={a.value}
          op="audite-constat"
          titre={`${a.label} : ${c.titre}`}
          bouton={a.label}
          icone={a.icone}
          petit
          description={a.aide}
          envoi="Transmettre la réponse"
          action={operationAudit}
          caches={{ id: c.id, agreement: a.value }}
          champs={[
            { nom: "text", label: "Réponse motivée", type: "zone", motif: true, requis: true },
            ...(a.value !== "disagree" ? [{ nom: "actionPlan", label: "Plan d’action", type: "zone" as const, requis: a.value === "agree" }] : []),
          ]}
        />
      ))}
    </div>
  );
}

export function AuditeApi({ donnees }: { donnees: AuditApi }) {
  const t = useT();
  const { audite, aujourdhui } = donnees;
  const demandes = audite.demandes;
  const constats = audite.constats;
  const aRepondre = demandes.filter(ouverte).length + constats.filter((c) => !c.accord).length;

  if (!demandes.length && !constats.length && !audite.missions.length)
    return (
      <PremiersPas
        icone="inbox"
        titre="Rien n’attend votre réponse"
        texte="Quand une mission vous désigne comme audité, ses demandes d’information et ses constats arrivent ici avec leur échéance."
        etapes={[
          ["Recevoir", "Demandes et constats."],
          ["Répondre", "Avec vos pièces justificatives."],
          ["Se positionner", "Accord ou désaccord motivé."],
          ["Mettre en œuvre", "Les actions qui vous sont confiées."],
        ]}
      />
    );

  const echeances = [...demandes.filter(ouverte).map((d) => d.echeance), ...constats.filter((c) => !c.accord).map((c) => c.echeance)].filter(Boolean).sort();

  return (
    <>
      <section className="flex flex-wrap items-center gap-space-lg rounded-2xl bg-primary-container px-space-xl py-space-lg text-on-primary">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-on-primary/15">
          <span className="material-symbols-outlined text-icon-3xl">inbox</span>
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-headline-sm font-semibold">{aRepondre ? t("{n} élément(s) attendent votre réponse", { n: aRepondre }) : t("Vous êtes à jour")}</p>
          <p className="text-body-sm opacity-85">{echeances.length ? t("Prochaine échéance : {d}.", { d: jourFr(echeances[0]) }) : t("Aucune échéance en cours.")}</p>
        </div>
        <div className="flex gap-space-sm">
          {[
            [demandes.filter(ouverte).length, "Demandes"],
            [constats.filter((c) => !c.accord).length, "Constats"],
            [audite.missions.length, "Missions"],
          ].map(([n, l]) => (
            <div key={String(l)} className="min-w-24 rounded-xl bg-on-primary/10 px-space-md py-space-sm text-center">
              <p className="tabular text-headline-sm font-bold">{n}</p>
              <p className="text-label-sm opacity-85">{t(String(l))}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="grid items-start gap-space-md lg:grid-cols-2">
        <section className={cn(CARTE_G, "p-space-lg")}>
          <h2 className={cn(TITRE_G, "flex items-center gap-space-xs")}>
            <span className="material-symbols-outlined text-icon-md text-info">help</span>
            <span className="flex-1">{t("Demandes d’information")}</span>
            <span className="tabular text-label-sm font-normal text-on-surface-variant">{t("{n} ouverte(s)", { n: demandes.filter(ouverte).length })}</span>
          </h2>
          {demandes.length ? (
            <ul className="mt-space-md flex flex-col gap-space-sm">
              {demandes.map((d) => {
                const retard = ouverte(d) && (d.enRetard || (!!d.echeance && ecart(d.echeance, aujourdhui) < 0));
                return (
                  <li key={d.id} className={cn("rounded-xl border p-space-md", retard ? "border-danger/40 bg-danger-tint/30" : "border-line")}>
                    <p className="flex flex-wrap items-center gap-space-xs text-label-sm text-on-surface-variant">
                      {d.mission && <span className="tabular">{d.mission}</span>}
                      {d.de && <span>· {t("de {nom}", { nom: d.de })}</span>}
                      <span className="flex-1" />
                      {ouverte(d) ? <Echeance iso={d.echeance} aujourdhui={aujourdhui} /> : <span className="rounded-full bg-success-tint px-2 py-0.5 font-semibold text-success">{t("Répondu")}</span>}
                    </p>
                    <p className="mt-space-xs text-body-sm leading-relaxed text-ink">{d.question}</p>
                    {ouverte(d) && (
                      <div className="mt-space-sm">
                        <RepondreDemande d={d} />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-space-sm text-body-sm text-on-surface-variant">{t("Aucune demande en attente.")}</p>
          )}
        </section>

        <section className={cn(CARTE_G, "p-space-lg")}>
          <h2 className={cn(TITRE_G, "flex items-center gap-space-xs")}>
            <span className="material-symbols-outlined text-icon-md text-danger">rule</span>
            <span className="flex-1">{t("Constats qui vous sont adressés")}</span>
            <span className="tabular text-label-sm font-normal text-on-surface-variant">{t("{n} sans réponse", { n: constats.filter((c) => !c.accord).length })}</span>
          </h2>
          {constats.length ? (
            <ul className="mt-space-md flex flex-col gap-space-sm">
              {constats.map((c) => (
                <li key={c.id} className={cn("rounded-xl border border-l-4 border-line p-space-md", (GRAVITE[c.gravite] ?? GRAVITE.low).bord)}>
                  <p className="flex flex-wrap items-center gap-space-xs">
                    <PastilleGravite v={c.gravite} />
                    <span className="tabular text-label-sm text-on-surface-variant">{c.reference}</span>
                    <span className="flex-1" />
                    {!c.accord && <Echeance iso={c.echeance} aujourdhui={aujourdhui} />}
                  </p>
                  <p className="mt-space-xs text-body-sm font-semibold text-ink">{c.titre}</p>
                  {c.recommandation && (
                    <p className="mt-0.5 text-label-sm leading-relaxed text-on-surface-variant">
                      <span className="font-semibold">{t("Recommandation : ")}</span>
                      {c.recommandation}
                    </p>
                  )}
                  {c.accord ? (
                    <p className="mt-space-sm flex items-center gap-1 text-label-sm text-success">
                      <span className="material-symbols-outlined text-icon-sm">check_circle</span>
                      {t(ACCORDS.find((a) => a.value === c.accord)?.label ?? c.accord)}
                      {c.reponse && <span className="truncate text-on-surface-variant"> · {c.reponse}</span>}
                    </p>
                  ) : (
                    <RepondreConstat c={c} />
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-space-sm text-body-sm text-on-surface-variant">{t("Aucun constat à traiter.")}</p>
          )}
        </section>
      </div>

      {audite.missions.length > 0 && (
        <section className={cn(CARTE_G, "p-space-lg")}>
          <h2 className={cn(TITRE_G, "flex items-center gap-space-xs")}>
            <span className="material-symbols-outlined text-icon-md text-forest">travel_explore</span>
            {t("Missions où vous êtes audité")}
          </h2>
          <ul className="mt-space-md grid gap-space-sm md:grid-cols-2 xl:grid-cols-3">
            {audite.missions.map((m) => (
              <li key={m.id} className="rounded-xl bg-surface-container-low p-space-md">
                <p className="flex items-center gap-space-xs text-label-sm text-on-surface-variant">
                  <span className="tabular">{m.reference}</span>
                  <span className="flex-1" />
                  <span className="rounded-full bg-info-tint px-2 py-0.5 font-semibold text-info">{t(ETAPES_MISSION[etapeMission(m.statut) - 1])}</span>
                </p>
                <p className="mt-space-xs text-body-sm font-semibold text-ink">{m.titre}</p>
                <p className="tabular text-label-sm text-on-surface-variant">{[jourFr(m.debut), jourFr(m.fin)].join(" → ")}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
