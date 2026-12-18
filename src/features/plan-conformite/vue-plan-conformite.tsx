"use client";

import { type FormEvent, type ReactNode, startTransition, useActionState, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, Icon, Modal, useToast, ChampFichier } from "@/components/ui";
import { BarreOnglets, classeOnglet, IconeOnglet, PastilleOnglet } from "@/components/layout/barre-onglets";
import { ConfirmationMfa, demandeMfa } from "@/features/commun/confirmation-mfa";
import { type ChampOp, Op } from "@/features/commun/operation-champs";
import type { EtatOperation } from "@/features/risques/operation";
import type { DerogationPlan, EntitePlan, EtatExigence, ExigencePlan, ObjetLie, PlanConformiteReel, ReferentielPlan, StatutExigence } from "@/lib/api/plan-conformite-reel";
import { cn } from "@/lib/cn";
import { useLangue, useT } from "@/i18n/client";

/** Pourcentage à la typographie de la langue : « 4 % » en français, « 4% » en anglais. */
function usePct() {
  const langue = useLangue();
  return (n: number | null) => (n === null ? "—" : langue === "en" ? `${n}%` : `${n} %`);
}
/** Formats de date dans la langue de l’interface. */
function useFormats() {
  const loc = useLangue() === "en" ? "en-GB" : "fr-FR";
  return {
    mois: new Intl.DateTimeFormat(loc, { month: "short" }),
    jour: new Intl.DateTimeFormat(loc, { day: "numeric", month: "short", year: "numeric" }),
  };
}
import { operationConformite as action, televerserPreuves } from "./actions-conformite";
import { ImporterReferentiel } from "./import-referentiel";

/*
 * Plan de conformité (mode API), en trois onglets : Programme (synthèse, prochaines étapes, cartes des référentiels),
 * Exigences (référentiel, exigences par chapitre et fiche d’évaluation), Dérogations (états et frise sur 12 mois).
 */

/** Même clé que le chargement serveur : . */
const cleEtat = (entite: string, referentiel: string) => `${entite}|${referentiel}`;
const CARTE = "min-w-0 rounded-xl bg-surface-container-lowest shadow-xs";
const LBL = "text-mini font-semibold tracking-wide text-outline uppercase";

type DefStatut = {
  cle: StatutExigence;
  libelle: string;
  pluriel: string;
  icone: string;
  couleur: string;
  trait: string;
  barre: string;
  pastille: string;
  bord: string;
  regle: string;
  regleTon: string;
};
const DEFS: DefStatut[] = [
  {
    cle: "compliant",
    libelle: "Conforme",
    pluriel: "Conformes",
    icone: "check_circle",
    couleur: "text-success",
    trait: "stroke-success",
    barre: "bg-success",
    pastille: "bg-success-tint text-success",
    bord: "border-success",
    regle: "« Conforme » exige une preuve valide ou un contrôle efficace.",
    regleTon: "bg-success-tint text-success",
  },
  {
    cle: "partially",
    libelle: "Partiellement",
    pluriel: "Partielles",
    icone: "contrast",
    couleur: "text-warning",
    trait: "stroke-warning",
    barre: "bg-warning",
    pastille: "bg-warning-tint text-warning",
    bord: "border-warning",
    regle: "Précisez ce qui manque dans la justification.",
    regleTon: "bg-warning-tint text-warning",
  },
  {
    cle: "non-compliant",
    libelle: "Non conforme",
    pluriel: "Non conformes",
    icone: "cancel",
    couleur: "text-danger",
    trait: "stroke-danger",
    barre: "bg-danger",
    pastille: "bg-danger-tint text-danger",
    bord: "border-danger",
    regle: "Décrivez l’écart constaté dans la justification.",
    regleTon: "bg-danger-tint text-danger",
  },
  {
    cle: "not-applicable",
    libelle: "Non applicable",
    pluriel: "Non applicables",
    icone: "block",
    couleur: "text-outline",
    trait: "stroke-outline",
    barre: "bg-outline",
    pastille: "bg-surface-container text-on-surface-variant",
    bord: "border-outline",
    regle: "La non-applicabilité sera soumise à approbation avant d’être retenue.",
    regleTon: "bg-surface-container text-on-surface-variant",
  },
  {
    cle: "not-assessed",
    libelle: "Non évaluée",
    pluriel: "Non évaluées",
    icone: "radio_button_unchecked",
    couleur: "text-outline-variant",
    trait: "stroke-line",
    barre: "bg-line",
    pastille: "bg-surface-container text-ink-muted",
    bord: "border-line",
    regle: "Choisissez un statut : la justification est obligatoire.",
    regleTon: "bg-canvas text-ink-muted",
  },
];
const DEF = Object.fromEntries(DEFS.map((d) => [d.cle, d])) as Record<StatutExigence, DefStatut>;
const NON_EVALUEE: EtatExigence = { statut: "not-assessed", date: "", perimee: false, derogation: false, evaluationId: "", naEnAttente: false };
const DECISION = [
  { value: "true", label: "Approuver", description: "La demande est retenue.", icone: "check_circle" },
  { value: "false", label: "Refuser", description: "La demande est écartée.", icone: "cancel" },
];
/** Décision à quatre yeux (non-applicabilité, dérogation) : cartes de choix, instance et motif. */
const CHAMPS_DECISION: ChampOp[] = [
  { nom: "approve", label: "Décision", type: "cartes", options: DECISION, requis: true },
  { nom: "instance", label: "Instance de décision", aide: "Ex. : Comité des risques du 12 mars." },
  { nom: "reason", label: "Motif", type: "zone" },
];
/** Compte des statuts et taux de conformité (conformes / exigences hors non-applicables). */
type Bilan = { total: number; comptes: Record<StatutExigence, number>; taux: number | null; perimees: number; naEnAttente: number };
function bilan(paires: { r: ReferentielPlan; etat?: { items: Record<string, EtatExigence>; perimees: number; naEnAttente: number } }[]): Bilan {
  const comptes = Object.fromEntries(DEFS.map((d) => [d.cle, 0])) as Record<StatutExigence, number>;
  let total = 0;
  let perimees = 0;
  let naEnAttente = 0;
  for (const { r, etat } of paires) {
    for (const c of r.codes) comptes[(etat?.items[c] ?? NON_EVALUEE).statut]++;
    total += r.codes.length;
    perimees += etat?.perimees ?? 0;
    naEnAttente += etat?.naEnAttente ?? 0;
  }
  const base = total - comptes["not-applicable"];
  return { total, comptes, taux: base > 0 ? Math.round((comptes.compliant / base) * 100) : null, perimees, naEnAttente };
}

/** Libellé au singulier ou au pluriel selon le nombre. */
const nombre = (t: (s: string, v?: Record<string, string | number>) => string, n: number, un: string, plusieurs: string) => t(n > 1 ? plusieurs : un, { n });

function Pastille({ className, children }: { className: string; children: ReactNode }) {
  return <span className={cn("inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-mini font-semibold whitespace-nowrap", className)}>{children}</span>;
}

/** Barre empilée des cinq statuts. */
function BarreStatuts({ comptes, total, className }: { comptes: Record<StatutExigence, number>; total: number; className?: string }) {
  if (!total) return <div className={cn("rounded-full bg-surface-container", className)} />;
  return (
    <div className={cn("flex gap-0.5 overflow-hidden rounded-full", className)}>
      {DEFS.filter((d) => comptes[d.cle]).map((d) => (
        <span key={d.cle} className={d.barre} style={{ flexGrow: comptes[d.cle] }} />
      ))}
    </div>
  );
}

