"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BarreOnglets, classeOnglet, IconeOnglet, PastilleOnglet } from "@/components/layout/barre-onglets";
import { EmptyState, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { ActionOperationnelle, MesActions, NatureObjet, OngletFile, PrioriteFile } from "@/types/actions";
import { DetailAction } from "./detail-action";
import { MenuFiltre } from "./menu-filtre";
import { ECHEANCES, OBJETS, PRIORITES, PRIORITE_CRITIQUE } from "./styles";
import { useT } from "@/i18n/client";

const PAR_PAGE = 6;

const ONGLETS: { id: OngletFile; libelle: string; icone: string }[] = [
  { id: "a-faire", libelle: "À faire", icone: "pending_actions" },
  { id: "a-valider", libelle: "À valider", icone: "rule" },
  { id: "en-retard", libelle: "En retard", icone: "schedule" },
  { id: "cloturees", libelle: "Clôturées", icone: "task_alt" },
];

type FiltreObjet = "tous" | NatureObjet;
type FiltrePriorite = "toutes" | PrioriteFile;
type FiltreEcheance = "trimestre" | "mois" | "semaine" | "toutes";

const OPTIONS_OBJET = [{ valeur: "tous" as FiltreObjet, libelle: "Tous les objets" }, ...(Object.keys(OBJETS) as NatureObjet[]).map((n) => ({ valeur: n as FiltreObjet, libelle: OBJETS[n].libelle }))];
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

/** Onglets, filtres, file d'actions sélectionnable et panneau de détail. */
export function FileActions({ donnees }: { donnees: MesActions }) {
  const tr = useT();
  const toast = useToast();
  /** Données de l’API réelle : pagination effective et aucune fenêtre d’échéance par défaut. */
  const reel = donnees.actions.some((a) => a.api);
  const fenetreDefaut: FiltreEcheance = reel ? "toutes" : "trimestre";
  const [numero, setNumero] = useState(0);
  const [onglet, setOnglet] = useState<OngletFile>("a-faire");
  const [recherche, setRecherche] = useState("");
  const [objet, setObjet] = useState<FiltreObjet>("tous");
  const [priorite, setPriorite] = useState<FiltrePriorite>("toutes");
  const [echeance, setEcheance] = useState<FiltreEcheance>(fenetreDefaut);
  const [selection, setSelection] = useState(donnees.actions[0]?.id ?? "");

  const filtresActifs = recherche.trim() !== "" || objet !== "tous" || priorite !== "toutes" || echeance !== fenetreDefaut;

  const visibles = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return donnees.actions.filter(
      (a) =>
        a.onglets.includes(onglet) &&
        (objet === "tous" || a.objet.nature === objet) &&
        (priorite === "toutes" || a.priorite === priorite) &&
        dansFenetre(a, echeance, donnees.dateReference) &&
        (!q || [a.id, a.titre, a.objet.libelle, a.responsable].some((t) => t.toLowerCase().includes(q))),
    );
  }, [donnees, onglet, objet, priorite, echeance, recherche]);

  const pages = Math.max(1, Math.ceil(visibles.length / PAR_PAGE));
  const courante = reel ? Math.min(numero, pages - 1) : 0;
  const page = visibles.slice(courante * PAR_PAGE, (courante + 1) * PAR_PAGE);
  const total = filtresActifs || reel ? visibles.length : Math.max(donnees.compteurs[onglet], visibles.length);
  const debut = courante * PAR_PAGE + 1;
  const active = page.find((a) => a.id === selection) ?? page[0];

  const reinitialiser = () => {
    setRecherche("");
    setObjet("tous");
    setPriorite("toutes");
    setEcheance(fenetreDefaut);
    setNumero(0);
  };

  return (
    <>
      <div className="flex flex-col gap-space-md">
        <div className="flex flex-wrap items-end justify-between gap-space-md">
          <div className="min-w-0 flex-1">
            <BarreOnglets label={tr("Files d'actions")} role="tablist">
              {ONGLETS.map((o) => {
                const actif = o.id === onglet;
                const retard = o.id === "en-retard";
                return (
                  <button
                    key={o.id}
                    role="tab"
                    aria-selected={actif}
                    type="button"
                    onClick={() => {
                      setOnglet(o.id);
                      setNumero(0);
                    }}
                    className={cn(classeOnglet(actif), retard && !actif && "text-error")}
                  >
                    <IconeOnglet nom={o.icone} actif={actif} />
                    <span className={cn(retard && !actif && "font-semibold")}>{tr(o.libelle)}</span>
                    {retard ? (
                      <span className="rounded bg-error px-1.5 py-0.5 text-tiny leading-none font-bold text-on-error tabular">{donnees.compteurs[o.id]}</span>
                    ) : (
                      <PastilleOnglet actif={actif}>{donnees.compteurs[o.id]}</PastilleOnglet>
                    )}
                  </button>
                );
              })}
            </BarreOnglets>
          </div>
          <div className="flex shrink-0 items-center gap-2 pb-2.5 font-caption text-caption text-on-surface-variant">
            <span className="material-symbols-outlined text-icon-sm">sync</span>
            <span>{tr("Dernière synchro GRC : {derniereSynchro}", { derniereSynchro: donnees.derniereSynchro })}</span>
          </div>
        </div>
        <div className="px-space-xl py-space-md rounded-xl bg-surface-container-lowest shadow-xs flex flex-wrap items-center justify-between gap-space-md">
          <div className="flex-1 min-w-65 max-w-md relative flex items-center">
            <span className="material-symbols-outlined absolute left-3 text-outline text-icon-md">filter_alt</span>
            <input
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              aria-label={tr("Rechercher une action")}
              className="w-full h-9 pl-9 pr-4 rounded-lg bg-surface text-on-surface font-body-sm text-body-sm placeholder:text-outline focus:outline-hidden focus:ring-1 focus:ring-primary-container"
              placeholder={tr("Rechercher une action, un code objet...")}
              type="text"
            />
          </div>
          <div className="flex items-center gap-space-sm flex-wrap">
            <MenuFiltre libelle={tr("Objet")} valeur={objet} options={OPTIONS_OBJET} onChange={setObjet} />
            <MenuFiltre libelle={tr("Priorité")} valeur={priorite} options={OPTIONS_PRIORITE} onChange={setPriorite} />
            <MenuFiltre libelle={tr("Échéance")} icone="calendar_today" valeur={echeance} options={OPTIONS_ECHEANCE} onChange={setEcheance} />
            <button
              className="h-9 px-3 rounded-lg bg-surface hover:bg-surface-container-high text-on-surface-variant flex items-center justify-center transition-colors"
              title={tr("Réinitialiser filtres")}
              aria-label={tr("Réinitialiser filtres")}
              type="button"
              onClick={reinitialiser}
            >
              <span className="material-symbols-outlined text-icon-md">restart_alt</span>
            </button>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-start">
        <div className="lg:col-span-7 flex flex-col rounded-xl bg-surface-container-lowest shadow-xs overflow-hidden">
          <div className="px-space-lg py-3 bg-surface-container-low flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-label-md text-label-md font-semibold text-primary">{tr("Actions Prioritaires Assignées")}</span>
              <span className="px-2 py-0.5 rounded-full bg-surface-container-highest text-on-surface-variant font-caption text-caption">{tr("{length} affichées", { length: page.length })}</span>
            </div>
            <div className="flex items-center gap-3 font-caption text-caption text-on-surface-variant">
              <span>{tr("Tri par criticité temporelle")}</span>
              <span className="material-symbols-outlined text-icon-xs">swap_vert</span>
            </div>
          </div>
          {page.length === 0 ? (
            <EmptyState icon="filter_alt_off" title={tr("Aucune action ne correspond")} description={tr("Modifiez la recherche ou réinitialisez les filtres.")} />
          ) : (
            <div className="flex flex-col" id="action-queue">
              {page.map((a) => (
                <LigneAction key={a.id} action={a} selectionnee={a.id === active?.id} onSelect={() => setSelection(a.id)} />
              ))}
            </div>
          )}
          <div className="px-space-lg py-3 bg-surface-container-low flex items-center justify-between text-on-surface-variant font-caption text-caption">
            <span className="tabular">{page.length ? tr("Affichage de {debut} à {v2} sur {total} actions", { debut, v2: debut + page.length - 1, total }) : tr("Aucune action affichée")}</span>
            <div className="flex items-center gap-1">
              <button
                className="w-7 h-7 rounded flex items-center justify-center hover:bg-surface-container transition-colors disabled:opacity-40"
                disabled={courante === 0}
                onClick={() => setNumero(courante - 1)}
                type="button"
                aria-label={tr("Page précédente")}
              >
                <span className="material-symbols-outlined text-icon-sm">chevron_left</span>
              </button>
              <span className="px-2 py-0.5 rounded bg-surface-container-highest text-on-surface font-bold tabular">{courante + 1}</span>
              <button
                className="w-7 h-7 rounded flex items-center justify-center hover:bg-surface-container transition-colors disabled:opacity-40"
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
          ? "bg-secondary-container/20 hover:bg-secondary-container/30"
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
