"use client";

import type { ReactNode } from "react";
import { Badge, type BadgeTone } from "@/components/ui";
import {
  BoutonConfirme,
  type EtapeConfirmation,
} from "@/features/commun/confirmation";
import type { ChampOp } from "@/features/commun/operation-champs";
import { CarteAnneau } from "@/features/controle-interne/elements-ci";
import { CARTE_G, Indicateur } from "@/features/gouvernance/elements-api";
import { cn } from "@/lib/cn";
import { useT } from "@/i18n/client";
import { ancreDe } from "./ancre";

/*
 * Briques des écrans Suivi et Extensions (Mes actions, Preuves, Rapports, Tiers, Vie privée),
 * au gabarit des modules GRC : cartes bordées, tableau à en-tête discret, liste + panneau de détail.
 */

export const CARTE = CARTE_G;

export type TonIndicateur =
  "forest" | "info" | "warning" | "danger" | "success";
export type IndicateurSuivi = {
  icone: string;
  valeur: ReactNode;
  libelle: string;
  ton: TonIndicateur;
};

/** Rangée d’indicateurs : un anneau pour le taux clé, puis trois indicateurs à pastille teintée. */
export function RangeeIndicateurs({
  anneau,
  indicateurs,
}: {
  anneau: { pct: number | null; titre: string; detail: string };
  indicateurs: IndicateurSuivi[];
}) {
  return (
    <div className="grid gap-space-md sm:grid-cols-2 xl:grid-cols-[1.3fr_1fr_1fr_1fr]">
      <CarteAnneau
        pct={anneau.pct}
        titre={anneau.titre}
        detail={anneau.detail}
      />
      {indicateurs.map((i) => (
        <Indicateur
          key={i.libelle}
          icone={i.icone}
          valeur={i.valeur}
          libelle={i.libelle}
          ton={i.ton}
        />
      ))}
    </div>
  );
}

/** Barre d’outils au-dessus d’une liste : recherche, puces de filtre, action à droite. */
export function BarreOutils({
  children,
  droite,
}: {
  children: ReactNode;
  droite?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-space-sm">
      {children}
      {droite && (
        <div className="ml-auto flex flex-wrap items-center gap-space-sm">
          {droite}
        </div>
      )}
    </div>
  );
}

/** Liste à gauche, panneau de détail de 380 px à droite. */
export function ListeDetail({
  children,
  detail,
}: {
  children: ReactNode;
  detail?: ReactNode;
}) {
  if (!detail)
    return <div className="flex flex-col gap-space-md">{children}</div>;
  return (
    <div className="grid items-start gap-space-md xl:grid-cols-[minmax(0,1fr)_380px]">
      <div className="flex min-w-0 flex-col gap-space-md">{children}</div>
      {detail}
    </div>
  );
}

export type Colonne = { libelle: string; largeur?: string; droite?: boolean };
export type Ligne = {
  cle: string;
  cellules: ReactNode[];
  selectionnee?: boolean;
  alerte?: boolean;
};