/** Anneau des cinq statuts, taux au centre. */
function AnneauStatuts({ b }: { b: Bilan }) {
  const t = useT();
  const pct = usePct();
  const r = 72;
  const c = 2 * Math.PI * r;
  const presents = DEFS.filter((d) => b.comptes[d.cle]);
  const longueurs = presents.map((d) => (b.comptes[d.cle] / b.total) * c);
  const arcs = presents.map((d, i) => ({
    cle: d.cle,
    trait: d.trait,
    dash: `${Math.max(longueurs[i] - 3, 0.1)} ${c}`,
    offset: -longueurs.slice(0, i).reduce((x, y) => x + y, 0),
  }));
  return (
    <svg role="img" aria-label={t("Répartition des exigences par statut")} viewBox="0 0 176 176" className="h-37 w-37 shrink-0">
      <circle cx="88" cy="88" r={r} fill="none" strokeWidth="16" className="stroke-surface-container" />
      {arcs.map((a) => (
        <circle key={a.cle} cx="88" cy="88" r={r} fill="none" strokeWidth="16" strokeDasharray={a.dash} strokeDashoffset={a.offset} transform="rotate(-90 88 88)" className={a.trait} />
      ))}
      <text x="88" y="86" textAnchor="middle" className="fill-primary text-headline-xl font-bold tabular">
        {pct(b.taux)}
      </text>
      <text x="88" y="106" textAnchor="middle" className="fill-ink-muted text-mini">
        {t("conformité")}
      </text>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Entité évaluée : liste déroulante                                   */
/* ------------------------------------------------------------------ */

function MenuEntites({ entites, choisie, onChoisir, taux }: { entites: EntitePlan[]; choisie: EntitePlan | undefined; onChoisir: (id: string) => void; taux: (id: string) => number | null }) {
  const t = useT();
  const pct = usePct();
  const [ouvert, setOuvert] = useState(false);
  const [q, setQ] = useState("");
  const boite = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ouvert) return;
    const fermer = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !boite.current?.contains(e.target as Node)) setOuvert(false);
    };
    document.addEventListener("mousedown", fermer);
    document.addEventListener("keydown", fermer);
    return () => {
      document.removeEventListener("mousedown", fermer);
      document.removeEventListener("keydown", fermer);
    };
  }, [ouvert]);
  const ids = new Set(entites.map((e) => e.id));
  const filtre = (e: EntitePlan) => !q.trim() || e.nom.toLowerCase().includes(q.trim().toLowerCase());
  const groupes = [
    { titre: t("Maison mère"), racine: true, entites: entites.filter((e) => !e.parentId || !ids.has(e.parentId)).filter(filtre) },
    { titre: t("Filiales"), racine: false, entites: entites.filter((e) => e.parentId && ids.has(e.parentId)).filter(filtre) },
  ].filter((g) => g.entites.length);
  return (
    <div ref={boite} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={ouvert}
        onClick={() => setOuvert(!ouvert)}
        className={cn(
          "flex h-9 items-center gap-space-sm rounded-lg border bg-surface-container-lowest pr-2.5 pl-space-md text-compact transition-shadow",
          ouvert ? "border-forest-secondary ring-3 ring-forest-secondary/15" : "border-line hover:border-outline-variant",
        )}
      >
        <Icon name="domain" size="md" className="text-forest-secondary" />
        <span className="text-ink-muted">{t("Entité évaluée :")}</span>
        <span className="max-w-48 truncate font-semibold text-primary">{choisie?.nom ?? "—"}</span>
        <Icon name={ouvert ? "expand_less" : "expand_more"} size="md" className="text-ink-muted" />
      </button>
      {ouvert && (
        <div role="listbox" aria-label={t("Entité évaluée")} className="absolute top-11 right-0 z-30 w-80 rounded-xl border border-line bg-surface-container-lowest p-1.5 shadow-lg">
          {entites.length > 6 && (
            <label className="mb-1 flex h-8 items-center gap-space-sm rounded-lg bg-canvas px-space-sm text-body-sm">
              <Icon name="search" size="sm" className="text-outline" />
              <input
                autoFocus
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={t("Rechercher une entité…")}
                aria-label={t("Rechercher une entité")}
                className="w-full bg-transparent outline-none"
              />
            </label>
          )}
          {groupes.map((g) => (
            <div key={g.titre}>
              <p className={cn(LBL, "px-2.5 pt-2 pb-1")}>{g.titre}</p>
              {g.entites.map((e) => {
                const actif = e.id === choisie?.id;
                const tx = taux(e.id);
                return (
                  <button
                    key={e.id}
                    type="button"
                    role="option"
                    aria-selected={actif}
                    onClick={() => {
                      onChoisir(e.id);
                      setOuvert(false);
                    }}
                    className={cn("flex w-full items-center gap-2.5 rounded-lg py-2 pr-2.5 text-left transition-colors", g.racine ? "pl-2.5" : "pl-5", actif ? "bg-forest-tint/60" : "hover:bg-canvas")}
                  >
                    <Icon name={g.racine ? "apartment" : "subdirectory_arrow_right"} size="md" className={g.racine ? "text-primary-container" : "text-outline-variant"} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-compact font-semibold text-ink">{e.nom}</span>
                      <span className="mt-1 flex items-center gap-space-sm">
                        <span className="h-1 w-22 overflow-hidden rounded-full bg-surface-container">
                          <span className={cn("block h-full", (tx ?? 0) >= 60 ? "bg-success" : "bg-warning")} style={{ width: `${tx ?? 0}%` }} />
                        </span>
                        <span className="text-mini text-ink-muted tabular">
                          {pct(tx)}
                          {e.juridiction && ` · ${e.juridiction}`}
                        </span>
                      </span>
                    </span>
                    {actif && <Icon name="check" size="md" className="text-primary-container" />}
                  </button>
                );
              })}
            </div>
          ))}
          {!groupes.length && <p className="px-2.5 py-space-md text-body-sm text-ink-muted">{t("Aucune entité ne correspond.")}</p>}
          <p className="mt-1 border-t border-surface-container px-2.5 pt-2 pb-1 text-mini text-outline">{t("Taux de conformité de chaque entité, tous référentiels confondus")}</p>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Synthèse et prochaines étapes                                       */
/* ------------------------------------------------------------------ */

function Synthese({ b, entite, aDecider, onEvaluer, onNa, onDerogations }: { b: Bilan; entite: string; aDecider: number; onEvaluer: () => void; onNa: () => void; onDerogations: () => void }) {
  const t = useT();
  const pct = usePct();
  const aEvaluer = b.comptes["not-assessed"];
  const etapes = [
    { icone: "how_to_reg", libelle: t("Non-applicabilités à approuver"), n: b.naEnAttente, agir: onNa },
    { icone: "shield_question", libelle: t("Dérogations à décider"), n: aDecider, agir: onDerogations },
    ...(b.perimees ? [{ icone: "update", libelle: t("Évaluations périmées"), n: b.perimees, agir: onEvaluer }] : []),
  ];
  return (
    <section className={cn(CARTE, "grid grid-cols-1 overflow-hidden lg:grid-cols-[minmax(0,1fr)_23.75rem]")}>
      <div className="flex flex-col gap-2.5 px-space-xl py-space-lg">
        <p className={LBL}>{t("Taux de conformité · {entite}", { entite })}</p>
        <div className="grid flex-1 grid-cols-1 items-center gap-space-lg sm:grid-cols-[9.25rem_minmax(0,1fr)] sm:gap-7">
          <AnneauStatuts b={b} />
          <div className="flex min-w-0 flex-col gap-0.5">
            <ul className="flex flex-col gap-0.5">
              {DEFS.map((d, i) => {
                const n = b.comptes[d.cle];
                const part = b.total ? Math.round((n / b.total) * 100) : 0;
                return (
                  <li key={d.cle} className={cn("grid grid-cols-[8.25rem_minmax(0,1fr)_1.75rem_2.5rem] items-center gap-space-md rounded-lg px-2.5 py-0.75", i === 0 && "bg-forest-tint/40")}>
                    <span className={cn("flex items-center gap-space-sm text-compact text-ink", i === 0 ? "font-semibold" : "font-medium")}>
                      <span className={cn("h-2.25 w-2.25 shrink-0 rounded-lg", d.barre)} />
                      {t(d.pluriel)}
                    </span>
                    <span className="h-1.5 overflow-hidden rounded-full bg-surface-container">
                      <span className={cn("block h-full", d.barre)} style={{ width: `${part}%` }} />
                    </span>
                    <span className={cn("text-right text-regular font-semibold tabular", n ? "text-ink" : "text-outline-variant")}>{n}</span>
                    <span className="text-right text-body-sm text-outline tabular">{pct(part)}</span>
                  </li>
                );
              })}
            </ul>
            <p className="mt-1 px-2.5 text-mini text-outline">
              {t("Taux calculé hors non-applicables · {n} sur {total} exigences conformes", { n: b.comptes.compliant, total: b.total - b.comptes["not-applicable"] })}
            </p>
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-space-sm border-t border-surface-container bg-canvas px-space-lg py-space-md lg:border-t-0 lg:border-l">
        <p className={LBL}>{t("Prochaines étapes")}</p>
        {aEvaluer > 0 ? (
          <button
            type="button"
            onClick={onEvaluer}
            className="flex flex-1 items-center gap-space-md rounded-xl bg-primary-container px-space-md py-space-md text-left text-on-primary transition-opacity hover:opacity-95"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-on-primary/10">
              <Icon name="rule" size="md" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-compact font-semibold">{aEvaluer > 1 ? t("{n} exigences à évaluer", { n: aEvaluer }) : t("{n} exigence à évaluer", { n: aEvaluer })}</span>
              <span className="block text-mini opacity-75">{b.comptes["not-assessed"] === b.total ? t("Aucune évaluation pour {entite}", { entite }) : t("Pour {entite}", { entite })}</span>
            </span>
            <span className="flex items-center gap-1 text-body-sm font-semibold">
              {t("Commencer")}
              <Icon name="arrow_forward" size="sm" />
            </span>
          </button>
        ) : (
          <p className="flex flex-1 items-center gap-space-md rounded-xl bg-success-tint px-space-md py-space-md text-compact font-semibold text-success">
            <Icon name="verified" filled />
            {t("Toutes les exigences sont évaluées.")}
          </p>
        )}
        {etapes.map((e) => (
          <button
            key={e.libelle}
            type="button"
            disabled={!e.n}
            onClick={e.agir}
            className="flex items-center gap-space-md rounded-xl border border-surface-container bg-surface-container-lowest px-space-md py-space-sm text-left enabled:hover:border-line"
          >
            <Icon name={e.icone} size="md" className={e.n ? "text-warning" : "text-outline"} />
            <span className="flex-1 text-body-sm text-on-surface-variant">{e.libelle}</span>
            <span className={cn("text-compact font-semibold tabular", e.n ? "text-ink" : "text-outline")}>{e.n}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Référentiels                                                        */
/* ------------------------------------------------------------------ */

function CartesReferentiels({ referentiels, bilanDe, lien, onEvaluer }: { referentiels: ReferentielPlan[]; bilanDe: (r: ReferentielPlan) => Bilan; lien: (cle: string) => string; onEvaluer: (cle: string) => void }) {
  const t = useT();
  const editeurs = [...new Set(referentiels.map((r) => r.editeur).filter(Boolean))];
  const [editeur, setEditeur] = useState("");
  const visibles = referentiels.filter((r) => !editeur || r.editeur === editeur);
  return (
    <section aria-labelledby="titre-referentiels" className="flex flex-col gap-space-md">
      <div className="flex flex-wrap items-center justify-between gap-space-md">
        <h2 id="titre-referentiels" className="text-headline-sm font-semibold text-primary">
          {t("Référentiels suivis")} <span className="font-medium text-outline tabular">· {referentiels.length}</span>
        </h2>
        {editeurs.length > 1 && (
          <div role="group" aria-label={t("Filtrer par émetteur")} className="flex flex-wrap gap-1.5">
            {["", ...editeurs].map((e) => (
              <button
                key={e || "_"}
                type="button"
                aria-pressed={editeur === e}
                onClick={() => setEditeur(e)}
                className={cn(
                  "h-7.5 rounded-full border px-space-md text-body-sm font-semibold transition-colors",
                  editeur === e ? "border-primary-container bg-forest-tint text-primary" : "border-line bg-surface-container-lowest text-on-surface-variant hover:bg-canvas",
                )}
              >
                {e || t("Tous")}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2 xl:grid-cols-3">
        {visibles.map((r) => {
          const b = bilanDe(r);
          const evaluees = b.total - b.comptes["not-assessed"];
          const reste = b.comptes["not-assessed"];
          return (
            <Link
              key={r.cle}
              href={lien(r.cle)}
              className={cn(CARTE, "group flex flex-col gap-space-md border border-line px-space-lg py-space-md transition-colors hover:border-forest-secondary")}
            >
              <span className="flex flex-wrap items-center justify-between gap-1.5">
                <Pastille className="bg-forest-tint font-mono text-primary-container">{r.cle}</Pastille>
                {r.version && <span className="text-mini text-outline tabular">{r.version}</span>}
              </span>
              <span>
                <span className="line-clamp-3 block text-compact font-semibold text-primary">{r.titre}</span>
                <span className="mt-1 block text-mini text-ink-muted">
                  {[r.editeur, nombre(t, r.chapitres.filter((c) => c.code).length, "{n} chapitre", "{n} chapitres"), nombre(t, r.codes.length, "{n} exigence", "{n} exigences")].filter(Boolean).join(" · ")}
                </span>
              </span>
              <span className="mt-auto block">
                <span className="mb-1 flex justify-between text-mini text-ink-muted">
                  <span className="tabular">{t("{n} / {total} évaluées", { n: evaluees, total: b.total })}</span>
                  <b className="text-ink tabular">{b.taux === null ? "—" : t("{taux} % conformes", { taux: b.taux })}</b>
                </span>
                <BarreStatuts comptes={{ ...b.comptes, "not-assessed": 0 }} total={evaluees} className="h-1.5 bg-surface-container" />
              </span>
              <span className="flex items-center justify-between gap-space-sm border-t border-surface-container pt-space-sm text-body-sm font-semibold">
                <span className={reste ? "text-warning" : "text-success"}>{reste ? t("{n} à évaluer", { n: reste }) : t("Évaluation complète")}</span>
                <span className="flex items-center gap-1 text-forest-secondary group-hover:text-primary">
                  {t("Voir les exigences")}
                  <Icon name="arrow_forward" size="sm" />
                </span>
              </span>
            </Link>
          );
        })}
        <ImporterReferentiel
          referentiels={referentiels}
          onEvaluer={onEvaluer}
          declencheur={(ouvrir) => (
            <button
              type="button"
              onClick={ouvrir}
              className="flex min-h-36 flex-col items-center justify-center gap-1.5 rounded-xl border-(length:--bordure-appuyee) border-dashed border-outline-variant p-space-lg text-center text-on-surface-variant transition-colors hover:bg-surface-container-lowest"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-forest-tint text-primary-container">
                <Icon name="add" />
              </span>
              <span className="text-compact font-semibold">{t("Ajouter un référentiel")}</span>
              <span className="text-body-sm text-ink-muted">{t("Importer un CSV, ou activer un pack réglementaire")}</span>
            </button>
          )}
        />
      </div>
    </section>
  );
}

/** Onglet Exigences : choix du référentiel (colonne sur très grand écran, bande défilante sinon). */
function RailReferentiels({ referentiels, choisi, onChoisir, bilanDe }: { referentiels: ReferentielPlan[]; choisi: string; onChoisir: (cle: string) => void; bilanDe: (r: ReferentielPlan) => Bilan }) {
  const t = useT();
  return (
    <nav aria-label={t("Référentiels")} className={cn(CARTE, "flex gap-1 overflow-x-auto p-space-sm 2xl:sticky 2xl:top-20 2xl:flex-col 2xl:overflow-visible")}>
      <p className={cn(LBL, "hidden px-2.5 pt-1 pb-1.5 2xl:block")}>{t("Référentiel")}</p>
      {referentiels.map((r) => {
        const b = bilanDe(r);
        const evaluees = b.total - b.comptes["not-assessed"];
        const actif = r.cle === choisi;
        return (
          <button
            key={r.cle}
            type="button"
            aria-pressed={actif}
            title={r.titre}
            onClick={() => onChoisir(r.cle)}
            className={cn("flex min-w-44 shrink-0 flex-col gap-1.5 rounded-lg px-2.5 py-space-sm text-left transition-colors 2xl:min-w-0", actif ? "bg-forest-tint" : "hover:bg-canvas")}
          >
            <span className="flex items-center justify-between gap-space-sm">
              <span className={cn("truncate font-mono text-mini font-semibold", actif ? "text-primary" : "text-on-surface-variant")}>{r.cle}</span>
              <span className="text-mini text-outline tabular">
                {evaluees}/{b.total}
              </span>
            </span>
            <span className="h-1 overflow-hidden rounded-full bg-surface-container">
              <span className="block h-full bg-forest-secondary" style={{ width: `${b.total ? (evaluees / b.total) * 100 : 0}%` }} />
            </span>
          </button>
        );
      })}
    </nav>
  );
}

/* ------------------------------------------------------------------ */
/* Exigences : arbre + fiche                                           */
/* ------------------------------------------------------------------ */

type Filtre = "toutes" | StatutExigence;
/** Au-delà de ce nombre d’exigences, un chapitre s’affiche replié. */
const SEUIL_REPLI = 3;
const FILTRES: Filtre[] = ["toutes", "not-assessed", "non-compliant", "partially", "not-applicable"];

function Exigences({
  r,
  etat,
  entite,
  donnees,
  filtre,
  setFiltre,
}: {
  r: ReferentielPlan;
  etat: Record<string, EtatExigence>;
  entite: EntitePlan;
  donnees: PlanConformiteReel;
  filtre: Filtre;
  setFiltre: (f: Filtre) => void;
}) {
  const t = useT();
  const [q, setQ] = useState("");
  const [choisie, setChoisie] = useState("");
  const de = (code: string) => etat[code] ?? NON_EVALUEE;
  const recherche = q.trim().toLowerCase();
  const garde = (x: ExigencePlan) => (filtre === "toutes" || de(x.code).statut === filtre) && (!recherche || `${x.code} ${x.titre} ${x.texte}`.toLowerCase().includes(recherche));
  const chapitres = r.chapitres.map((c) => ({ ...c, visibles: c.exigences.filter(garde) })).filter((c) => c.visibles.length);
  const visibles = chapitres.flatMap((c) => c.visibles);
  const sel = visibles.find((x) => x.code === choisie) ?? visibles[0];
  const chapitreDe = (code: string) => r.chapitres.find((c) => c.exigences.some((x) => x.code === code));
  const suivante = (code: string) => {
    const i = visibles.findIndex((x) => x.code === code);
    const n = visibles[i + 1];
    if (n) setChoisie(n.code);
  };
  const compte = (f: Filtre) => (f === "toutes" ? r.codes.length : r.codes.filter((c) => de(c).statut === f).length);
  // Chapitres repliables : au-delà de 3 exigences, replié d’office, sauf celui de l’exigence ouverte ou pendant une recherche.
  const [plis, setPlis] = useState<Record<string, boolean>>({});
  const ouvert = (c: (typeof chapitres)[number]) => !c.code || !!recherche || c.visibles.some((x) => x.code === sel?.code) || (plis[c.code] ?? c.exigences.length <= SEUIL_REPLI);

  return (
    <section id="exigences" className={cn(CARTE, "scroll-mt-20 overflow-hidden")}>
      <div className="flex flex-col gap-space-md border-b border-surface-container px-space-xl py-space-lg">
        <div>
          <h2 className="text-medium font-semibold text-ink">{t("Exigences · {titre}", { titre: r.titre })}</h2>
          <p className="text-body-sm text-ink-muted">{t("Évaluées pour {entite} · statut daté et historisé", { entite: entite.nom })}</p>
        </div>
        <div className="flex flex-wrap items-center gap-space-sm">
          <label className="flex h-8 min-w-48 flex-1 items-center gap-space-sm rounded-lg border border-line bg-surface-container-lowest px-2.5 text-body-sm focus-within:border-forest-secondary">
            <Icon name="search" size="sm" className="text-outline" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t("Rechercher une exigence")}
              aria-label={t("Rechercher une exigence")}
              className="w-full bg-transparent outline-none placeholder:text-outline"
            />
          </label>
          <div role="group" aria-label={t("Filtrer les exigences")} className="flex flex-wrap gap-1.5">
            {FILTRES.map((f) => {
              const actif = f === filtre;
              return (
                <button
                  key={f}
                  type="button"
                  aria-pressed={actif}
                  onClick={() => setFiltre(f)}
                  className={cn(
                    "inline-flex h-8 items-center gap-1 rounded-full border px-space-md text-body-sm font-semibold whitespace-nowrap transition-colors",
                    actif ? "border-primary-container bg-forest-tint text-primary" : "border-line bg-surface-container-lowest text-on-surface-variant hover:bg-canvas",
                  )}
                >
                  {f === "toutes" ? t("Toutes") : t(DEF[f].pluriel)}
                  <span className="tabular">{compte(f)}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {r.codes.length === 0 ? (
        <p className="p-space-xl text-body-sm text-ink-muted">{t("Aucune exigence dans ce référentiel.")}</p>
      ) : (
        <div className="grid grid-cols-1 lg:min-h-125 lg:grid-cols-[25rem_minmax(0,1fr)]">
          <div className="flex flex-col gap-space-sm border-surface-container p-2.5 lg:border-r">
            {chapitres.length === 0 && <p className="p-space-lg text-body-sm text-ink-muted">{t("Aucune exigence ne correspond.")}</p>}
            {chapitres.map((c) => {
              const evaluees = c.exigences.filter((x) => de(x.code).statut !== "not-assessed").length;
              const estOuvert = ouvert(c);
              const idListe = `chapitre-${r.cle}-${c.code}`;
              return (
                <div key={c.code || "_"}>
                  {c.code && (
                    <button
                      type="button"
                      aria-expanded={estOuvert}
                      aria-controls={idListe}
                      onClick={() => setPlis((p) => ({ ...p, [c.code]: !estOuvert }))}
                      className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-space-sm text-left transition-colors hover:bg-canvas"
                    >
                      <Icon name="chevron_right" size="md" className={cn("text-outline transition-transform", estOuvert && "rotate-90")} />
                      <span className="flex h-6.5 min-w-6.5 items-center justify-center rounded-lg bg-primary px-1 font-mono text-body-sm font-bold text-on-primary">{c.code}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-compact font-semibold">{c.titre}</span>
                        <span className="block text-mini text-ink-muted">{t("{n} / {total} évaluées", { n: evaluees, total: c.exigences.length })}</span>
                      </span>
                      <span className="h-1.25 w-13.5 overflow-hidden rounded-full bg-surface-container">
                        <span className="block h-full bg-forest-secondary" style={{ width: `${(evaluees / c.exigences.length) * 100}%` }} />
                      </span>
                    </button>
                  )}
                  <ul id={idListe} hidden={!estOuvert} className={cn("flex flex-col gap-1", c.code && "ml-12.5 border-l border-line pl-space-md")}>
                    {c.visibles.map((x) => {
                      const actif = x.code === sel?.code;
                      const e = de(x.code);
                      return (
                        <li key={x.code}>
                          <button
                            type="button"
                            aria-pressed={actif}
                            onClick={() => setChoisie(x.code)}
                            className={cn(
                              "grid w-full grid-cols-[2.75rem_minmax(0,1fr)_auto] items-center gap-space-sm rounded-xl border px-space-md py-2.5 text-left transition-colors",
                              actif ? "border-secondary-fixed-dim bg-forest-tint/60" : "border-transparent hover:bg-canvas",
                            )}
                          >
                            <span className="truncate font-mono text-body-sm font-semibold text-forest-secondary">{x.code}</span>
                            <span className="text-compact font-semibold text-ink">{x.titre || x.code}</span>
                            <Pastille className={DEF[e.statut].pastille}>
                              {e.naEnAttente ? t("NA en attente") : t(DEF[e.statut].libelle)}
                              {e.perimee && <Icon name="update" size="xs" />}
                            </Pastille>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
          {sel ? (
            <FicheEvaluation
              key={`${entite.id}|${r.cle}|${sel.code}`}
              r={r}
              x={sel}
              chapitre={chapitreDe(sel.code)}
              etat={de(sel.code)}
              entite={entite}
              preuves={donnees.preuves}
              controles={donnees.controles}
              aSuivante={visibles.findIndex((v) => v.code === sel.code) < visibles.length - 1}
              onSuivante={() => suivante(sel.code)}
            />
          ) : (
            <div className="hidden lg:block" />
          )}
        </div>
      )}
    </section>
  );
}


/** Pastille d’état d’une preuve (validité) ou d’un contrôle (efficacité). */
const ETAT_OBJET: Record<string, { libelle: string; ton: string; bon: boolean }> = {
  valid: { libelle: "Valide", ton: "bg-success-tint text-success", bon: true },
  expiring: { libelle: "Expire bientôt", ton: "bg-warning-tint text-warning", bon: true },
  expired: { libelle: "Expirée", ton: "bg-danger-tint text-danger", bon: false },
  invalid: { libelle: "Invalide", ton: "bg-danger-tint text-danger", bon: false },
  "no-expiry": { libelle: "Sans échéance", ton: "bg-success-tint text-success", bon: true },
  unset: { libelle: "Échéance non fixée", ton: "bg-surface-container text-on-surface-variant", bon: false },
  effective: { libelle: "Efficace", ton: "bg-success-tint text-success", bon: true },
  "partially-effective": { libelle: "Partiellement efficace", ton: "bg-warning-tint text-warning", bon: false },
  ineffective: { libelle: "Inefficace", ton: "bg-danger-tint text-danger", bon: false },
  untested: { libelle: "Non testé", ton: "bg-surface-container text-on-surface-variant", bon: false },
};
const NATURE: Record<string, string> = { manual: "Manuel", automated: "Automatisé", "semi-automated": "Semi-automatisé", "it-dependent": "Dépendant de l’informatique" };

type GenreSelection = "preuve" | "controle";
const TEXTES_SELECTION: Record<
  GenreSelection,
  {
    bouton: string;
    titre: string;
    recherche: string;
    tous: string;
    choisis: string;
    bon: string;
    vide: string;
    aucun: string;
    un: string;
    plusieurs: string;
    valider: string;
    validerUn: string;
    icone: string;
  }
> = {
  preuve: {
    bouton: "Joindre une preuve",
    titre: "Joindre des preuves",
    recherche: "Rechercher une preuve (nom, référence)",
    tous: "Toutes",
    choisis: "Sélectionnées",
    bon: "Valides",
    vide: "Aucune preuve ne correspond.",
    aucun: "Aucune preuve sélectionnée",
    un: "1 preuve sélectionnée",
    plusieurs: "{n} preuves sélectionnées",
    valider: "Joindre {n} preuves",
    validerUn: "Joindre 1 preuve",
    icone: "attach_file",
  },
  controle: {
    bouton: "Relier un contrôle",
    titre: "Relier des contrôles",
    recherche: "Rechercher un contrôle (titre, référence)",
    tous: "Tous",
    choisis: "Sélectionnés",
    bon: "Efficaces",
    vide: "Aucun contrôle ne correspond.",
    aucun: "Aucun contrôle sélectionné",
    un: "1 contrôle sélectionné",
    plusieurs: "{n} contrôles sélectionnés",
    valider: "Relier {n} contrôles",
    validerUn: "Relier 1 contrôle",
    icone: "fact_check",
  },
};

/**
 * Choix des preuves ou des contrôles cités par l’évaluation : bouton + étiquettes sur la fiche,
 * sélection dans une fenêtre modale (recherche, filtres, liste à cocher), validée ou annulée d’un bloc.
 */
function Selecteur({
  genre,
  contexte,
  entiteId,
  objets: objetsCharges,
  choisis,
  setChoisis,
}: {
  genre: GenreSelection;
  contexte: string;
  entiteId: string;
  objets: ObjetLie[];
  choisis: string[];
  setChoisis: (ids: string[]) => void;
}) {
  const t = useT();
  const { jour } = useFormats();
  const txt = TEXTES_SELECTION[genre];
  const [ouvert, setOuvert] = useState(false);
  // Preuves téléversées depuis la fenêtre : affichées en tête jusqu’à ce que le rechargement serveur les inclue.
  const [deposees, setDeposees] = useState<ObjetLie[]>([]);
  const objets = [...deposees.filter((d) => !objetsCharges.some((o) => o.id === d.id)), ...objetsCharges];
  const [envoi, setEnvoi] = useState<{ enCours: boolean; erreur?: string; ok?: string }>({ enCours: false });
  const televerser = async (fichiers: File[] | FileList | null) => {
    if (!fichiers?.length) return;
    const form = new FormData();
    form.set("entityId", entiteId);
    for (const f of Array.from(fichiers)) form.append("fichiers", f);
    setEnvoi({ enCours: true });
    try {
      const r = await televerserPreuves(form);
      const nouvelles = r.deposees ?? [];
      if (nouvelles.length) {
        setDeposees((d) => [...nouvelles, ...d.filter((x) => !nouvelles.some((n) => n.id === x.id))]);
        setBrouillon((b) => [...b, ...nouvelles.map((n) => n.id).filter((id) => !b.includes(id))]);
        setFiltre("tous");
        setQ("");
      }
      setEnvoi({ enCours: false, erreur: r.erreur, ok: r.ok });
    } catch {
      setEnvoi({ enCours: false, erreur: "Le téléversement a échoué : réessayez." });
    } finally {
    }
  };
  const [brouillon, setBrouillon] = useState<string[]>([]);
  const [q, setQ] = useState("");
  const [filtre, setFiltre] = useState<"tous" | "choisis" | "bons">("tous");
  const ouvrir = () => {
    setBrouillon(choisis);
    setQ("");
    setFiltre("tous");
    setEnvoi({ enCours: false });
    setOuvert(true);
  };
  const valider = () => {
    setChoisis(brouillon);
    setOuvert(false);
  };
  const basculer = (id: string) => setBrouillon((b) => (b.includes(id) ? b.filter((c) => c !== id) : [...b, id]));
  const recherche = q.trim().toLowerCase();
  const liste = objets.filter(
    (o) => (!recherche || `${o.libelle} ${o.reference}`.toLowerCase().includes(recherche)) && (filtre === "tous" || (filtre === "choisis" ? brouillon.includes(o.id) : ETAT_OBJET[o.etat]?.bon)),
  );
  const nbBons = objets.filter((o) => ETAT_OBJET[o.etat]?.bon).length;
  const filtres = [
    { cle: "tous" as const, libelle: t(txt.tous), n: objets.length },
    { cle: "choisis" as const, libelle: t(txt.choisis), n: brouillon.length },
    { cle: "bons" as const, libelle: t(txt.bon), n: nbBons },
  ];
  const detail = (o: ObjetLie) =>
    [
      o.reference,
      genre === "preuve" ? o.genre : t(NATURE[o.genre] ?? o.genre),
      o.date &&
        (genre === "preuve" ? t("reçue le {date}", { date: jour.format(new Date(`${o.date}T00:00:00`)) }) : t("validé le {date}", { date: jour.format(new Date(`${o.date}T00:00:00`)) })),
    ]
      .filter(Boolean)
      .join(" · ");

  return (
    <div className="flex flex-col gap-1.5">
      {choisis.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {choisis.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setChoisis(choisis.filter((c) => c !== id))}
              className="inline-flex max-w-full items-center gap-1 rounded-lg bg-forest-tint px-2 py-1 text-body-sm text-primary-container"
              title={t("Retirer")}
            >
              <span className="truncate">{objets.find((o) => o.id === id)?.libelle ?? id}</span>
              <Icon name="close" size="xs" />
            </button>
          ))}
        </div>
      )}
      <button
        type="button"
        onClick={ouvrir}
        className="flex items-center gap-space-sm rounded-lg border border-dashed border-line px-space-md py-space-sm text-left text-body-sm font-semibold text-forest-secondary hover:bg-canvas"
      >
        <Icon name={txt.icone} size="sm" />
        {t(txt.bouton)}
        {choisis.length > 0 && <span className="ml-auto rounded-full bg-forest-tint px-2 text-mini text-primary-container tabular">{choisis.length}</span>}
      </button>

      <Modal
        open={ouvert}
        onClose={() => setOuvert(false)}
        title={t(txt.titre)}
        description={contexte}
        className="max-w-xl"
        footer={
          <>
            <span className="mr-auto flex items-center gap-space-sm text-body-sm text-ink-muted">
              {brouillon.length === 0 ? t(txt.aucun) : brouillon.length === 1 ? t(txt.un) : t(txt.plusieurs, { n: brouillon.length })}
              {brouillon.length > 0 && (
                <button type="button" onClick={() => setBrouillon([])} className="font-semibold text-forest-secondary underline-offset-2 hover:underline">
                  {t("Tout désélectionner")}
                </button>
              )}
            </span>
            <Button variant="secondary" onClick={() => setOuvert(false)}>
              {t("Annuler")}
            </Button>
            <Button icon="check" onClick={valider}>
              {brouillon.length === 0 ? t("Valider") : brouillon.length === 1 ? t(txt.validerUn) : t(txt.valider, { n: brouillon.length })}
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-space-md">
          <div className="flex items-center gap-space-sm">
            <label className="relative flex min-w-0 flex-1 items-center">
              <Icon name="search" size="sm" className="pointer-events-none absolute left-space-md text-outline" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={t(txt.recherche)}
                aria-label={t(txt.recherche)}
                autoFocus
                className="h-10 w-full rounded-lg border border-line bg-surface-container-lowest pr-space-md pl-9 text-compact outline-none focus:border-forest-secondary"
              />
            </label>
          </div>
          {genre === "preuve" && (envoi.erreur || envoi.ok) && (
            <p
              role={envoi.erreur ? "alert" : "status"}
              className={cn("rounded-lg px-space-md py-space-sm text-body-sm", envoi.erreur ? "bg-error-container text-on-error-container" : "bg-success-tint text-success")}
            >
              {t(envoi.erreur ?? envoi.ok ?? "")}
            </p>
          )}
          {genre === "preuve" && (
            <ChampFichier
              compact
              immediat
              multiple
              desactive={envoi.enCours}
              accept=".pdf,.png,.jpg,.jpeg,.heic,.docx,.xlsx,.csv,.txt"
              titre={envoi.enCours ? t("Téléversement…") : t("Téléverser une nouvelle preuve")}
              aide={t("25 Mo au plus · déposée sur l’entité évaluée, puis cochée")}
              onFichiers={televerser}
            />
          )}
          <div className="flex flex-wrap gap-1.5">
            {filtres.map((f) => (
              <button
                key={f.cle}
                type="button"
                aria-pressed={filtre === f.cle}
                onClick={() => setFiltre(f.cle)}
                className={cn(
                  "rounded-full border px-space-md py-1 text-body-sm",
                  filtre === f.cle ? "border-primary-container bg-primary-container text-on-primary" : "border-line text-on-surface-variant hover:bg-canvas",
                )}
              >
                {f.libelle} · <span className="tabular">{f.n}</span>
              </button>
            ))}
          </div>
          <ul className="-mx-space-sm flex max-h-[min(22rem,50vh)] flex-col gap-1 overflow-y-auto">
            {liste.length === 0 && <li className="px-space-sm py-space-lg text-center text-body-sm text-ink-muted">{objets.length ? t(txt.vide) : t("Aucun élément disponible.")}</li>}
            {liste.map((o) => {
              const coche = brouillon.includes(o.id);
              const etat = ETAT_OBJET[o.etat];
              return (
                <li key={o.id}>
                  <label className={cn("flex cursor-pointer items-center gap-space-md rounded-lg px-space-sm py-space-sm", coche ? "bg-forest-tint" : "hover:bg-canvas")}>
                    <input type="checkbox" checked={coche} onChange={() => basculer(o.id)} className="size-4 shrink-0 accent-primary-container" />
                    <span className="min-w-0 flex-1">
                      <span className={cn("flex items-center gap-1.5 text-compact", coche ? "font-semibold text-primary-container" : "text-ink")}>
                        <span className="truncate">{o.libelle}</span>
                        {o.cle && <span className="shrink-0 rounded bg-surface-container px-1.5 text-mini text-on-surface-variant">{t("Clé")}</span>}
                      </span>
                      {detail(o) && <span className="block truncate text-mini text-ink-muted tabular">{detail(o)}</span>}
                    </span>
                    {etat && <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-mini font-semibold", etat.ton)}>{t(etat.libelle)}</span>}
                  </label>
                </li>
              );
            })}
          </ul>
        </div>
      </Modal>
    </div>
  );
}

function FicheEvaluation({
  r,
  x,
  chapitre,
  etat,
  entite,
  preuves,
  controles,
  aSuivante,
  onSuivante,
}: {
  r: ReferentielPlan;
  x: ExigencePlan;
  chapitre?: { code: string; titre: string };
  etat: EtatExigence;
  entite: EntitePlan;
  preuves: ObjetLie[];
  controles: ObjetLie[];
  aSuivante: boolean;
  onSuivante: () => void;
}) {
  const t = useT();
  const toast = useToast();
  const [statut, setStatut] = useState<StatutExigence>(etat.statut);
  const [idsPreuves, setIdsPreuves] = useState<string[]>([]);
  const [idsControles, setIdsControles] = useState<string[]>([]);
  const [resultat, agir, enCours] = useActionState<EtatOperation, FormData>(async (precedent, form) => {
    const suivant = await action(precedent, form);
    if (suivant.ok) {
      toast({ title: t("Évaluation enregistrée"), description: t(suivant.ok), tone: "success" });
      if (aSuivante) onSuivante();
    }
    return suivant;
  }, {});
  const formId = `evaluer-${r.cle}-${x.code}`;
  const soumettre = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    startTransition(() => agir(form));
  };
  const def = DEF[statut];
  const caches = { entityId: entite.id, frameworkKey: r.cle, requirementKey: x.code };
  return (
    <form id={formId} onSubmit={soumettre} className="flex min-w-0 flex-col gap-space-lg border-t border-surface-container px-space-xl py-space-lg lg:border-t-0">
      {Object.entries({ op: "evaluer", ...caches, status: statut, evidenceIds: idsPreuves.join(","), controlIds: idsControles.join(",") }).map(([n, v]) => (
        <input key={n} type="hidden" name={n} value={v} />
      ))}
      <div className="flex flex-wrap items-start justify-between gap-space-md">
        <div className="min-w-0 flex-1">
          {chapitre?.code && <p className="text-body-sm text-ink-muted">{`${chapitre.code} · ${chapitre.titre}`}</p>}
          <h3 className="mt-1 text-headline-sm text-primary">
            <span className="mr-2 font-mono text-medium text-forest-secondary">{x.code}</span>
            {x.titre}
          </h3>
        </div>
        <Pastille className={cn("mt-1", DEF[etat.statut].pastille)}>{etat.naEnAttente ? t("NA en attente") : t(DEF[etat.statut].libelle)}</Pastille>
      </div>

      {x.texte && (
        <blockquote className="rounded-r-xl border-l-3 border-secondary-fixed-dim bg-canvas px-space-lg py-space-md text-regular leading-relaxed text-on-surface-variant">
          {t("« {texte} »", { texte: x.texte })}<footer className="mt-1.5 text-mini text-outline">{[r.cle, r.version, r.editeur].filter(Boolean).join(" · ")}</footer>
        </blockquote>
      )}

      <fieldset>
        <legend className={cn(LBL, "mb-space-sm")}>{t("Votre évaluation")}</legend>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
          {DEFS.filter((d) => d.cle !== "not-assessed").map((d) => {
            const actif = d.cle === statut;
            return (
              <button
                key={d.cle}
                type="button"
                aria-pressed={actif}
                onClick={() => setStatut(d.cle)}
                className={cn(
                  "flex flex-col items-start gap-1.5 rounded-xl border-(length:--bordure-appuyee) px-space-md py-2.5 text-left transition-colors",
                  actif ? cn(d.bord, "bg-canvas") : "border-surface-container hover:border-line",
                )}
              >
                <Icon name={d.icone} size="md" filled={actif} className={d.couleur} />
                <span className="text-body-sm leading-tight font-semibold text-ink">{t(d.libelle)}</span>
              </button>
            );
          })}
        </div>
        <p className={cn("mt-2.5 flex items-center gap-space-sm rounded-lg px-space-md py-space-sm text-body-sm", def.regleTon)}>
          <Icon name={statut === "not-assessed" ? "touch_app" : statut === "not-applicable" ? "how_to_reg" : "info"} size="sm" />
          {t(def.regle)}
        </p>
      </fieldset>

      <div className="grid grid-cols-1 gap-space-lg md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div>
          <label htmlFor={`${formId}-just`} className={cn(LBL, "mb-space-sm block")}>
            {t("Justification")}
          </label>
          <textarea
            id={`${formId}-just`}
            name="justification"
            required
            rows={3}
            placeholder={t("Expliquez sur quoi repose ce statut…")}
            className="w-full rounded-lg border border-line bg-surface-container-lowest px-space-md py-space-sm text-compact outline-none focus:border-forest-secondary"
          />
        </div>
        <div>
          <p className={cn(LBL, "mb-space-sm")}>{t("Éléments probants")}</p>
          <div className="flex flex-col gap-1.5">
            <Selecteur genre="preuve" contexte={`${x.code} ${x.titre} · ${entite.nom}`} entiteId={entite.id} objets={preuves} choisis={idsPreuves} setChoisis={setIdsPreuves} />
            <Selecteur genre="controle" contexte={`${x.code} ${x.titre} · ${entite.nom}`} entiteId={entite.id} objets={controles} choisis={idsControles} setChoisis={setIdsControles} />
          </div>
        </div>
      </div>

      {resultat.erreur && (
        <p role="alert" className="rounded-lg bg-error-container px-space-md py-space-sm text-body-sm text-on-error-container">
          {t(resultat.erreur)}
        </p>
      )}
      {demandeMfa(resultat.erreur) && <ConfirmationMfa key={resultat.erreur} id={formId} relancer={() => (document.getElementById(formId) as HTMLFormElement | null)?.requestSubmit()} />}

      <div className="mt-auto flex flex-wrap items-center justify-between gap-space-md border-t border-surface-container pt-space-md">
        <span className="flex items-center gap-1.5 text-body-sm text-ink-muted">
          <Icon name="history" size="sm" />
          {etat.date ? t("Évaluée le {date}", { date: etat.date.split("-").reverse().join("/") }) : t("Jamais évaluée pour {entite}", { entite: entite.nom })}
          {etat.perimee && <Pastille className="bg-warning-tint text-warning">{t("Périmée")}</Pastille>}
          {etat.derogation && <Pastille className="bg-info-tint text-info">{t("Sous dérogation")}</Pastille>}
        </span>
        <div className="flex flex-wrap items-center gap-space-sm">
          {etat.naEnAttente && etat.evaluationId && (
            <Op
              op="na-decider"
              iconeFenetre="how_to_reg"
              titre={t("Décider de la non-applicabilité")}
              description={t("Une autre personne que le demandeur décide ; la décision est tracée.")}
              bouton={t("Décider NA")}
              envoi="Enregistrer la décision"
              petit
              action={action}
              caches={{ id: etat.evaluationId }}
              champs={CHAMPS_DECISION}
            />
          )}
          <Op
            op="derogation-demander"
            iconeFenetre="shield_question"
            description={t("Une autre personne devra l’approuver. Mesure compensatoire obligatoire, un an au plus.")}
            envoi="Demander la dérogation"
            titre={t("Demander une dérogation sur {code}", { code: x.code })}
            bouton={t("Demander une dérogation")}
            petit
            action={action}
            caches={caches}
            champs={[
              { nom: "compensatingMeasure", label: "Mesure compensatoire", type: "zone", requis: true },
              { nom: "from", label: "Du", type: "date", requis: true, demi: true },
              { nom: "until", label: "Au (un an au plus)", type: "date", requis: true, demi: true },
              { nom: "reason", label: "Motif", type: "zone", motif: true, requis: true },
            ]}
          />
          <button
            type="submit"
            disabled={enCours || statut === "not-assessed"}
            className="flex h-9 items-center gap-1.5 rounded-lg bg-primary-container px-space-md text-compact font-semibold text-on-primary transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            <Icon name="check" size="md" />
            {enCours ? t("Envoi…") : aSuivante ? t("Enregistrer et suivante") : t("Enregistrer")}
          </button>
        </div>
      </div>
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* Dérogations : frise sur 12 mois, triée par urgence et repliée        */
/* ------------------------------------------------------------------ */

const jourMs = (iso: string) => (iso ? new Date(`${iso}T00:00:00`).getTime() : NaN);
const UN_JOUR = 86_400_000;

type EtatDerogation = "vigueur" | "expire-bientot" | "a-decider" | "expiree" | "refusee";
const STYLE_DEROGATION: Record<EtatDerogation, { libelle: string; icone: string; barre: string; puce: string }> = {
  vigueur: { libelle: "En vigueur", icone: "verified_user", barre: "border-info-line bg-info-tint text-info", puce: "bg-info-tint text-info" },
  "expire-bientot": { libelle: "Expire sous 30 jours", icone: "schedule", barre: "border-risk-eleve/50 bg-risk-eleve/15 text-risk-eleve-fg", puce: "bg-risk-eleve/15 text-risk-eleve-fg" },
  "a-decider": { libelle: "En attente de décision", icone: "hourglass_top", barre: "border-dashed border-warning bg-warning-tint text-warning", puce: "bg-warning-tint text-warning" },
  expiree: { libelle: "Expirée", icone: "event_busy", barre: "border-danger-line bg-danger-tint text-danger", puce: "bg-danger-tint text-danger" },
  refusee: { libelle: "Refusée", icone: "block", barre: "border-line bg-surface-container text-ink-muted", puce: "bg-surface-container text-ink-muted" },
};

function etatDerogation(d: DerogationPlan, maintenant: number): EtatDerogation {
  if (d.statut === "pending" || d.statut === "requested") return "a-decider";
  if (d.statut === "rejected" || d.statut === "refused") return "refusee";
  const fin = jourMs(d.au);
  if (d.expiree || fin < maintenant) return "expiree";
  return fin - maintenant <= 30 * UN_JOUR ? "expire-bientot" : "vigueur";
}

/** Ordre d’urgence de la frise : à décider, expire bientôt, en vigueur, expirée. */
const RANG_DEROGATION: Record<EtatDerogation, number> = { "a-decider": 0, "expire-bientot": 1, vigueur: 2, expiree: 3, refusee: 4 };
const LIMITE_FRISE = 6;
const SEUIL_RECHERCHE = 10;
type FiltreDerogation = "toutes" | Exclude<EtatDerogation, "refusee">;

function Derogations({ derogations, entite, referentiels }: { derogations: DerogationPlan[]; entite: EntitePlan; referentiels: ReferentielPlan[] }) {
  const t = useT();
  const { mois: MOIS, jour: JOUR } = useFormats();
  // Minuit du jour : même valeur au rendu serveur et à l’hydratation.
  const [maintenant] = useState(() => new Date().setHours(0, 0, 0, 0));
  const [filtre, setFiltre] = useState<FiltreDerogation>("toutes");
  const [deplie, setDeplie] = useState(false);
  const [archivesOuvertes, setArchivesOuvertes] = useState(false);
  const [q, setQ] = useState("");
  const auj = new Date(maintenant);
  const debut = new Date(auj.getFullYear(), auj.getMonth() - 3, 1);
  const fin = new Date(debut.getFullYear(), debut.getMonth() + 12, 1);
  const [d0, d1] = [debut.getTime(), fin.getTime()];
  const mois = Array.from({ length: 12 }, (_, i) => new Date(debut.getFullYear(), debut.getMonth() + i, 1));
  const pos = (ms: number) => Math.min(100, Math.max(0, ((ms - d0) / (d1 - d0)) * 100));
  const ici = pos(maintenant);
  const titres = new Map(referentiels.flatMap((r) => r.chapitres.flatMap((c) => c.exigences)).map((x) => [x.code, x.titre]));
  const toutes = derogations.filter((d) => !d.entiteId || d.entiteId === entite.id).map((d) => ({ ...d, titre: titres.get(d.exigence) ?? "", etat: etatDerogation(d, maintenant) }));
  // Hors frise : refusées, et expirées avant le début de la période affichée (leur barre serait invisible).
  const archivee = (d: (typeof toutes)[number]) => d.etat === "refusee" || (d.etat === "expiree" && jourMs(d.au) < d0);
  const actives = toutes.filter((d) => !archivee(d)).sort((a, b) => RANG_DEROGATION[a.etat] - RANG_DEROGATION[b.etat] || (jourMs(a.au) || 0) - (jourMs(b.au) || 0));
  const archives = toutes.filter(archivee).sort((a, b) => (jourMs(b.au) || 0) - (jourMs(a.au) || 0));
  const recherche = q.trim().toLowerCase();
  const visibles = actives.filter((d) => (filtre === "toutes" || d.etat === filtre) && (!recherche || `${d.exigence} ${d.titre} ${d.mesure}`.toLowerCase().includes(recherche)));
  const lignes = deplie ? visibles : visibles.slice(0, LIMITE_FRISE);
  const reste = visibles.length - LIMITE_FRISE;
  const compte = (e: EtatDerogation) => actives.filter((d) => d.etat === e).length;
  const tuiles = [
    { cle: "a-decider", libelle: t("À décider"), aide: t("en attente de décision"), n: compte("a-decider"), point: "bg-warning" },
    { cle: "expire-bientot", libelle: t("Expire sous 30 jours"), aide: t("à renouveler ou à clore"), n: compte("expire-bientot"), point: "bg-risk-eleve" },
    { cle: "vigueur", libelle: t("En vigueur"), aide: t("écarts couverts aujourd’hui"), n: compte("vigueur"), point: "bg-info" },
    { cle: "expiree", libelle: t("Expirées"), aide: t("l’exigence redevient exigible"), n: compte("expiree"), point: "bg-danger" },
  ] as const;
  const choisirFiltre = (f: FiltreDerogation) => {
    setFiltre(f);
    setDeplie(false);
  };
  const date = (iso: string) => (iso ? JOUR.format(new Date(`${iso}T00:00:00`)) : "…");
  const vide = actives.length === 0 ? t("Aucune dérogation sur la période affichée.") : t("Aucune dérogation ne correspond.");

  return (
    <>
      <section aria-label={t("Dérogations par état")} className="grid grid-cols-2 gap-space-md lg:grid-cols-4">
        {tuiles.map((x) => {
          const actif = filtre === x.cle;
          const alerte = x.cle === "a-decider" && x.n > 0;
          return (
            <button
              key={x.cle}
              type="button"
              aria-pressed={actif}
              onClick={() => choisirFiltre(actif ? "toutes" : x.cle)}
              className={cn(
                CARTE,
                "flex flex-col gap-1 border-(length:--bordure-appuyee) px-space-lg py-space-md text-left transition-colors",
                actif ? "border-forest-secondary" : alerte ? "border-warning-line bg-warning-tint" : "border-transparent hover:border-line",
              )}
            >
              <span className={cn("flex items-center gap-1.5 text-body-sm font-semibold", alerte ? "text-warning" : "text-on-surface-variant")}>
                <span className={cn("size-2 rounded-cercle", x.point)} />
                {x.libelle}
              </span>
              <span className={cn("text-headline-md font-bold tabular", alerte ? "text-warning" : "text-primary")}>{x.n}</span>
              <span className="text-mini text-ink-muted">{x.aide}</span>
            </button>
          );
        })}
      </section>

    <section id="derogations" className={cn(CARTE, "flex flex-col gap-space-md px-space-xl pt-space-lg pb-space-md")}>
      <div className="flex flex-wrap items-center justify-between gap-space-md">
        <div>
          <h2 className="text-medium font-semibold text-ink">
            {filtre === "toutes" ? t("Toutes les dérogations") : tuiles.find((x) => x.cle === filtre)?.libelle}{" "}
            <span className="font-medium text-outline tabular">· {visibles.length}</span>
          </h2>
          <p className="text-body-sm text-ink-muted">{t("Triées par urgence : à décider, expire bientôt, en vigueur, expirées.")}</p>
        </div>
        {actives.length >= SEUIL_RECHERCHE && (
          <label className="relative flex w-65 items-center">
            <Icon name="search" size="sm" className="pointer-events-none absolute left-2.5 text-outline" />
            <input
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setDeplie(false);
              }}
              placeholder={t("Code, exigence ou mesure…")}
              aria-label={t("Rechercher une dérogation")}
              className="h-8 w-full rounded-lg border border-line bg-surface-container-lowest pr-space-sm pl-8 text-body-sm outline-none focus:border-forest-secondary"
            />
          </label>
        )}
      </div>

      <div className={cn("overflow-x-auto rounded-lg", deplie && "max-h-140 overflow-y-auto border border-line")}>
        <div className="grid min-w-220 grid-cols-[22.5rem_minmax(0,1fr)]">
          <div className={cn(LBL, "sticky top-0 z-10 border-b border-line bg-surface-container-lowest pt-space-sm pb-1.5 pl-space-sm")}>{t("Exigence")}</div>
          <div className="sticky top-0 z-10 grid grid-cols-12 border-b border-line bg-surface-container-lowest">
            {mois.map((m, i) => {
              const passe = m.getTime() < new Date(auj.getFullYear(), auj.getMonth(), 1).getTime();
              const courant = m.getMonth() === auj.getMonth() && m.getFullYear() === auj.getFullYear();
              return (
                <span
                  key={i}
                  className={cn(
                    "border-l border-surface-container pt-space-sm pb-1.5 pl-1.5 text-mini",
                    courant ? "font-semibold text-primary-container" : passe ? "bg-canvas text-outline-variant" : "text-outline",
                  )}
                >
                  {MOIS.format(m)}
                  {(i === 0 || m.getMonth() === 0) && ` ${m.getFullYear()}`}
                </span>
              );
            })}
          </div>

          {lignes.length === 0 ? (
            <>
              <div className="border-b border-surface-container" />
              <div className="relative flex h-14 items-center justify-center gap-space-sm border-b border-surface-container text-body-sm text-ink-muted">
                <span aria-hidden className="absolute top-0 bottom-0 w-0.5 bg-primary-container" style={{ left: `${ici}%` }} />
                <Icon name="verified" size="md" className="text-success" />
                {toutes.length === 0 ? t("Aucune dérogation : chaque exigence est évaluée sans exception.") : vide}
              </div>
            </>
          ) : (
            lignes.map((d) => {
              const st = STYLE_DEROGATION[d.etat];
              const a0 = jourMs(d.du);
              const b0 = jourMs(d.au);
              const a = pos(Number.isNaN(a0) ? d0 : a0);
              const b = pos(Number.isNaN(b0) ? d1 : b0);
              const jours = Math.ceil((b0 - maintenant) / UN_JOUR);
              const libelle = d.etat === "expire-bientot" ? t("Expire dans {n} j", { n: jours }) : d.etat === "a-decider" ? t("À décider") : t(st.libelle);
              return (
                <div key={d.id} className="contents">
                  <div className="flex min-h-15.5 items-center gap-space-sm border-b border-surface-container py-1.5 pr-space-md pl-space-sm">
                    <span className="w-8 shrink-0 font-mono text-body-sm font-semibold text-forest-secondary">{d.exigence || "—"}</span>
                    <span className="min-w-0 flex-1" title={d.mesure}>
                      {d.titre && <span className="block truncate text-compact font-semibold text-ink">{d.titre}</span>}
                      <span className="block truncate text-body-sm text-on-surface-variant">{d.mesure || "—"}</span>
                      <span className="block text-mini text-outline tabular">
                        {date(d.du)} → {date(d.au)}
                      </span>
                    </span>
                    {d.etat === "a-decider" && (
                      <span className="shrink-0">
                        <Op
                          op="derogation-decider"
                          iconeFenetre="gavel"
                          titre={t("Décider de la dérogation")}
                          description={d.mesure ? t("Mesure compensatoire : {mesure}", { mesure: d.mesure }) : undefined}
                          bouton={t("Décider")}
                          envoi="Enregistrer la décision"
                          petit
                          action={action}
                          caches={{ id: d.id }}
                          champs={CHAMPS_DECISION}
                        />
                      </span>
                    )}
                  </div>
                  <div className="relative min-h-15.5 border-b border-surface-container">
                    <div aria-hidden className="pointer-events-none absolute inset-0 grid grid-cols-12">
                      {mois.map((_, i) => (
                        <span key={i} className="border-l border-surface-container" />
                      ))}
                    </div>
                    <span aria-hidden className="absolute top-0 bottom-0 w-0.5 bg-primary-container/85" style={{ left: `${ici}%` }} />
                    {b > a && (
                      <div
                        title={d.mesure}
                        className={cn(
                          "absolute top-1/2 flex h-7.5 -translate-y-1/2 items-center gap-space-sm overflow-hidden border px-2.5",
                          st.barre,
                          a > 0 ? "rounded-l-lg" : "border-l-0",
                          b < 100 ? "rounded-r-lg" : "border-r-0",
                        )}
                        style={{ left: `${a}%`, width: `${b - a}%` }}
                      >
                        <Icon name={st.icone} size="sm" className="shrink-0" />
                        <span className="flex-1" />
                        <span className="shrink-0 rounded-full bg-surface-container-lowest px-2 py-0.5 text-mini font-semibold whitespace-nowrap">{libelle}</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {(reste > 0 || archives.length > 0) && (
        <div className="flex flex-wrap items-center justify-between gap-space-md">
          {reste > 0 ? (
            <button
              type="button"
              onClick={() => setDeplie(!deplie)}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-surface-container-lowest px-space-md text-body-sm font-semibold text-primary-container hover:bg-canvas"
            >
              <Icon name={deplie ? "expand_less" : "expand_more"} size="sm" />
              {deplie ? t("Replier sur les {n} plus urgentes", { n: LIMITE_FRISE }) : t("Afficher les {n} autres", { n: reste })}
            </button>
          ) : (
            <span />
          )}
          {archives.length > 0 && (
            <button
              type="button"
              aria-expanded={archivesOuvertes}
              onClick={() => setArchivesOuvertes(!archivesOuvertes)}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg px-space-sm text-body-sm font-semibold text-on-surface-variant hover:bg-canvas"
            >
              <Icon name="inventory_2" size="sm" />
              {archivesOuvertes ? t("Masquer les archives ({n})", { n: archives.length }) : t("Archives ({n})", { n: archives.length })}
            </button>
          )}
        </div>
      )}

      {archivesOuvertes && archives.length > 0 && (
        <div className="rounded-lg bg-canvas px-space-md py-1.5">
          <p className={cn(LBL, "py-1.5")}>{t("Archives · expirées avant la période affichée ou refusées")}</p>
          <ul>
            {archives.map((d) => (
              <li key={d.id} className="grid grid-cols-[2.5rem_minmax(0,1fr)_14rem_7rem] items-center gap-space-sm border-t border-line py-space-sm text-body-sm">
                <span className="font-mono font-semibold text-forest-secondary">{d.exigence || "—"}</span>
                <span className="truncate text-ink" title={d.mesure}>
                  {d.titre && <b className="font-semibold">{d.titre} · </b>}
                  {d.mesure || "—"}
                </span>
                <span className="text-mini text-outline tabular">
                  {date(d.du)} → {date(d.au)}
                </span>
                <span className={cn("justify-self-end rounded-full px-2 py-0.5 text-mini font-semibold", STYLE_DEROGATION[d.etat].puce)}>{t(STYLE_DEROGATION[d.etat].libelle)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-x-space-lg gap-y-1 text-mini text-ink-muted">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-0.5 bg-primary-container" />
          {t("Aujourd’hui · {date}", { date: JOUR.format(auj) })}
        </span>
        {(["a-decider", "expire-bientot", "vigueur", "expiree"] as const).map((e) => (
          <span key={e} className="flex items-center gap-1.5">
            <span className={cn("h-2 w-3.5 rounded-lg border", STYLE_DEROGATION[e].barre)} />
            {t(STYLE_DEROGATION[e].libelle)}
          </span>
        ))}
        <span className="ml-auto">{t("Une barre qui touche le bord continue hors de la période affichée.")}</span>
      </div>
    </section>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export type OngletPlan = "programme" | "exigences" | "derogations";

/** Onglets du Plan de conformité : adresse, icône, titre et description de l’en-tête. */
const ONGLETS_PLAN: { cle: OngletPlan; href: string; libelle: string; icone: string; titre: string; description: string }[] = [
  {
    cle: "programme",
    href: "/plan-conformite",
    libelle: "Programme",
    icone: "dashboard",
    titre: "Programme de conformité",
    description: "Les référentiels suivis par l’entité, leur avancement et ce qui reste à faire.",
  },
  {
    cle: "exigences",
    href: "/plan-conformite/exigences",
    libelle: "Exigences",
    icone: "checklist",
    titre: "Exigences",
    description: "Exigence par exigence : statut daté, justification, preuves et contrôles liés.",
  },
  {
    cle: "derogations",
    href: "/plan-conformite/derogations",
    libelle: "Dérogations",
    icone: "shield_question",
    titre: "Dérogations",
    description: "Écarts acceptés pour un temps : mesure compensatoire obligatoire, durée d’un an au plus.",
  },
];

export function VuePlanConformite({
  donnees,
  date,
  onglet,
  entiteInitiale,
  referentielInitial,
  statutInitial,
}: {
  donnees: PlanConformiteReel;
  date: ReactNode;
  onglet: OngletPlan;
  entiteInitiale?: string;
  referentielInitial?: string;
  statutInitial?: string;
}) {
  const t = useT();
  const router = useRouter();
  const { referentiels, entites, etats } = donnees;
  const [entiteId, setEntiteId] = useState(entites.some((e) => e.id === entiteInitiale) ? entiteInitiale! : donnees.entiteParDefaut);
  const [cle, setCle] = useState(referentiels.some((r) => r.cle === referentielInitial) ? referentielInitial! : (referentiels[0]?.cle ?? ""));
  const [filtre, setFiltre] = useState<Filtre>((FILTRES as string[]).includes(statutInitial ?? "") ? (statutInitial as Filtre) : "toutes");
  const entite = entites.find((e) => e.id === entiteId) ?? entites[0];
  const r = referentiels.find((x) => x.cle === cle) ?? referentiels[0];
  const bilanDe = useMemo(() => (eid: string, liste: ReferentielPlan[]) => bilan(liste.map((x) => ({ r: x, etat: etats[cleEtat(eid, x.cle)] }))), [etats]);
  const global = entite ? bilanDe(entite.id, referentiels) : bilan([]);
  const derogationsEntite = donnees.derogations.filter((d) => !d.entiteId || d.entiteId === entite?.id);
  const aDecider = derogationsEntite.filter((d) => d.statut === "pending" || d.statut === "requested").length;
  const courant = ONGLETS_PLAN.find((o) => o.cle === onglet) ?? ONGLETS_PLAN[0];

  /** Adresse d’un onglet, en gardant l’entité évaluée (et, au besoin, référentiel et statut). */
  const lien = (o: OngletPlan, extra: Record<string, string> = {}) => {
    const p = new URLSearchParams({ ...(entite && entite.id !== donnees.entiteParDefaut ? { entite: entite.id } : {}), ...extra });
    const href = ONGLETS_PLAN.find((x) => x.cle === o)!.href;
    return p.size ? `${href}?${p}` : href;
  };
  /** Garde le choix dans l’adresse sans recharger, pour qu’un rafraîchissement ou un lien le conserve. */
  const memoriser = (params: Record<string, string>) => {
    const u = new URL(window.location.href);
    for (const [k, v] of Object.entries(params)) {
      if (v) u.searchParams.set(k, v);
      else u.searchParams.delete(k);
    }
    window.history.replaceState(window.history.state, "", u);
  };
  const choisirEntite = (id: string) => {
    setEntiteId(id);
    memoriser({ entite: id === donnees.entiteParDefaut ? "" : id });
  };
  const choisirReferentiel = (c: string) => {
    setCle(c);
    memoriser({ referentiel: c });
  };
  const choisirFiltre = (f: Filtre) => {
    setFiltre(f);
    memoriser({ statut: f === "toutes" ? "" : f });
  };
  const compteur = (o: OngletPlan) =>
    o === "programme" ? { n: String(referentiels.length), alerte: false } : o === "exigences" ? { n: String(global.total), alerte: false } : aDecider ? { n: t("{n} à décider", { n: aDecider }), alerte: true } : { n: String(derogationsEntite.length), alerte: false };

  return (
    <>
      <header className="flex flex-col gap-space-lg">
        <div className="flex flex-wrap items-end justify-between gap-space-lg">
          <div className="min-w-0">
            <nav aria-label={t("Fil d'Ariane")} className="flex flex-wrap items-center gap-1.5 text-caption text-outline">
              <span>{t("Réglementation")}</span>
              <Icon name="chevron_right" size="xs" />
              <Link href={lien("programme")} className="transition-colors hover:text-primary">
                {t("Plan de conformité")}
              </Link>
              <Icon name="chevron_right" size="xs" />
              <span className="font-semibold text-primary">{t(courant.libelle)}</span>
              <span className="ml-1">
                · {t("état au")} {date}
              </span>
            </nav>
            <h1 className="mt-1 text-headline-lg font-semibold tracking-tight text-primary">{t(courant.titre)}</h1>
            <p className="mt-1 text-regular text-ink-muted">{t(courant.description)}</p>
          </div>
          <div className="flex flex-wrap items-center gap-space-sm">
            {entites.length > 0 && <MenuEntites entites={entites} choisie={entite} onChoisir={choisirEntite} taux={(id) => bilanDe(id, referentiels).taux} />}
            {onglet === "programme" && (
              <ImporterReferentiel
                referentiels={referentiels}
                onEvaluer={(c) => router.push(lien("exigences", { referentiel: c, statut: "not-assessed" }))}
                declencheur={(ouvrir) => (
                  <button
                    type="button"
                    onClick={ouvrir}
                    className="flex h-9 items-center gap-space-xs rounded-lg bg-primary-container px-space-md text-compact font-semibold text-on-primary transition-opacity hover:opacity-95"
                  >
                    <Icon name="upload" size="md" />
                    {t("Importer un référentiel")}
                  </button>
                )}
              />
            )}
          </div>
        </div>
        <BarreOnglets label={t("Sous-sections du plan de conformité")}>
          {ONGLETS_PLAN.map((o) => {
            const actif = o.cle === onglet;
            const c = compteur(o.cle);
            return (
              <Link key={o.cle} href={lien(o.cle)} aria-current={actif ? "page" : undefined} className={classeOnglet(actif)}>
                <IconeOnglet nom={o.icone} actif={actif} />
                <span>{t(o.libelle)}</span>
                {c.alerte ? <span className="rounded px-1.5 py-0.5 text-tiny leading-none font-semibold bg-warning-tint text-warning tabular">{c.n}</span> : <PastilleOnglet actif={actif}>{c.n}</PastilleOnglet>}
              </Link>
            );
          })}
        </BarreOnglets>
      </header>

      {referentiels.length === 0 || !entite ? (
        <div className={cn(CARTE, "flex flex-col items-center gap-space-sm px-space-xl py-space-2xl text-center")}>
          <Icon name="checklist" size="2xl" className="text-outline" />
          <p className="text-medium font-semibold">{t("Aucun référentiel")}</p>
          <p className="max-w-md text-body-sm text-ink-muted">{t("Importez un référentiel (CSV), ou activez un pack réglementaire : ses exigences apparaîtront ici, prêtes à évaluer.")}</p>
        </div>
      ) : onglet === "programme" ? (
        <>
          <Synthese
            b={global}
            entite={entite.nom}
            aDecider={aDecider}
            onEvaluer={() => router.push(lien("exigences", { statut: "not-assessed" }))}
            onNa={() => router.push(lien("exigences", { statut: "not-applicable" }))}
            onDerogations={() => router.push(lien("derogations"))}
          />
          <CartesReferentiels
            referentiels={referentiels}
            bilanDe={(x) => bilanDe(entite.id, [x])}
            lien={(c) => lien("exigences", { referentiel: c })}
            onEvaluer={(c) => router.push(lien("exigences", { referentiel: c, statut: "not-assessed" }))}
          />
        </>
      ) : onglet === "exigences" ? (
        <div className="grid grid-cols-1 items-start gap-space-md 2xl:grid-cols-[15rem_minmax(0,1fr)]">
          <RailReferentiels referentiels={referentiels} choisi={r.cle} onChoisir={choisirReferentiel} bilanDe={(x) => bilanDe(entite.id, [x])} />
          <Exigences key={r.cle} r={r} etat={etats[cleEtat(entite.id, r.cle)]?.items ?? {}} entite={entite} donnees={donnees} filtre={filtre} setFiltre={choisirFiltre} />
        </div>
      ) : (
        <Derogations derogations={donnees.derogations} entite={entite} referentiels={referentiels} />
      )}
    </>
  );
}
