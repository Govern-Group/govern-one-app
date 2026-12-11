"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { BadgeStatutExecution, BadgeType, BarreAvancement, MentionEcheance, type LigneDecision } from "./elements";
import { dateCourte, ecartJours } from "./outils";
import { useT } from "@/i18n/client";

function Section({ titre, complement, children }: { titre: string; complement?: ReactNode; children: ReactNode }) {
  return (
    <section className="border-t border-surface-container pt-space-md">
      <div className="mb-space-sm flex items-center justify-between gap-space-sm">
        <h3 className="font-caption text-caption font-semibold tracking-wider text-on-surface-variant uppercase">{titre}</h3>
        {complement}
      </div>
      {children}
    </section>
  );
}

function Fait({ fait }: { fait: boolean }) {
  return (
    <span className={cn("mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-sm", fait ? "bg-primary-container text-on-primary" : "border border-outline bg-surface-container-lowest")}>
      {fait && <span className="material-symbols-outlined text-icon-2xs font-bold">check</span>}
    </span>
  );
}

const PUCE_LIEN = "flex items-start gap-space-sm rounded-lg bg-surface-container-low p-2.5 transition-colors hover:bg-surface-container";

/** Contenu du tiroir de détail d'une décision ou d'un mandat. */
export function DetailDecision({ ligne, libelleType, libelleStatut, dateReference }: { ligne: LigneDecision; libelleType: string; libelleStatut: string; dateReference: string }) {
  const tr = useT();
  const t = useT();
  const d = ligne;
  const votants = d.vote.pour + d.vote.contre + d.vote.abstention;
  const livrablesFaits = d.livrables.filter((l) => l.fait).length;
  const jalonsFaits = d.jalons.filter((j) => j.fait).length;
  const nbLiens = d.liens.actions.length + d.liens.risques.length + d.liens.politiques.length;
  const repartition = [
    { libelle: t("Pour"), valeur: d.vote.pour, barre: "bg-secondary", texte: "text-secondary" },
    { libelle: t("Contre"), valeur: d.vote.contre, barre: "bg-error", texte: "text-error" },
    { libelle: t("Abstention"), valeur: d.vote.abstention, barre: "bg-outline", texte: "text-on-surface-variant" },
  ];

  return (
    <div className="flex flex-col gap-space-lg">
      <div className="flex flex-wrap items-center gap-space-sm">
        <span className="tabular rounded bg-primary-fixed px-2 py-0.5 font-mono text-label-sm font-semibold text-primary">{d.reference}</span>
        <BadgeType type={d.type} libelle={libelleType} />
        <BadgeStatutExecution statut={d.statutEffectif} libelle={libelleStatut} />
        <Link href="/gouvernance/reunions" className="ml-auto flex items-center gap-0.5 font-caption text-caption font-semibold text-primary hover:text-secondary">
          <span className="material-symbols-outlined text-icon-sm">event_note</span>
          {t("Séance {seance}", { seance: d.seance })}
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-space-sm">
        <div className="rounded-lg bg-surface-container-low p-space-md">
          <span className="font-caption text-caption text-on-surface-variant">{t("Porteur")}</span>
          <p className="text-label-sm font-semibold text-on-surface">{d.porteur}</p>
        </div>
        <div className="flex items-center gap-space-sm rounded-lg bg-surface-container-low p-space-md">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-container text-caption font-bold text-on-primary">{d.mandataire.initiales}</span>
          <div className="min-w-0">
            <span className="font-caption text-caption text-on-surface-variant">{t("Mandataire")}</span>
            <p className="truncate text-label-sm font-semibold text-on-surface">{d.mandataire.nom}</p>
            <p className="truncate text-caption text-on-surface-variant">{d.mandataire.fonction}</p>
          </div>
        </div>
        <div className="rounded-lg bg-surface-container-low p-space-md">
          <span className="font-caption text-caption text-on-surface-variant">{t("Échéance")}</span>
          <p className="tabular font-mono text-label-sm font-semibold text-on-surface">{dateCourte(d.echeance)}</p>
          <span className="tabular text-caption">
            <MentionEcheance ligne={d} />
          </span>
        </div>
        <div className="rounded-lg bg-surface-container-low p-space-md">
          <div className="flex items-baseline justify-between">
            <span className="font-caption text-caption text-on-surface-variant">{t("Avancement")}</span>
            <span className="tabular font-mono text-label-sm font-semibold text-on-surface">{d.avancement} %</span>
          </div>
          <BarreAvancement valeur={d.avancement} statut={d.statutEffectif} className="mt-space-sm w-full" />
        </div>
      </div>

      <Section titre={t("Texte de la décision")}>
        <blockquote className="rounded-lg border-l-4 border-primary-container bg-surface-container-low px-space-md py-space-sm text-body-sm leading-relaxed text-on-surface italic">
          {t(d.texte)}
        </blockquote>
      </Section>

      <Section titre={t("Vote")} complement={<span className="tabular font-caption text-caption text-on-surface-variant">{votants} votants</span>}>
        <div className="grid grid-cols-3 gap-space-sm">
          {repartition.map((r) => (
            <div key={r.libelle} className="rounded-lg bg-surface-container-low px-space-md py-space-sm">
              <span className="font-caption text-caption text-on-surface-variant">{t(r.libelle)}</span>
              <p className={cn("tabular font-headline-sm text-headline-sm", r.valeur ? r.texte : "text-on-surface-variant")}>{r.valeur}</p>
            </div>
          ))}
        </div>
        <div className="mt-space-sm flex h-2 w-full gap-0.5 overflow-hidden rounded bg-surface-container">
          {repartition
            .filter((r) => r.valeur > 0)
            .map((r) => (
              <div key={r.libelle} className={cn("h-full", r.barre)} style={{ width: `${(r.valeur / Math.max(1, votants)) * 100}%` }} />
            ))}
        </div>
        <p className="mt-space-xs flex items-center gap-1 font-caption text-caption text-on-surface-variant">
          <span className="material-symbols-outlined text-icon-sm text-secondary">how_to_vote</span>
          {d.vote.mention}
        </p>
      </Section>

      <Section
        titre={t("Livrables attendus")}
        complement={
          <span className="tabular font-caption text-caption font-medium text-secondary">
            {livrablesFaits} / {d.livrables.length} remis
          </span>
        }
      >
        <ul className="flex flex-col gap-space-xs">
          {d.livrables.map((l) => (
            <li key={l.libelle} className="flex items-start gap-space-sm text-body-sm">
              <Fait fait={l.fait} />
              <span className={cn(l.fait ? "text-on-surface-variant" : "text-on-surface")}>{t(l.libelle)}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        titre={t("Jalons")}
        complement={
          <span className="tabular font-caption text-caption font-medium text-secondary">
            {jalonsFaits} / {d.jalons.length} franchis
          </span>
        }
      >
        <ol className="relative flex flex-col gap-space-md pl-6 before:absolute before:top-2 before:bottom-2 before:left-2 before:w-0.5 before:bg-surface-container">
          {d.jalons.map((j) => {
            const depasse = !j.fait && ecartJours(dateReference, j.date) < 0;
            return (
              <li key={j.libelle} className="relative flex items-start justify-between gap-space-sm text-body-sm">
                <span
                  className={cn(
                    "absolute top-0.5 -left-6 flex h-4 w-4 items-center justify-center rounded-full",
                    j.fait ? "bg-secondary text-on-secondary" : depasse ? "bg-error text-on-error" : "bg-surface-container text-on-surface-variant",
                  )}
                >
                  <span className="material-symbols-outlined text-icon-2xs">{j.fait ? "check" : depasse ? "priority_high" : "schedule"}</span>
                </span>
                <span className={cn("text-label-sm", j.fait ? "text-on-surface-variant" : depasse ? "font-semibold text-error" : "font-medium text-on-surface")}>{t(j.libelle)}</span>
                <span className={cn("tabular shrink-0 font-mono text-caption", depasse ? "font-semibold text-error" : "text-on-surface-variant")}>{dateCourte(j.date)}</span>
              </li>
            );
          })}
        </ol>
      </Section>

      <Section titre={t("Liens")} complement={<span className="tabular font-caption text-caption text-on-surface-variant">{tr("{nbLiens} éléments liés", { nbLiens })}</span>}>
        {nbLiens === 0 ? (
          <p className="font-caption text-caption text-on-surface-variant">{t("Aucun élément lié.")}</p>
        ) : (
          <div className="flex flex-col gap-space-xs">
            {d.liens.actions.map((a) => (
              <Link key={a.id} href="/actions" className={PUCE_LIEN}>
                <span className="material-symbols-outlined mt-0.5 shrink-0 text-icon-md text-primary">task</span>
                <span className="flex min-w-0 flex-col font-caption text-caption">
                  <span className="tabular font-mono font-semibold text-on-surface">{t("Action {id}", { id: a.id })}</span>
                  <span className="text-on-surface-variant">{t(a.libelle)}</span>
                </span>
              </Link>
            ))}
            {d.liens.risques.map((r) => (
              <Link key={r.id} href={`/risques/${r.id}`} className={PUCE_LIEN}>
                <span className="material-symbols-outlined mt-0.5 shrink-0 text-icon-md text-risk-eleve-fg">warning</span>
                <span className="flex min-w-0 flex-col font-caption text-caption">
                  <span className="tabular font-mono font-semibold text-on-surface">{t("Risque {id}", { id: r.id })}</span>
                  <span className="text-on-surface-variant">{t(r.libelle)}</span>
                </span>
              </Link>
            ))}
            {d.liens.politiques.map((p) => (
              <Link key={p.code} href="/gouvernance/politiques" className={PUCE_LIEN}>
                <span className="material-symbols-outlined mt-0.5 shrink-0 text-icon-md text-secondary">policy</span>
                <span className="flex min-w-0 flex-col font-caption text-caption">
                  <span className="tabular font-mono font-semibold text-on-surface">{t("Politique {code}", { code: p.code })}</span>
                  <span className="text-on-surface-variant">{t(p.titre)}</span>
                </span>
              </Link>
            ))}
          </div>
        )}
      </Section>

      <Section
        titre={t("Preuves d'exécution")}
        complement={
          <Link href="/preuves" className="flex items-center gap-0.5 font-caption text-caption font-semibold text-primary hover:text-secondary">
            {tr("Coffre-fort des preuves")}
            <span className="material-symbols-outlined text-icon-sm">arrow_forward</span>
          </Link>
        }
      >
        {d.preuves.length === 0 ? (
          <p className="font-caption text-caption text-on-surface-variant">{t("Aucune preuve versée à ce jour.")}</p>
        ) : (
          <ul className="flex flex-col gap-space-xs">
            {d.preuves.map((p) => (
              <li key={p.reference}>
                <Link href="/preuves" className="flex items-center gap-space-sm rounded-lg bg-surface-container-low px-2.5 py-2 transition-colors hover:bg-surface-container">
                  <span className="material-symbols-outlined shrink-0 text-icon-md text-on-surface-variant">{p.icone}</span>
                  <span className="min-w-0 flex-1 truncate font-caption text-caption font-medium text-on-surface">{p.nom}</span>
                  <span className="tabular shrink-0 font-mono text-caption text-on-surface-variant">
                    {p.reference} • {dateCourte(p.date)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section titre={t("Historique")}>
        <ol className="flex flex-col gap-space-sm">
          {[...d.historique].reverse().map((e, i) => (
            <li key={`${e.horodatage}-${i}`} className="flex items-start gap-space-sm">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface-container-low text-on-surface-variant">
                <span className="material-symbols-outlined text-icon-xs">{e.icone}</span>
              </span>
              <div className="min-w-0 font-caption text-caption">
                <p className="text-on-surface">{t(e.libelle)}</p>
                <p className="text-on-surface-variant">
                  <span className="tabular font-mono">{e.horodatage}</span> • {e.auteur}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </Section>
    </div>
  );
}

/** Pied du tiroir : relance du porteur et constat d'exécution. */
export function PiedDetailDecision({ ligne, onRelancer, onExecuter }: { ligne: LigneDecision; onRelancer: () => void; onExecuter: () => void }) {
  const t = useT();
  const executee = ligne.statutEffectif === "executee";
  return (
    <>
      <button
        type="button"
        onClick={onRelancer}
        disabled={executee}
        className="flex h-9 items-center gap-space-xs rounded-lg bg-surface-container-high px-space-md font-label-md text-label-sm font-semibold text-on-surface transition-colors hover:bg-surface-container disabled:opacity-50"
      >
        <span className="material-symbols-outlined text-icon-sm text-error">send</span>
        {t("Relancer le porteur")}
      </button>
      <button
        type="button"
        onClick={onExecuter}
        disabled={executee}
        className="flex h-9 items-center gap-space-xs rounded-lg bg-primary-container px-space-md font-label-md text-label-sm font-semibold text-on-primary transition-colors hover:bg-primary disabled:opacity-50"
      >
        <span className="material-symbols-outlined text-icon-sm">task_alt</span>
        {executee ? t("Exécutée") : t("Marquer exécutée")}
      </button>
    </>
  );
}
