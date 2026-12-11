"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { EmptyState, useToast } from "@/components/ui";
import { CARTE } from "@/features/commun/elements-suivi";
import { Recherche } from "@/features/controle-interne/elements-ci";
import { PucesFiltre } from "@/features/gouvernance/elements-api";
import { cn } from "@/lib/cn";
import type { ActionOperationnelle, MesActions, NatureObjet, OngletFile, PrioriteFile } from "@/types/actions";
import { DetailAction } from "./detail-action";
import { MenuFiltre } from "./menu-filtre";
import { ECHEANCES, OBJETS, PRIORITES, PRIORITE_CRITIQUE } from "./styles";
import { useT } from "@/i18n/client";

const PAR_PAGE = 6;

type FiltreObjet = "tous" | NatureObjet;
type FiltrePriorite = "toutes" | PrioriteFile;
type FiltreEcheance = "trimestre" | "mois" | "semaine" | "toutes";

const OPTIONS_PRIORITE: { valeur: FiltrePriorite; libelle: string }[] = [
  { valeur: "toutes", libelle: "Toutes" },
  { valeur: "critique", libelle: "Critique" },
  { valeur: "urgente", libelle: "Urgente" },
  { valeur: "haute", libelle: "Haute" },
  { valeur: "moyenne", libelle: "Moyenne" },
  { valeur: "basse", libelle: "Basse" },
];
const OPTIONS_ECHEANCE: { valeur: FiltreEcheance; libelle: string }[] = [
  { valeur: "trimestre", libelle: "Ce trimestre" },
  { valeur: "mois", libelle: "Ce mois-ci" },
  { valeur: "semaine", libelle: "< 7 jours" },
  { valeur: "toutes", libelle: "Toutes" },
];

/** Titre de la liste selon l’onglet. */
const TITRES: Record<OngletFile, string> = {
  "a-faire": "Actions à ma charge",
  "en-retard": "Actions en retard",
  "a-valider": "Actions qui attendent mon visa",
  cloturees: "Actions clôturées",
};

/** « JJ/MM/AAAA » → horodatage (minuit UTC). */
function versDate(jjmmaaaa: string) {
  const [j, m, a] = jjmmaaaa.split("/").map(Number);
  return Date.UTC(a, m - 1, j);
}

const JOUR = 86_400_000;

/** Filtre d'échéance relatif à la date de session (les actions échues restent visibles). */
function dansFenetre(action: ActionOperationnelle, filtre: FiltreEcheance, reference: string) {
  if (filtre === "toutes") return true;
  const ref = versDate(reference);
  const echeance = versDate(action.echeance);
  if (filtre === "semaine") return echeance - ref <= 7 * JOUR;
  if (filtre === "mois") {
    const d = new Date(ref);
    return echeance <= Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0);
  }
  // Trimestre glissant : 90 jours à compter de la date de session.
  return echeance - ref <= 90 * JOUR;
}

/** Une action relève-t-elle de l’onglet ? « À faire » regroupe aussi les actions en retard. */
const dansOnglet = (a: ActionOperationnelle, onglet: OngletFile) => a.onglets.includes(onglet) || (onglet === "a-faire" && a.onglets.includes("en-retard"));

/**
 * File d’actions d’un onglet (la route choisit l’onglet) : recherche, puces par nature d’objet,
 * filtres de priorité et d’échéance, liste sélectionnable et panneau de détail à droite.
 */
