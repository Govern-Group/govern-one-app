"use client";

import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/cn";
import type { AuditApi, SujetProgramme } from "@/lib/api/audit-reel";
import { Drawer } from "@/components/ui";
import { Op } from "@/features/commun/operation-champs";
import { CARTE_G, Indicateur, LIEN_G, PremiersPas, TITRE_G } from "@/features/gouvernance/elements-api";
import { CarteAnneau } from "@/features/controle-interne/elements-ci";
import { Avatar, jourFr } from "./elements-audit";
import { OuvrirMission } from "./vue-missions";
import { operationAudit } from "./actions-audit";
import { useT } from "@/i18n/client";

const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
/** Statuts du programme, dans l’ordre du circuit. */
const CIRCUIT = [
  { cle: "draft", libelle: "Brouillon", detail: "En préparation", icone: "edit" },
  { cle: "submitted", libelle: "Soumis", detail: "Au comité d’audit", icone: "send" },
  { cle: "approved", libelle: "Approuvé", detail: "Décision motivée", icone: "verified" },
];
const rangStatut = (s: string) => (s === "approved" ? 2 : s === "submitted" ? 1 : 0);

/** Position d’un sujet sur la frise (fraction de l’année) : dates de sa mission, sinon son trimestre. */
function placement(s: SujetProgramme, annee: string) {
  const debutAn = new Date(`${annee}-01-01`).getTime();
  const finAn = new Date(`${Number(annee) + 1}-01-01`).getTime();
  const frac = (iso: string) => Math.max(0, Math.min(1, (new Date(iso).getTime() - debutAn) / (finAn - debutAn)));
  if (s.mission?.debut && s.mission.fin && s.mission.debut.startsWith(annee)) {
    const a = frac(s.mission.debut);
    return { gauche: a, largeur: Math.max(frac(s.mission.fin) + 1 / 365 - a, 0.04) };
  }
  const q = Math.min(4, Math.max(1, s.trimestre ?? 1));
  return { gauche: (q - 1) / 4, largeur: 0.25 };
}

/** Ajouter un sujet : le programme est créé au premier sujet, puis révisé (motif requis s’il est approuvé). */
function AjouterSujet({ donnees, principal }: { donnees: AuditApi; principal?: boolean }) {
  const { annee, programme, entites } = donnees;
  const approuve = programme?.statut === "approved";
  return (
    <Op
      op="programme-sujet"
      titre="Ajouter un sujet au programme"
      bouton="Ajouter un sujet"
      icone="add"
      principal={principal}
      envoi="Ajouter le sujet"
      action={operationAudit}
      caches={{ year: annee, existants: JSON.stringify(programme?.brut ?? []) }}
      etapes={[
        {
          id: "sujet",
          label: "Sujet",
          description: "Ce qui sera audité, où et quand.",
          champs: [
            { nom: "title", label: "Sujet", requis: true },
            { nom: "entityIds", label: "Entité", type: "choix", requis: true, options: [{ value: "", label: "Choisir" }, ...entites.map((e) => ({ value: e.id, label: e.nom }))] },
            { nom: "quarter", label: "Trimestre", type: "choix", demi: true, options: ["1", "2", "3", "4"].map((q) => ({ value: q, label: `T${q}` })) },
            { nom: "estimatedDays", label: "Jours estimés", type: "nombre", defaut: "10", demi: true },
          ],
        },
        {
          id: "justification",
          label: "Justification",
          description: "Les risques cités ou une justification ; un motif si le programme est déjà approuvé.",
          champs: [
            { nom: "riskIds", label: "Risques cités", aide: "Identifiants séparés par des virgules ; sinon, une justification." },
            { nom: "rationale", label: "Justification", type: "zone" },
            ...(approuve ? [{ nom: "reason", label: "Motif de révision", type: "zone" as const, requis: true, motif: true }] : []),
          ],
        },
      ]}
    />
  );
}

