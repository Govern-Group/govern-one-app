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
import { OBJETS, POINT_PRIORITE, PRIORITES } from "./styles";
import { useLangue, useT } from "@/i18n/client";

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

  const changer =
    <T,>(f: (v: T) => void) =>
    (v: T) => {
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
      <div className="grid items-start gap-space-md xl:grid-cols-[minmax(0,1fr)_400px]">
        <div className={cn(CARTE, "flex min-w-0 flex-col overflow-hidden")}>
          <div className="flex flex-wrap items-center justify-between gap-space-sm px-space-lg pt-space-lg pb-space-sm">
            <div className="flex items-baseline gap-2">
              <h2 className="text-body-lg font-semibold text-ink">{tr(TITRES[onglet])}</h2>
              <span className="text-body-sm text-on-surface-variant tabular">{visibles.length}</span>
            </div>
            <div className="flex items-center gap-space-sm text-caption text-outline">
              <span className="hidden items-center gap-space-sm md:flex">
                {LEGENDE.map((p) => (
                  <span key={p} className="flex items-center gap-1">
                    <span className={cn("h-1.5 w-1.5 rounded-full", POINT_PRIORITE[p])} />
                    {tr(PRIORITES[p].libelle)}
                  </span>
                ))}
                <span className="h-3.5 w-px bg-line" />
              </span>
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-icon-xs">sync</span>
                {tr("Synchronisé : {quand}", { quand: donnees.derniereSynchro })}
              </span>
            </div>
          </div>
          {page.length === 0 ? (
            <EmptyState
              icon={filtresActifs ? "filter_alt_off" : "task_alt"}
              title={tr(filtresActifs ? "Aucune action ne correspond" : "Rien dans cet onglet")}
              description={tr(filtresActifs ? "Modifiez la recherche ou réinitialisez les filtres." : "Les actions apparaîtront ici dès qu’elles vous concerneront.")}
            />
          ) : (
            <>
              <div className={cn(GRILLE_LIGNE, "border-b border-line py-1 text-mini font-semibold tracking-wider text-outline uppercase")}>
                <span />
                <span>{tr("Action")}</span>
                <span className="hidden md:block">{tr("Avancement")}</span>
                <span className="text-right">{tr("Échéance")}</span>
              </div>
              <div className="flex flex-col px-1.5 pb-space-sm" id="action-queue">
                {groupes(page, onglet, donnees.dateReference).map((g) => (
                  <div key={g.id} role="group" aria-label={g.libelle ? tr(g.libelle) : undefined}>
                    {g.libelle && (
                      <div className="flex items-center gap-2 px-space-md pt-space-md pb-1">
                        <span className={cn("text-mini font-semibold tracking-wider uppercase", g.ton)}>{tr(g.libelle)}</span>
                        <span className="text-mini text-outline tabular">{g.actions.length}</span>
                        <span className="h-px flex-1 bg-surface-container" />
                      </div>
                    )}
                    {g.actions.map((a) => (
                      <LigneAction key={a.id} action={a} reference={donnees.dateReference} selectionnee={a.id === active?.id} onSelect={() => setSelection(a.id)} />
                    ))}
                  </div>
                ))}
              </div>
            </>
          )}
          <div className="mt-auto flex items-center justify-between border-t border-line px-space-lg py-space-sm text-caption text-on-surface-variant">
            <span className="tabular">{page.length ? tr("{debut} à {v2} sur {total}", { debut, v2: debut + page.length - 1, total }) : tr("Aucune action affichée")}</span>
            <div className="flex items-center gap-0.5">
              <button
                className="flex h-7 w-7 items-center justify-center rounded-md text-on-surface-variant transition-colors hover:bg-surface-container disabled:opacity-40"
                disabled={courante === 0}
                onClick={() => setNumero(courante - 1)}
                type="button"
                aria-label={tr("Page précédente")}
              >
                <span className="material-symbols-outlined text-icon-sm">chevron_left</span>
              </button>
              <span className="px-1.5 font-semibold text-on-surface tabular">{courante + 1}</span>
              <button
                className="flex h-7 w-7 items-center justify-center rounded-md text-on-surface-variant transition-colors hover:bg-surface-container disabled:opacity-40"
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

const LEGENDE: PrioriteFile[] = ["critique", "haute", "moyenne"];

/** Colonnes d’une ligne : point de priorité, action, avancement, échéance. */
const GRILLE_LIGNE = "grid grid-cols-[8px_minmax(0,1fr)_128px] items-center gap-3.5 px-space-lg md:grid-cols-[8px_minmax(0,1fr)_140px_128px]";

/** Jours entre la date de session et l’échéance (négatif : échue). */
const joursRestants = (a: ActionOperationnelle, reference: string) => Math.round((versDate(a.echeance) - versDate(reference)) / JOUR);

/** Lignes de la page regroupées par échéance (en retard, sous 7 jours, plus tard) ; sans groupe pour les actions clôturées. */
function groupes(actions: ActionOperationnelle[], onglet: OngletFile, reference: string) {
  if (onglet === "cloturees") return [{ id: "toutes", libelle: "", ton: "", actions }];
  const g = [
    { id: "retard", libelle: "En retard", ton: "text-danger", actions: [] as ActionOperationnelle[] },
    { id: "semaine", libelle: "Sous 7 jours", ton: "text-warning", actions: [] as ActionOperationnelle[] },
    { id: "plus-tard", libelle: "Plus tard", ton: "text-on-surface-variant", actions: [] as ActionOperationnelle[] },
  ];
  for (const a of actions) {
    const j = joursRestants(a, reference);
    g[j < 0 ? 0 : j <= 7 ? 1 : 2].actions.push(a);
  }
  return g.filter((x) => x.actions.length);
}

/** Ligne de la file : cliquer la sélectionne et affiche son détail à droite. */
function LigneAction({ action: a, reference, selectionnee, onSelect }: { action: ActionOperationnelle; reference: string; selectionnee: boolean; onSelect: () => void }) {
  const tr = useT();
  const langue = useLangue();
  const j = joursRestants(a, reference);
  const date = new Date(versDate(a.echeance)).toLocaleDateString(langue, { day: "numeric", month: "short", timeZone: "UTC" });
  const echeance = j < 0 ? tr("Retard de {n} j", { n: -j }) : j === 0 ? tr("Aujourd’hui") : j <= 7 ? tr("{date} · J-{n}", { date, n: j }) : date;
  return (
    <div onClick={onSelect} className={cn(GRILLE_LIGNE, "cursor-pointer rounded-lg py-3 transition-colors", selectionnee ? "bg-forest-tint" : "hover:bg-surface-container-low")}>
      <span title={tr("Priorité {p}", { p: tr(PRIORITES[a.priorite].libelle).toLowerCase() })} className={cn("h-2 w-2 rounded-full", POINT_PRIORITE[a.priorite])} />
      <div className="min-w-0">
        <h3 className={cn("truncate text-body-sm text-ink", selectionnee ? "font-semibold" : "font-medium")}>
          <button type="button" onClick={onSelect} aria-pressed={selectionnee} title={tr(a.titre)} className="max-w-full truncate text-left">
            {tr(a.titre)}
          </button>
        </h3>
        <div className="mt-0.5 flex items-center gap-1.5 truncate text-caption text-on-surface-variant">
          <span className="font-mono text-tiny tabular">{a.id}</span>
          <span aria-hidden>·</span>
          <Link href={a.objet.href} onClick={(e) => e.stopPropagation()} className="truncate font-medium text-primary-container hover:underline">
            {tr(a.objet.libelle)}
          </Link>
        </div>
      </div>
      <div className="hidden min-w-0 md:block">
        <Suivi action={a} />
      </div>
      <div className="flex items-center justify-end gap-2">
        <span className={cn("text-caption whitespace-nowrap tabular", j < 0 ? "font-semibold text-danger" : j <= 7 ? "font-semibold text-warning" : "text-on-surface-variant")}>{echeance}</span>
        <span title={a.responsable} className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface-container-high text-mini font-bold text-primary-container">
          {a.detail.executant.initiales}
        </span>
      </div>
    </div>
  );
}

function Suivi({ action: { suivi } }: { action: ActionOperationnelle }) {
  const tr = useT();
  if (suivi.type === "progression")
    return (
      <div className="flex items-center gap-2">
        <div className="h-1 flex-1 overflow-hidden rounded-full bg-surface-container-highest">
          <div className="h-full rounded-full bg-primary-container" style={{ width: `${suivi.valeur}%` }} />
        </div>
        <span className="w-8 text-right text-caption text-on-surface-variant tabular">{tr("{n} %", { n: suivi.valeur })}</span>
      </div>
    );
  return (
    <span title={tr(suivi.libelle)} className={cn("block truncate text-caption", suivi.type === "escalade" ? "font-semibold text-danger" : "text-on-surface-variant")}>
      {tr(suivi.libelle)}
    </span>
  );
}