export function FileActions({ donnees, onglet }: { donnees: MesActions; onglet: OngletFile }) {
  const tr = useT();
  const toast = useToast();
  /** Données de l’API réelle : pagination effective et aucune fenêtre d’échéance par défaut. */
  const reel = donnees.actions.some((a) => a.api);
  const fenetreDefaut: FiltreEcheance = reel || onglet === "cloturees" ? "toutes" : "trimestre";
  const [numero, setNumero] = useState(0);
  const [recherche, setRecherche] = useState("");
  const [objet, setObjet] = useState<FiltreObjet>("tous");
  const [retard, setRetard] = useState(false);
  const [priorite, setPriorite] = useState<FiltrePriorite>("toutes");
  const [echeance, setEcheance] = useState<FiltreEcheance>(fenetreDefaut);
  const [selection, setSelection] = useState("");

  const dOnglet = useMemo(() => donnees.actions.filter((a) => dansOnglet(a, onglet)), [donnees, onglet]);
  const filtresActifs = recherche.trim() !== "" || objet !== "tous" || retard || priorite !== "toutes" || echeance !== fenetreDefaut;

  const visibles = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return dOnglet.filter(
      (a) =>
        (objet === "tous" || a.objet.nature === objet) &&
        (!retard || a.onglets.includes("en-retard")) &&
        (priorite === "toutes" || a.priorite === priorite) &&
        dansFenetre(a, echeance, donnees.dateReference) &&
        (!q || [a.id, a.titre, a.objet.libelle, a.responsable].some((t) => t.toLowerCase().includes(q))),
    );
  }, [dOnglet, objet, retard, priorite, echeance, recherche, donnees.dateReference]);

  const natures = (Object.keys(OBJETS) as NatureObjet[]).filter((n) => dOnglet.some((a) => a.objet.nature === n));
  const enRetard = dOnglet.filter((a) => a.onglets.includes("en-retard")).length;
  const pages = Math.max(1, Math.ceil(visibles.length / PAR_PAGE));
  const courante = reel ? Math.min(numero, pages - 1) : 0;
  const page = visibles.slice(courante * PAR_PAGE, (courante + 1) * PAR_PAGE);
  const total = filtresActifs || reel ? visibles.length : Math.max(donnees.compteurs[onglet], visibles.length);
  const debut = courante * PAR_PAGE + 1;
  const active = page.find((a) => a.id === selection) ?? page[0];

  const changer = <T,>(f: (v: T) => void) => (v: T) => {
    f(v);
    setNumero(0);
  };
  const reinitialiser = () => {
    setRecherche("");
    setObjet("tous");
    setRetard(false);
    setPriorite("toutes");
    setEcheance(fenetreDefaut);
    setNumero(0);
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-space-sm">
        <Recherche valeur={recherche} changer={changer(setRecherche)} placeholder="Action, référence, objet…" />
        <PucesFiltre
          label={tr("Nature de l’objet d’origine")}
          actif={objet}
          choisir={changer(setObjet)}
          options={[
            { id: "tous" as FiltreObjet, libelle: "Toutes", n: dOnglet.length },
            ...natures.map((n) => ({ id: n as FiltreObjet, libelle: OBJETS[n].libelle, n: dOnglet.filter((a) => a.objet.nature === n).length })),
          ]}
        />
        {onglet === "a-faire" && enRetard > 0 && (
          <button
            type="button"
            aria-pressed={retard}
            onClick={() => changer(setRetard)(!retard)}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-full border px-space-md text-label-sm font-semibold transition-colors",
              retard ? "border-danger bg-danger text-on-error" : "border-danger-line bg-surface-container-lowest text-danger hover:bg-danger-tint",
            )}
          >
            <span className="material-symbols-outlined text-icon-sm">schedule</span>
            {tr("En retard")}
            <span className="tabular opacity-75">{enRetard}</span>
          </button>
        )}
        <div className="ml-auto flex flex-wrap items-center gap-space-sm">
          <MenuFiltre libelle={tr("Priorité")} valeur={priorite} options={OPTIONS_PRIORITE} onChange={changer(setPriorite)} />
          <MenuFiltre libelle={tr("Échéance")} icone="calendar_today" valeur={echeance} options={OPTIONS_ECHEANCE} onChange={changer(setEcheance)} />
          {filtresActifs && (
            <button
              className="flex h-9 items-center gap-1 rounded-lg px-space-sm text-label-sm text-on-surface-variant transition-colors hover:bg-surface-container-high"
              type="button"
              onClick={reinitialiser}
            >
              <span className="material-symbols-outlined text-icon-md">restart_alt</span>
              {tr("Réinitialiser")}
            </button>
          )}
        </div>
      </div>
      <div className="grid items-start gap-space-md xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className={cn(CARTE, "flex min-w-0 flex-col overflow-hidden")}>
          <div className="flex items-center justify-between gap-space-sm border-b border-line px-space-lg py-space-md">
            <div className="flex items-center gap-2">
              <h2 className="text-body-lg font-semibold text-ink">{tr(TITRES[onglet])}</h2>
              <span className="rounded bg-surface-container-high px-1.5 py-0.5 text-tiny font-semibold text-on-surface-variant tabular">{visibles.length}</span>
            </div>
            <span className="flex items-center gap-1 text-caption text-on-surface-variant">
              <span className="material-symbols-outlined text-icon-sm">sync</span>
              {tr("Synchronisé : {quand}", { quand: donnees.derniereSynchro })}
            </span>
          </div>
          {page.length === 0 ? (
            <EmptyState
              icon={filtresActifs ? "filter_alt_off" : "task_alt"}
              title={tr(filtresActifs ? "Aucune action ne correspond" : "Rien dans cet onglet")}
              description={tr(filtresActifs ? "Modifiez la recherche ou réinitialisez les filtres." : "Les actions apparaîtront ici dès qu’elles vous concerneront.")}
            />
          ) : (
            <div className="flex flex-col divide-y divide-surface-container" id="action-queue">
              {page.map((a) => (
                <LigneAction key={a.id} action={a} selectionnee={a.id === active?.id} onSelect={() => setSelection(a.id)} />
              ))}
            </div>
          )}
          <div className="flex items-center justify-between border-t border-line px-space-lg py-space-sm text-caption text-on-surface-variant">
            <span className="tabular">{page.length ? tr("Affichage de {debut} à {v2} sur {total} actions", { debut, v2: debut + page.length - 1, total }) : tr("Aucune action affichée")}</span>
            <div className="flex items-center gap-1">
              <button
                className="flex h-7 w-7 items-center justify-center rounded transition-colors hover:bg-surface-container disabled:opacity-40"
                disabled={courante === 0}
                onClick={() => setNumero(courante - 1)}
                type="button"
                aria-label={tr("Page précédente")}
              >
                <span className="material-symbols-outlined text-icon-sm">chevron_left</span>
              </button>
              <span className="rounded bg-surface-container-highest px-2 py-0.5 font-bold text-on-surface tabular">{courante + 1}</span>
              <button
                className="flex h-7 w-7 items-center justify-center rounded transition-colors hover:bg-surface-container disabled:opacity-40"
                type="button"
                aria-label={tr("Page suivante")}
                disabled={reel ? courante >= pages - 1 : total <= page.length}
                onClick={() => (reel ? setNumero(courante + 1) : toast({ title: "Page suivante", description: "Données de démonstration : seule la première page est disponible.", tone: "info" }))}
              >
                <span className="material-symbols-outlined text-icon-sm">chevron_right</span>
              </button>
            </div>
          </div>
        </div>
        {active && <DetailAction key={active.id} action={active} aujourdHui={donnees.dateReference.split("/").reverse().join("-")} />}
      </div>
    </>
  );
}