export function ActionsProgramme({ donnees }: { donnees: AuditApi }) {
  const { annee, programme } = donnees;
  const statut = programme?.statut ?? "";
  if (!programme) return null;
  return (
    <>
      <AjouterSujet donnees={donnees} principal={statut === "approved"} />
      {(statut === "draft" || statut === "rejected" || !statut) && (
        <Op
          op="programme-soumettre"
          titre="Soumettre le programme à l’approbation"
          bouton="Soumettre à l’approbation"
          icone="send"
          principal
          description="Le comité d’audit approuve ou refuse le programme ; la décision revient à une autre personne que son auteur."
          envoi="Soumettre"
          action={operationAudit}
          caches={{ year: annee }}
        />
      )}
      {statut === "submitted" && (
        <Op
          op="programme-decision"
          titre="Décision sur le programme"
          bouton="Décider"
          icone="gavel"
          principal
          description="Quatre yeux : la décision revient à une autre personne que l’auteur."
          envoi="Enregistrer la décision"
          action={operationAudit}
          caches={{ year: annee }}
          champs={[
            {
              nom: "approve",
              label: "Décision",
              type: "cartes",
              requis: true,
              options: [
                { value: "true", label: "Approuver", description: "Le programme devient la référence de l’année.", icone: "verified" },
                { value: "false", label: "Refuser", description: "Le programme revient en brouillon.", icone: "undo" },
              ],
            },
            { nom: "instance", label: "Instance", aide: "Ex. : comité d’audit du 12 mars." },
            { nom: "reason", label: "Motif", type: "zone", aide: "Requis en cas de refus." },
          ]}
        />
      )}
    </>
  );
}