/** Tableau d’une liste : en-tête discret, lignes cliquables quand `onLigne` est fourni. */
export function TableSuivi({
  colonnes,
  lignes,
  vide,
  onLigne,
  titre,
  pied,
  actionsTitre,
}: {
  colonnes: Colonne[];
  lignes: Ligne[];
  vide: string;
  onLigne?: (cle: string) => void;
  titre?: string;
  pied?: ReactNode;
  actionsTitre?: ReactNode;
}) {
  const t = useT();
  return (
    <section className={cn(CARTE, "overflow-hidden")}>
      {titre && (
        <header className="flex flex-wrap items-center justify-between gap-space-sm border-b border-line px-space-lg py-space-md">
          <h2 className="text-body-lg font-semibold text-ink">{t(titre)}</h2>
          {actionsTitre}
        </header>
      )}
      {lignes.length === 0 ? (
        <p className="px-space-lg py-space-xl text-center text-body-sm text-on-surface-variant">
          {t(vide)}
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-body-sm">
            <thead>
              <tr>
                {colonnes.map((c) => (
                  <th
                    key={c.libelle}
                    scope="col"
                    style={c.largeur ? { width: c.largeur } : undefined}
                    className={cn(
                      "border-b border-line bg-surface-container-low px-space-md py-2.5 text-caption font-semibold tracking-wider text-on-surface-variant uppercase",
                      c.droite ? "text-right" : "text-left",
                    )}
                  >
                    {t(c.libelle)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {lignes.map((l) => (
                <tr
                  key={l.cle}
                  onClick={
                    onLigne
                      ? (e) =>
                          !(e.target as Element).closest(
                            "button, a, input, label",
                          ) && onLigne(l.cle)
                      : undefined
                  }
                  aria-selected={onLigne ? !!l.selectionnee : undefined}
                  className={cn(
                    "border-b border-surface-container last:border-b-0",
                    onLigne &&
                      "cursor-pointer transition-colors hover:bg-surface-container-low",
                    l.selectionnee && "bg-forest-tint hover:bg-forest-tint",
                    l.alerte && !l.selectionnee && "bg-danger-tint/60",
                  )}
                >
                  {l.cellules.map((c, i) => (
                    <td
                      key={i}
                      className={cn(
                        "px-space-md py-space-md align-top text-on-surface",
                        colonnes[i]?.droite && "text-right",
                      )}
                    >
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {pied && (
        <footer className="flex flex-wrap items-center justify-between gap-space-sm border-t border-line px-space-lg py-space-sm text-body-sm text-on-surface-variant">
          {pied}
        </footer>
      )}
    </section>
  );
}

/** Référence d’objet (ACT-…, DOC-…), en chasse fixe. */
export function Ref({ children }: { children: ReactNode }) {
  return (
    <Badge tone="primary-soft" mono size="sm">
      {children}
    </Badge>
  );
}

/** Pastille de statut ou de niveau. */
export function Pastille({
  ton,
  children,
  icone,
}: {
  ton: BadgeTone;
  children: ReactNode;
  icone?: string;
}) {
  const t = useT();
  return (
    <Badge tone={ton} size="sm">
      {icone && (
        <span className="material-symbols-outlined text-icon-2xs">{icone}</span>
      )}
      {typeof children === "string" ? t(children) : children}
    </Badge>
  );
}

/** Titre de colonne d’une cellule à deux lignes : libellé principal et précision. */
export function Cellule({
  titre,
  sous,
  reference,
}: {
  titre: ReactNode;
  sous?: ReactNode;
  reference?: string;
}) {
  const t = useT();
  return (
    <div className="flex min-w-0 flex-col gap-1">
      {reference && (
        <span>
          <Ref>{reference}</Ref>
        </span>
      )}
      <span className="font-semibold text-ink">
        {typeof titre === "string" ? t(titre) : titre}
      </span>
      {sous && (
        <span className="text-label-sm text-on-surface-variant">
          {typeof sous === "string" ? t(sous) : sous}
        </span>
      )}
    </div>
  );
}

/** Panneau de détail à droite d’une liste. */
export function PanneauDetail({
  children,
  label,
}: {
  children: ReactNode;
  label: string;
}) {
  const t = useT();
  return (
    <aside
      aria-label={t(label)}
      className={cn(
        CARTE,
        "flex flex-col gap-space-lg p-space-xl xl:sticky xl:top-20",
      )}
    >
      {children}
    </aside>
  );
}

/** Titre d’une sous-partie d’un panneau. */
export function Lab({ children }: { children: ReactNode }) {
  const t = useT();
  return (
    <h3 className="text-caption font-semibold tracking-wider text-on-surface-variant uppercase">
      {typeof children === "string" ? t(children) : children}
    </h3>
  );
}

/** Couples libellé / valeur sur deux colonnes. */
export function Champs({
  elements,
}: {
  elements: { libelle: string; valeur: ReactNode }[];
}) {
  const t = useT();
  return (
    <dl className="grid grid-cols-2 gap-space-md text-body-sm">
      {elements.map((e) => (
        <div key={e.libelle} className="min-w-0">
          <dt className="text-caption font-semibold tracking-wider text-on-surface-variant uppercase">
            {t(e.libelle)}
          </dt>
          <dd className="mt-0.5 text-on-surface">
            {typeof e.valeur === "string" ? t(e.valeur) : e.valeur}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export type EtatEtape = "fait" | "en-cours" | "alerte" | "a-venir";

/** Étapes en segments (cycle d’une action, circuit de validation…). */
export function Segments({
  etapes,
}: {
  etapes: { libelle: string; etat: EtatEtape }[];
}) {
  const t = useT();
  const couleur: Record<EtatEtape, string> = {
    fait: "bg-primary-container",
    "en-cours": "bg-primary-container",
    alerte: "bg-danger",
    "a-venir": "bg-surface-container-high",
  };
  return (
    <ol
      className="grid gap-1 text-center text-caption text-on-surface-variant"
      style={{
        gridTemplateColumns: `repeat(${etapes.length}, minmax(0, 1fr))`,
      }}
    >
      {etapes.map((e) => (
        <li
          key={e.libelle}
          className={cn(
            e.etat === "en-cours" && "font-semibold text-primary",
            e.etat === "alerte" && "font-semibold text-danger",
          )}
        >
          <span
            className={cn("mb-1.5 block h-1 rounded-full", couleur[e.etat])}
          />
          {t(e.libelle)}
        </li>
      ))}
    </ol>
  );
}

/** Étapes verticales reliées (relances, traitement d’une demande, chronologie). */
export function Chronologie({
  etapes,
}: {
  etapes: { titre: string; detail?: string; etat: EtatEtape; icone?: string }[];
}) {
  const t = useT();
  const pastille: Record<EtatEtape, string> = {
    fait: "bg-primary-container text-on-primary",
    "en-cours": "bg-warning-tint text-warning",
    alerte: "bg-danger-tint text-danger",
    "a-venir": "bg-surface-container text-outline",
  };
  return (
    <ol className="flex flex-col text-body-sm">
      {etapes.map((e, i) => (
        <li key={`${e.titre}-${i}`} className="flex gap-space-md">
          <span className="flex flex-col items-center">
            <span
              className={cn(
                "flex h-6 w-6 shrink-0 items-center justify-center rounded-full",
                pastille[e.etat],
              )}
            >
              <span className="material-symbols-outlined text-icon-xs">
                {e.icone ??
                  (e.etat === "fait"
                    ? "check"
                    : e.etat === "a-venir"
                      ? "flag"
                      : "more_horiz")}
              </span>
            </span>
            {i < etapes.length - 1 && (
              <span className="min-h-3 w-0.5 flex-1 bg-surface-container-high" />
            )}
          </span>
          <span className="pb-space-md">
            <span className="font-semibold text-ink">{t(e.titre)}</span>
            {e.detail && (
              <span className="block text-label-sm text-on-surface-variant">
                {t(e.detail)}
              </span>
            )}
          </span>
        </li>
      ))}
    </ol>
  );
}

/** Encadré d’information ou d’alerte. */
export function Encadre({
  ton = "info",
  icone,
  children,
}: {
  ton?: "info" | "warning" | "danger" | "neutre";
  icone: string;
  children: ReactNode;
}) {
  const classes = {
    info: "bg-info-tint text-info",
    warning: "bg-warning-tint text-warning",
    danger: "bg-danger-tint text-danger",
    neutre: "bg-surface-container-low text-on-surface-variant",
  }[ton];
  return (
    <div
      className={cn(
        "flex gap-space-sm rounded-xl px-space-md py-space-sm text-label-sm",
        classes,
      )}
    >
      <span className="material-symbols-outlined text-icon-md">{icone}</span>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

export const BOUTON = {
  principal:
    "inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-primary-container px-space-md text-label-sm font-semibold text-on-primary transition-colors hover:bg-primary",
  secondaire:
    "inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-line bg-surface-container-lowest px-space-md text-label-sm font-medium text-on-surface transition-colors hover:bg-surface-container-low",
  danger:
    "inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-danger px-space-md text-label-sm font-semibold text-on-error transition-colors hover:bg-error",
} as const;

/**
 * Bouton d’action des données de démonstration : ouvre la fenêtre partagée de confirmation
 * (une étape, ou plusieurs avec `etapes`), puis notifie.
 */
export function Action({
  variante = "secondaire",
  icone,
  children,
  toast,
  detail,
  ton,
  titre,
  description,
  champs,
  etapes,
  recapitulatif,
  envoi,
  bandeau,
  className,
}: {
  variante?: keyof typeof BOUTON;
  icone?: string;
  children: string;
  toast: string;
  detail?: string;
  ton?: "success" | "info" | "warning" | "danger";
  /** Titre de la fenêtre (par défaut, le libellé du bouton). */
  titre?: string;
  /** Ce qui va se passer (par défaut, le détail de la notification). */
  description?: string;
  champs?: ChampOp[];
  etapes?: EtapeConfirmation[];
  recapitulatif?: ReactNode;
  envoi?: string;
  /** Bouton du bandeau de module (hauteur 40 px). */
  bandeau?: boolean;
  className?: string;
}) {
  const t = useT();
  return (
    <BoutonConfirme
      ancre={bandeau ? ancreDe(children) : undefined}
      className={cn(
        bandeau ? BOUTON[variante].replace("h-9", "h-10") : BOUTON[variante],
        className,
      )}
      demande={{
        titre: titre ?? children,
        description: description ?? detail,
        icone,
        toast,
        detail,
        ton,
        champs,
        etapes,
        recapitulatif,
        envoi: envoi ?? children,
      }}
    >
      {icone && (
        <span className="material-symbols-outlined text-icon-md">{icone}</span>
      )}
      {t(children)}
    </BoutonConfirme>
  );
}

/** Onglet dont les données réelles ne sont pas encore servies par l’API. */
export function NonBranche({
  icone,
  titre,
  texte,
}: {
  icone: string;
  titre: string;
  texte: string;
}) {
  const t = useT();
  return (
    <section
      className={cn(
        CARTE,
        "flex flex-col items-center px-space-xl py-space-2xl text-center",
      )}
    >
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-forest-tint text-forest">
        <span className="material-symbols-outlined text-icon-3xl">{icone}</span>
      </span>
      <h2 className="mt-space-md text-headline-sm font-semibold text-ink">
        {t(titre)}
      </h2>
      <p className="mt-space-xs max-w-xl text-body-md text-on-surface-variant">
        {t(texte)}
      </p>
      <p className="mt-space-md inline-flex items-center gap-1.5 rounded-full bg-surface-container px-space-md py-1 text-label-sm text-on-surface-variant">
        <span className="material-symbols-outlined text-icon-sm">schedule</span>
        {t("Bientôt disponible avec vos données")}
      </p>
    </section>
  );
}

/** Barre de progression fine, à pourcentage. */
export function Progression({
  pct,
  ton = "forest",
}: {
  pct: number;
  ton?: "forest" | "warning" | "danger";
}) {
  const couleur = {
    forest: "bg-primary-container",
    warning: "bg-warning",
    danger: "bg-danger",
  }[ton];
  return (
    <span className="block h-1 overflow-hidden rounded-full bg-surface-container-high">
      <span
        className={cn("block h-full rounded-full", couleur)}
        style={{ width: `${Math.max(0, Math.min(100, pct))}%` }}
      />
    </span>
  );
}