/** Ligne de la file : cliquer la sélectionne et affiche son détail à droite. */
function LigneAction({ action: a, selectionnee, onSelect }: { action: ActionOperationnelle; selectionnee: boolean; onSelect: () => void }) {
  const tr = useT();
  const ech = ECHEANCES[a.tonEcheance];
  const Titre = selectionnee ? "h2" : "h3";
  return (
    <div
      onClick={onSelect}
      className={cn(
        "p-space-lg transition-all cursor-pointer relative",
        selectionnee
          ? "bg-forest-tint"
          : a.critique
            ? "bg-error-container/20 hover:bg-error-container/30"
            : "bg-surface-container-lowest hover:bg-surface-container-low",
      )}
    >
      {selectionnee && <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-primary-container rounded-r" />}
      <div className="flex flex-col gap-2.5">
        <div className="flex items-start justify-between gap-space-md">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={cn(
                "font-caption text-caption font-bold px-2 py-0.5 rounded uppercase tracking-wider tabular",
                selectionnee ? "bg-primary-container text-on-primary" : a.critique ? "bg-error text-on-error" : "bg-surface-container-high text-on-surface-variant",
              )}
            >
              {a.id}
            </span>
            <Link
              href={a.objet.href}
              onClick={(e) => e.stopPropagation()}
              className={cn("inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-caption text-caption font-medium hover:underline", OBJETS[a.objet.nature].classes)}
            >
              <span aria-hidden>{a.objet.pictogramme}</span>
              <span>{tr(a.objet.libelle)}</span>
              {a.objet.precision && <span className="text-on-surface-variant text-tiny">{a.objet.precision}</span>}
            </Link>
          </div>
          <span className={cn("px-2.5 py-0.5 rounded-full font-caption text-caption shrink-0", a.critique ? PRIORITE_CRITIQUE : PRIORITES[a.priorite].classes)}>
            {tr(PRIORITES[a.priorite].libelle)}
          </span>
        </div>
        <Titre
          className={cn(
            "leading-snug",
            selectionnee ? "font-headline-sm text-headline-sm text-primary font-semibold" : "font-label-md text-label-md font-semibold",
            !selectionnee && (a.critique ? "text-error" : "text-on-surface"),
          )}
        >
          <button type="button" onClick={onSelect} aria-pressed={selectionnee} className="text-left">
            {tr(a.titre)}
          </button>
        </Titre>
        <div className="flex items-center justify-between flex-wrap gap-space-sm pt-1">
          <div className="flex items-center gap-3">
            <span className={cn("inline-flex items-center gap-1.5 rounded font-caption text-caption tabular", ech.classes)}>
              <span className="material-symbols-outlined text-icon-xs">{ech.icone}</span>
              <span>{a.echeanceLibelle}</span>
            </span>
            <span className="font-body-sm text-body-sm text-on-surface-variant">{tr("Resp: {responsable}", { responsable: a.responsable })}</span>
          </div>
          <Suivi action={a} />
        </div>
      </div>
    </div>
  );
}

function Suivi({ action: { suivi } }: { action: ActionOperationnelle }) {
  const tr = useT();
  switch (suivi.type) {
    case "progression":
      return (
        <div className="flex items-center gap-2">
          <span className={cn("font-caption text-caption font-medium tabular", suivi.ton === "secondary" ? "text-secondary" : "text-on-surface-variant")}>{tr(suivi.libelle)}</span>
          <div className="w-16 bg-surface-container-highest rounded-full h-1.5 overflow-hidden">
            <div className={cn("h-1.5 rounded-full", suivi.ton === "secondary" ? "bg-secondary" : "bg-primary-container")} style={{ width: `${suivi.valeur}%` }} />
          </div>
        </div>
      );
    case "preuve":
      return (
        <div className="flex items-center gap-1.5 text-on-surface-variant font-caption text-caption">
          <span className="material-symbols-outlined text-icon-xs text-secondary">inventory_2</span>
          <span>{tr(suivi.libelle)}</span>
        </div>
      );
    case "statut":
      return <span className="px-2 py-0.5 rounded bg-surface-container text-on-surface-variant font-caption text-caption">{tr(suivi.libelle)}</span>;
    case "escalade":
      return <span className="px-2.5 py-0.5 rounded bg-error-container text-on-error-container font-caption text-caption font-bold uppercase">{tr(suivi.libelle)}</span>;
  }
}
