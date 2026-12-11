"use client";

import Link from "next/link";
import { useState } from "react";
import { useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { Constat, CriticiteConstat, StatutContradictoire } from "@/types/audits";
import { useT } from "@/i18n/client";

const CRITICITE: Record<CriticiteConstat, { libelle: string; icone: string; pastille: string; barre: string }> = {
  majeure: { libelle: "Criticité Majeure", icone: "error", pastille: "bg-tertiary-container text-on-tertiary", barre: "bg-error" },
  moderee: { libelle: "Criticité Modérée", icone: "warning_amber", pastille: "bg-surface-container-high text-on-surface", barre: "bg-surface-tint" },
  mineure: { libelle: "Criticité Mineure", icone: "info", pastille: "bg-secondary-container text-on-secondary-fixed-variant", barre: "bg-secondary" },
};

const STATUT: Record<StatutContradictoire, { libelle: string; classe: string }> = {
  accepte: { libelle: "Contradictoire Accepté", classe: "bg-secondary-container text-on-secondary-fixed-variant" },
  "accepte-reserve": { libelle: "Accepté avec réserve", classe: "bg-secondary-container text-on-secondary-fixed-variant" },
  arbitrage: { libelle: "En arbitrage", classe: "bg-surface-container-high text-on-surface" },
  "attente-reponse": { libelle: "En attente de réponse", classe: "bg-surface-container-high text-on-surface" },
};

type Filtre = "tous" | "majeurs" | "attente" | "valide";

const enAttente = (c: Constat) => c.statut === "arbitrage" || c.statut === "attente-reponse";
const FILTRES: Record<Filtre, (c: Constat) => boolean> = {
  tous: () => true,
  majeurs: (c) => c.criticite === "majeure",
  attente: enAttente,
  valide: (c) => !enAttente(c),
};

const FILTRE_ACTIF = "px-3 py-1 rounded bg-primary-container text-on-primary font-label-sm text-label-sm font-medium shadow-xs";
const FILTRE_INACTIF = "px-3 py-1 rounded bg-surface-container-low text-on-surface-variant hover:text-on-surface hover:bg-surface-container font-label-sm text-label-sm font-medium transition-colors";

/** Menu d'actions d'un constat : recommandation et risques liés. */
function MenuConstat({ constat }: { constat: Constat }) {
  const t = useT();
  const [ouvert, setOuvert] = useState(false);
  const toast = useToast();
  const item = "flex w-full items-center gap-2 px-3 py-1.5 text-left font-body-sm text-body-sm text-on-surface hover:bg-surface-container-low";
  return (
    <div className="relative">
      <button
        type="button"
        aria-label={t("Actions sur le constat {id}", { id: constat.id })}
        aria-expanded={ouvert}
        onClick={() => setOuvert((o) => !o)}
        className="w-7 h-7 rounded flex items-center justify-center hover:bg-surface-container text-outline"
      >
        <span className="material-symbols-outlined text-icon-md">more_vert</span>
      </button>
      {ouvert && (
        <>
          <button type="button" aria-label={t("Fermer le menu")} className="fixed inset-0 z-10 cursor-default" onClick={() => setOuvert(false)} />
          <div role="menu" className="absolute right-0 top-8 z-20 w-64 rounded-lg border border-line bg-surface-container-lowest py-1 shadow-popover">
            <Link role="menuitem" href={`/audits/recommandations#${constat.recommandationId}`} className={item}>
              <span className="material-symbols-outlined text-icon-sm text-primary">task_alt</span>
              {t("Suivre la recommandation {recommandationId}", { recommandationId: constat.recommandationId })}
            </Link>
            {constat.risqueIds.map((r) => (
              <Link key={r} role="menuitem" href={`/risques/${r}`} className={item}>
                <span className="material-symbols-outlined text-icon-sm text-primary">crisis_alert</span>
                {t("Ouvrir le risque lié {r}", { r })}
              </Link>
            ))}
            <button
              type="button"
              role="menuitem"
              className={item}
              onClick={() => {
                setOuvert(false);
                toast({ title: `Fiche ${constat.id} exportée`, description: "PDF horodaté ajouté au dossier de mission." });
              }}
            >
              <span className="material-symbols-outlined text-icon-sm text-primary">picture_as_pdf</span>
              {t("Exporter la fiche constat (PDF)")}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function CarteConstat({ constat: c }: { constat: Constat }) {
  const t = useT();
  const crit = CRITICITE[c.criticite];
  const statut = STATUT[c.statut];
  return (
    <article id={c.id} className="bg-surface-container-lowest rounded-xl p-space-xl shadow-xs hover:shadow-md transition-shadow relative space-y-space-md">
      <div className={cn("absolute top-0 left-0 bottom-0 w-1.5 rounded-l-xl", crit.barre)} />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pl-2">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-caption text-caption font-bold px-2 py-0.5 rounded bg-surface-container text-primary tabular">{c.id}</span>
          <span className={cn("px-2.5 py-0.5 rounded font-label-sm text-label-sm font-semibold flex items-center gap-1", crit.pastille)}>
            <span className="material-symbols-outlined text-icon-xs">{crit.icone}</span>
            {t(crit.libelle)}
          </span>
          <span className="text-caption font-caption text-on-surface-variant">{c.reference}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className={cn("px-2 py-0.5 rounded font-caption text-caption font-semibold", statut.classe)}>{t(statut.libelle)}</span>
          <MenuConstat constat={c} />
        </div>
      </div>
      <div className="pl-2 space-y-space-sm">
        <div>
          <span className="font-caption text-caption uppercase tracking-wider text-outline font-semibold block">{t("Fait Constaté & Preuves")}</span>
          <p className="font-body-md text-body-md font-medium text-on-surface leading-snug pt-0.5">{c.fait}</p>
        </div>
        <div className="bg-surface-container-low rounded-lg p-space-md space-y-1">
          <div className="flex items-center justify-between">
            <span className="font-caption text-caption uppercase tracking-wider font-semibold text-primary flex items-center gap-1">
              <span className="material-symbols-outlined text-icon-sm">forum</span>
              {t("Position contradictoire de la Direction Audité")}
            </span>
            <span className="font-caption text-caption text-outline">{c.position.direction}</span>
          </div>
          <p className="font-body-sm text-body-sm text-on-surface-variant italic">«&nbsp;{t(c.position.texte)}&nbsp;»</p>
        </div>
        <RecommandationPrescrite constat={c} />
      </div>
    </article>
  );
}

function RecommandationPrescrite({ constat: c }: { constat: Constat }) {
  const t = useT();
  return (
    <div className="bg-surface-container rounded-lg p-space-md flex flex-col md:flex-row md:items-center justify-between gap-space-md">
      <div className="space-y-1 max-w-xl">
        <div className="flex items-center gap-1.5">
          <Link href={`/audits/recommandations#${c.recommandationId}`} className="font-caption text-caption font-bold text-primary hover:underline tabular">
            {c.recommandationId}
          </Link>
          <span className="font-caption text-caption text-outline">{t("• Recommandation prescrite")}</span>
        </div>
        <p className="font-body-sm text-body-sm font-semibold text-primary leading-tight">{c.libelleRecommandation}</p>
      </div>
      <div className="flex md:flex-col items-center md:items-end justify-between md:justify-center shrink-0 border-t border-outline-variant/40 md:border-t-0 pt-2 md:pt-0">
        <div className="text-right">
          <span className="font-caption text-caption text-outline block">{t("Responsable d'action")}</span>
          <span className="font-label-sm text-label-sm font-semibold text-on-surface">{c.responsable.nom}</span>
          <span className="font-caption text-caption text-on-surface-variant block">{c.responsable.fonction}</span>
        </div>
        <div className="mt-1 flex items-center gap-1 text-primary">
          <span className="material-symbols-outlined text-icon-sm">event</span>
          <span className="font-caption text-caption font-bold tabular">{c.echeance}</span>
        </div>
      </div>
    </div>
  );
}

/** Tableau des constats : répartition, filtres et cartes constat / recommandation. */
export function TableauConstats({ constats }: { constats: Constat[] }) {
  const t = useT();
  const [filtre, setFiltre] = useState<Filtre>("tous");
  const toast = useToast();
  const compte = (f: Filtre) => constats.filter(FILTRES[f]).length;
  const parCriticite = (k: CriticiteConstat) => constats.filter((c) => c.criticite === k).length;
  const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? "s" : ""}`;
  const liste = constats.filter(FILTRES[filtre]);
  const filtres: { id: Filtre; libelle: string }[] = [
    { id: "tous", libelle: t("Tous les constats ({v1})", { v1: compte("tous") }) },
    { id: "majeurs", libelle: t("Majeurs ({v1})", { v1: compte("majeurs") }) },
    { id: "attente", libelle: t("En attente réponse ({v1})", { v1: compte("attente") }) },
    { id: "valide", libelle: t("Contradictoire validé ({v1})", { v1: compte("valide") }) },
  ];
  return (
    <div className="lg:col-span-8 flex flex-col gap-space-xl">
      <section className="bg-surface-container-lowest rounded-xl p-space-xl shadow-xs space-y-space-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-md">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h2 className="font-headline-sm text-headline-sm text-on-surface">{t("Tableau des Constats & Recommandations")}</h2>
              <span className="px-2 py-0.5 rounded bg-surface-container-high font-label-sm text-label-sm font-bold text-primary tabular">{constats.length}</span>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant">{t("Observations formalisées, positions contradictoires des directions audités et plans d'action prescrits.")}</p>
          </div>
          <div className="flex items-center gap-1.5 self-start sm:self-auto">
            <span className="font-caption text-caption text-on-surface-variant font-medium">{t("Répartition :")}</span>
            <span className="px-2 py-0.5 rounded bg-tertiary-container text-on-tertiary font-caption text-caption font-bold">{pluriel(parCriticite("majeure"), t("Majeur"))}</span>
            <span className="px-2 py-0.5 rounded bg-surface-container-highest text-on-surface font-caption text-caption font-bold">{pluriel(parCriticite("moderee"), t("Modéré"))}</span>
            <span className="px-2 py-0.5 rounded bg-secondary-container text-on-secondary-fixed-variant font-caption text-caption font-bold">{pluriel(parCriticite("mineure"), t("Mineur"))}</span>
          </div>
        </div>
        <div className="flex items-center justify-between flex-wrap gap-2 pt-1">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0" role="group" aria-label={t("Filtrer les constats")}>
            {filtres.map((f) => (
              <button key={f.id} type="button" aria-pressed={filtre === f.id} onClick={() => setFiltre(f.id)} className={filtre === f.id ? FILTRE_ACTIF : FILTRE_INACTIF}>
                {t(f.libelle)}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => toast({ title: "Nouveau constat créé", description: "Brouillon CST-2025-06 ouvert pour la mission AUD-2025-03." })}
            className="flex items-center gap-1 text-primary hover:text-primary-container font-label-sm text-label-sm font-semibold transition-colors"
          >
            <span className="material-symbols-outlined text-icon-sm">add</span>
            <span>{t("Nouveau constat")}</span>
          </button>
        </div>
      </section>
      <div className="flex flex-col gap-space-xl">
        {liste.map((c) => (
          <CarteConstat key={c.id} constat={c} />
        ))}
        {liste.length === 0 && <p className="bg-surface-container-lowest rounded-xl p-space-lg shadow-xs font-body-sm text-body-sm text-on-surface-variant">{t("Aucun constat pour ce filtre.")}</p>}
      </div>
    </div>
  );
}