export function ProgrammeApi({ donnees }: { donnees: AuditApi }) {
  const t = useT();
  const { annee, programme, missions, charge, univers } = donnees;
  const [choisi, setChoisi] = useState<SujetProgramme | null>(null);

  if (!programme)
    return (
      <>
        <PremiersPas
          icone="event_note"
          titre="Établissez le programme d’audit de l’année"
          texte="Partez de l’univers d’audit proposé d’après vos risques, répartissez les sujets par trimestre puis soumettez le programme au comité d’audit."
          etapes={[
            ["Partir de l’univers", "Entités classées selon leurs risques."],
            ["Répartir", "Par trimestre, avec les jours estimés."],
            ["Vérifier la charge", "Jours affectés par auditeur."],
            ["Faire approuver", "Par le comité d’audit."],
          ]}
          action={<AjouterSujet donnees={donnees} principal />}
        />
        {univers.length > 0 && <Univers donnees={donnees} />}
      </>
    );

  const sujets = programme.sujets;
  const rang = rangStatut(programme.statut);
  const joursTotal = sujets.reduce((a, s) => a + (s.jours ?? 0), 0);
  const avecMission = sujets.filter((s) => s.mission);
  const closes = avecMission.filter((s) => missions.find((m) => m.id === s.mission?.id)?.statut === "closed").length;
  const surcharges = charge.filter((c) => c.capacite !== null && c.jours > c.capacite);
  const parTrimestre = [1, 2, 3, 4].map((q) => sujets.filter((s) => (s.trimestre ?? 1) === q).reduce((a, s) => a + (s.jours ?? 0), 0));
  const ordonnes = [...sujets].sort((a, b) => placement(a, annee).gauche - placement(b, annee).gauche);

  return (
    <>
      <section className={cn(CARTE_G, "flex flex-wrap items-center gap-space-lg px-space-lg py-space-md")}>
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-info-tint text-info">
          <span className="material-symbols-outlined text-icon-md">event_note</span>
        </span>
        <div className="w-64 shrink-0">
          <p className="text-body-md font-semibold text-ink">
            {t("Programme {annee}", { annee })}
            {programme.version !== null && <span className="tabular"> · {t("version {v}", { v: programme.version })}</span>}
          </p>
          <p className="line-clamp-2 text-label-sm text-on-surface-variant">
            {programme.motif ? t("Dernier motif : {m}", { m: programme.motif }) : t("{n} sujet(s), {j} jours estimés", { n: sujets.length, j: joursTotal })}
          </p>
        </div>
        <ol className="flex min-w-[420px] flex-1 items-center gap-space-sm">
          {CIRCUIT.map((c, i) => {
            const fait = i < rang || (i === rang && programme.statut === "approved");
            const courant = i === rang && !fait;
            return (
              <li key={c.cle} className="flex flex-1 items-center gap-space-sm">
                <span
                  className={cn(
                    "flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
                    fait ? "bg-primary-container text-on-primary" : courant ? "bg-info-tint text-info" : "bg-surface-container-high text-outline",
                  )}
                >
                  <span className="material-symbols-outlined text-[16px]">{fait ? "check" : c.icone}</span>
                </span>
                <span>
                  <span className={cn("block text-body-sm font-semibold", fait || courant ? "text-ink" : "text-on-surface-variant")}>{t(c.libelle)}</span>
                  <span className="block text-label-sm text-on-surface-variant">{t(c.detail)}</span>
                </span>
                {i < CIRCUIT.length - 1 && <span className={cn("h-0.5 flex-1 rounded-full", i < rang ? "bg-primary-container" : "bg-surface-container-high")} />}
              </li>
            );
          })}
        </ol>
        {programme.statut === "rejected" && <span className="rounded-full bg-danger-tint px-2 py-0.5 text-label-sm font-semibold text-danger">{t("Refusé : à réviser")}</span>}
      </section>

      <div className="grid gap-space-md sm:grid-cols-2 xl:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <CarteAnneau pct={sujets.length ? (closes / sujets.length) * 100 : null} titre="Programme réalisé" detail={t("{a} mission(s) clôturée(s) sur {b} sujets", { a: closes, b: sujets.length })} />
        <Indicateur icone="topic" valeur={sujets.length} libelle={t("Sujets, {j} jours estimés", { j: joursTotal })} ton="info" />
        <Indicateur icone="play_circle" valeur={`${avecMission.length} / ${sujets.length}`} libelle="Sujets dont la mission est ouverte" ton="forest" />
        <Indicateur icone="person_alert" valeur={surcharges.length} libelle="Auditeurs en surcharge" ton={surcharges.length ? "danger" : "success"} />
      </div>

      <div className="grid items-start gap-space-md xl:grid-cols-[minmax(0,1fr)_340px]">
        <section className={cn(CARTE_G, "min-w-0 overflow-x-auto p-space-lg")}>
          <div className="flex min-w-[760px] flex-col">
            <div className="flex flex-wrap items-center gap-space-md">
              <h2 className={cn(TITRE_G, "flex-1")}>{t("Calendrier des sujets")}</h2>
              {[
                ["bg-info border-info", "Mission ouverte"],
                ["bg-surface-container border-outline-variant [background-image:repeating-linear-gradient(135deg,transparent_0_4px,var(--color-line)_4px_8px)]", "À ouvrir"],
              ].map(([c, l]) => (
                <span key={l} className="inline-flex items-center gap-1.5 text-label-sm text-on-surface-variant">
                  <span className={cn("h-2.5 w-[18px] rounded-sm border", c)} />
                  {t(l)}
                </span>
              ))}
            </div>
            <div className="mt-space-md flex pl-[230px]">
              {parTrimestre.map((j, i) => (
                <div key={i} className="flex flex-1 items-baseline gap-1.5 border-l border-outline-variant pb-1 pl-space-xs">
                  <span className="text-body-sm font-bold text-ink">T{i + 1}</span>
                  <span className="tabular text-label-sm text-on-surface-variant">{t("{n} j", { n: j })}</span>
                </div>
              ))}
            </div>
            <div className="flex pl-[230px]">
              {MOIS.map((m, i) => (
                <div key={m} className={cn("flex-1 pb-space-xs pl-space-xs text-[10.5px] text-on-surface-variant", i % 3 ? "border-l border-line/60" : "border-l border-transparent")}>
                  {t(m)}
                </div>
              ))}
            </div>
            {ordonnes.map((s) => {
              const p = placement(s, annee);
              const risque = s.risques.map((r) => r.reference).join(", ");
              return (
                <div key={s.cle || s.titre} className="flex h-[46px] items-center border-t border-line/60">
                  <div className="w-[230px] shrink-0 pr-space-sm">
                    <p className="truncate text-body-sm font-semibold text-ink" title={s.titre}>
                      {s.titre}
                    </p>
                    <p className="truncate text-label-sm text-on-surface-variant">
                      {s.entites.join(", ") || "–"}
                      {risque && <span className="text-danger"> · {risque}</span>}
                    </p>
                  </div>
                  <div className="relative h-full flex-1 bg-[linear-gradient(90deg,transparent_calc(25%-1px),var(--color-line)_calc(25%-1px),var(--color-line)_25%,transparent_25%,transparent_calc(50%-1px),var(--color-line)_calc(50%-1px),var(--color-line)_50%,transparent_50%,transparent_calc(75%-1px),var(--color-line)_calc(75%-1px),var(--color-line)_75%,transparent_75%)]">
                    <button
                      type="button"
                      onClick={() => setChoisi(s)}
                      style={{ left: `${p.gauche * 100}%`, width: `${p.largeur * 100}%` }}
                      className={cn(
                        "absolute inset-y-2.5 flex items-center gap-1.5 overflow-hidden whitespace-nowrap rounded-md border px-space-xs text-label-sm font-semibold transition-shadow hover:shadow-popover",
                        s.mission
                          ? "border-info bg-info text-on-primary"
                          : "border-outline-variant bg-surface-container text-on-surface [background-image:repeating-linear-gradient(135deg,transparent_0_6px,var(--color-line)_6px_12px)]",
                      )}
                    >
                      <span className="tabular">{s.jours !== null ? t("{n} j", { n: s.jours }) : "–"}</span>
                      <span className="font-medium opacity-80">{s.mission ? s.mission.reference : t("à ouvrir")}</span>
                    </button>
                  </div>
                </div>
              );
            })}
            {!sujets.length && <p className="border-t border-line/60 py-space-lg text-center text-body-sm text-on-surface-variant">{t("Le programme ne contient aucun sujet.")}</p>}
            <p className="flex items-center gap-space-sm pl-[230px] pt-space-sm text-label-sm text-on-surface-variant">{t("Cliquer une barre ouvre la fiche du sujet.")}</p>
          </div>
        </section>

        <div className="flex flex-col gap-space-md">
          <Charge donnees={donnees} />
          {univers.length > 0 && <Univers donnees={donnees} />}
        </div>
      </div>

      <Drawer open={!!choisi} onClose={() => setChoisi(null)} title={choisi?.titre ?? ""} description={choisi?.trimestre ? `T${choisi.trimestre} ${annee}` : annee}>
        {choisi && (
          <div className="flex flex-col gap-space-lg">
            <dl className="grid gap-space-md sm:grid-cols-2">
              {[
                ["Entités", choisi.entites.join(", ") || "–"],
                ["Jours estimés", choisi.jours !== null ? String(choisi.jours) : "–"],
                ["Risques cités", choisi.risques.map((r) => [r.reference, r.titre].filter(Boolean).join(" · ")).join(" ; ") || "–"],
                ["Justification", choisi.justification || "–"],
                ["Mission", choisi.mission ? `${choisi.mission.reference} · ${jourFr(choisi.mission.debut)} → ${jourFr(choisi.mission.fin)}` : t("Pas encore ouverte")],
              ].map(([l, v]) => (
                <div key={l} className={l === "Risques cités" || l === "Justification" ? "sm:col-span-2" : undefined}>
                  <dt className="text-label-sm text-on-surface-variant">{t(l)}</dt>
                  <dd className="mt-0.5 text-body-sm text-ink">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="flex flex-wrap gap-space-sm">
              {choisi.mission ? (
                <Link href={`/audits/missions?mission=${choisi.mission.id}`} className={LIEN_G}>
                  {t("Voir la mission")}
                  <span className="material-symbols-outlined text-icon-sm">arrow_forward</span>
                </Link>
              ) : (
                <OuvrirMission donnees={donnees} sujet={choisi.cle} bouton="Ouvrir la mission" />
              )}
            </div>
          </div>
        )}
      </Drawer>
    </>
  );
}

/** Charge des auditeurs : jours affectés sur jours disponibles. */
function Charge({ donnees }: { donnees: AuditApi }) {
  const t = useT();
  const { charge } = donnees;
  const surcharges = charge.filter((c) => c.capacite !== null && c.jours > c.capacite);
  return (
    <section className={cn(CARTE_G, "p-space-lg")}>
      <div className="flex items-baseline gap-space-sm">
        <h2 className={cn(TITRE_G, "flex-1")}>{t("Charge des auditeurs")}</h2>
        <span className="text-label-sm text-on-surface-variant">{t("affectés / disponibles")}</span>
      </div>
      {charge.length ? (
        <ul className="mt-space-md flex flex-col gap-space-md">
          {charge.map((c) => {
            const ratio = c.capacite ? c.jours / c.capacite : 0;
            const ton = ratio > 1 ? "bg-danger text-danger" : ratio > 0.85 ? "bg-warning text-warning" : "bg-forest-secondary text-forest";
            return (
              <li key={c.id || c.nom}>
                <div className="flex items-center gap-space-sm">
                  <Avatar nom={c.nom} petit />
                  <span className="flex-1 truncate text-body-sm text-ink">{c.nom}</span>
                  <span className={cn("tabular text-label-sm font-semibold", ton.split(" ")[1])}>
                    {c.jours} / {c.capacite ?? "–"} {t("j")}
                  </span>
                </div>
                <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-surface-container-high">
                  <span className={cn("block h-full rounded-full", ton.split(" ")[0])} style={{ width: `${Math.min(100, ratio * 100)}%` }} />
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-space-sm text-body-sm text-on-surface-variant">{t("Aucun auditeur affecté sur l’année : la charge apparaît avec les équipes des missions.")}</p>
      )}
      {surcharges.length > 0 && (
        <p className="mt-space-md flex gap-space-xs rounded-lg bg-danger-tint px-space-sm py-space-xs text-label-sm text-danger">
          <span className="material-symbols-outlined text-icon-sm">warning</span>
          {t("{noms} dépasse(nt) sa capacité : la surcharge doit être motivée à l’affectation.", { noms: surcharges.map((c) => c.nom).join(", ") })}
        </p>
      )}
    </section>
  );
}

/** Univers d’audit : entités classées par priorité d’après leurs risques résiduels et l’ancienneté du dernier audit. */
function Univers({ donnees }: { donnees: AuditApi }) {
  const t = useT();
  return (
    <section className={cn(CARTE_G, "p-space-lg")}>
      <h2 className={cn(TITRE_G, "flex items-center gap-space-xs")}>
        <span className="material-symbols-outlined text-icon-md text-info">insights</span>
        {t("Univers d’audit")}
      </h2>
      <p className="mt-0.5 text-label-sm text-on-surface-variant">{t("Entités classées d’après leurs risques résiduels et l’ancienneté du dernier audit.")}</p>
      <ul className="mt-space-md flex flex-col gap-space-sm">
        {[...donnees.univers]
          .sort((a, b) => (b.priorite ?? 0) - (a.priorite ?? 0))
          .map((u) => (
            <li key={u.entiteId} className="flex items-center gap-space-sm rounded-xl border border-line px-space-sm py-space-sm">
              <span className="tabular flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-info-tint text-body-sm font-bold text-info" title={t("Priorité")}>
                {u.priorite ?? "–"}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-body-sm font-semibold text-ink">{u.nom}</p>
                <p className="text-label-sm text-on-surface-variant">
                  {t("{r} risque(s), {d} déficience(s) ouverte(s)", { r: u.risques ?? 0, d: u.deficiences ?? 0 })} ·{" "}
                  {u.dernierAudit ? t("dernier audit {a}", { a: u.dernierAudit }) : t("jamais audité")}
                </p>
              </div>
            </li>
          ))}
      </ul>
    </section>
  );
}
