"use client";

import { useState, type ReactNode } from "react";
import { Icon, useToast } from "@/components/ui";
import { Recap, useConfirmation } from "@/features/commun/confirmation";
import { cn } from "@/lib/cn";
import type { NiveauRisque } from "@/types/commun";
import type {
  CategorieTiers,
  EtatDueDiligence,
  ProchaineRevue,
  RegistreTiers,
  StatutTiers,
  Tiers,
} from "@/types/tiers";
import { DossierTiers } from "./dossier-tiers";
import { useT } from "@/i18n/client";

type Filtres = {
  recherche: string;
  categorie: CategorieTiers | "tous";
  niveau: NiveauRisque | "tous";
  psee: boolean;
  echues: boolean;
  horsUemoa: boolean;
  reservesLcbFt: boolean;
};

/** État affiché à l'ouverture de l'écran (identique à la maquette). */
const FILTRES_INITIAUX: Filtres = {
  recherche: "Finacle",
  categorie: "it-cloud",
  niveau: "tous",
  psee: true,
  echues: false,
  horsUemoa: false,
  reservesLcbFt: false,
};

const NIVEAUX: { valeur: NiveauRisque; libelle: string; classes: string }[] = [
  {
    valeur: "critique",
    libelle: "Critique",
    classes: "bg-error text-on-error font-bold",
  },
  {
    valeur: "eleve",
    libelle: "Élevé",
    classes: "bg-tertiary-fixed text-on-tertiary-fixed font-bold",
  },
  {
    valeur: "modere",
    libelle: "Modéré",
    classes: "bg-surface-variant text-on-surface-variant font-semibold",
  },
  {
    valeur: "faible",
    libelle: "Faible",
    classes: "bg-secondary-fixed text-on-secondary-fixed font-semibold",
  },
];

const STATUTS: Record<
  StatutTiers,
  { libelle: string; classes: string; point: string }
> = {
  "sous-surveillance": {
    libelle: "Sous surveillance",
    classes: "bg-secondary-container text-on-secondary-container font-semibold",
    point: "bg-secondary",
  },
  approuve: {
    libelle: "Approuvé",
    classes: "bg-surface-container text-on-surface font-semibold",
    point: "bg-primary-container",
  },
  "revue-echue": {
    libelle: "Revue Échue",
    classes: "bg-error-container text-on-error-container font-bold",
    point: "bg-error",
  },
  "en-due-diligence": {
    libelle: "En due diligence",
    classes: "bg-surface-container-high text-on-surface font-semibold",
    point: "bg-outline",
  },
};

const REVUE: Record<ProchaineRevue["alerte"], { date: string; delai: string }> =
  {
    normale: { date: "text-on-surface", delai: "text-outline" },
    proche: {
      date: "font-semibold text-on-surface",
      delai: "text-secondary font-medium",
    },
    retard: { date: "font-bold text-error", delai: "text-error font-semibold" },
  };

const DUE_DIL: Record<EtatDueDiligence, string> = {
  valide: "bg-surface-container-high text-primary font-semibold",
  attente: "bg-surface-container-high text-outline font-semibold",
  expire: "bg-error-container text-on-error-container font-bold",
};

const CHAMP =
  "h-9 rounded bg-surface-container-low font-body-sm text-body-sm text-on-surface focus:outline-hidden";
const TH = "py-2.5 px-space-sm font-semibold";

function filtrer(liste: Tiers[], f: Filtres) {
  const q = f.recherche.trim().toLowerCase();
  return liste.filter(
    (t) =>
      (!q ||
        [t.nom, t.service, t.type, t.numero, t.dossier.contrat.reference].some(
          (v) => v.toLowerCase().includes(q),
        )) &&
      (f.categorie === "tous" || t.categorie === f.categorie) &&
      (f.niveau === "tous" || t.niveau === f.niveau) &&
      (!f.psee || t.psee) &&
      (!f.echues || t.dueDiligenceEchue) &&
      (!f.horsUemoa || t.horsUemoa) &&
      (!f.reservesLcbFt || t.reserveLcbFt),
  );
}

/** Barre de filtres, tableau du registre et volet d'inspection du tiers sélectionné. */
export function RegistreTiersInteractif({
  registre,
  children,
}: {
  registre: RegistreTiers;
  children?: ReactNode;
}) {
  const trad = useT();
  const toast = useToast();
  const { confirmer, fenetre } = useConfirmation();
  const [filtres, setFiltres] = useState<Filtres>(FILTRES_INITIAUX);
  // Les filtres de la maquette ne s'appliquent qu'à partir de la première modification.
  const [applique, setApplique] = useState(false);
  const [selection, setSelection] = useState<string | null>(
    registre.tiersSelectionne,
  );

  const modifier = (patch: Partial<Filtres>) => {
    setFiltres((f) => ({ ...f, ...patch }));
    setApplique(true);
  };
  const reinitialiser = () => {
    setFiltres(FILTRES_INITIAUX);
    setApplique(false);
  };

  const lignes = applique ? filtrer(registre.tiers, filtres) : registre.tiers;
  const selectionne = registre.tiers.find((t) => t.id === selection) ?? null;
  const { kpis, filtresRapides: fr } = registre;

  const rapides: {
    cle: "psee" | "echues" | "horsUemoa" | "reservesLcbFt";
    libelle: string;
  }[] = [
    { cle: "psee", libelle: trad("PSEE Uniquement") },
    {
      cle: "echues",
      libelle: trad("Due Diligences Échues ({echues})", { echues: fr.echues }),
    },
    {
      cle: "horsUemoa",
      libelle: trad("Tier-1 Hors UEMOA ({horsUemoa})", {
        horsUemoa: fr.horsUemoa,
      }),
    },
    {
      cle: "reservesLcbFt",
      libelle: trad("Réserves LCB-FT ({reservesLcbFt})", {
        reservesLcbFt: fr.reservesLcbFt,
      }),
    },
  ];

  return (
    <div className="grid grid-cols-1 items-start gap-space-xl xl:grid-cols-12">
      <div
        className={cn(
          "flex flex-col gap-space-xl",
          selectionne ? "xl:col-span-8" : "xl:col-span-12",
        )}
      >
        <div className="flex flex-col gap-space-sm rounded-2xl border border-line bg-surface-container-lowest p-space-xl">
          <div className="flex flex-col justify-between gap-space-sm md:flex-row md:items-center">
            <div className="relative min-w-55 flex-1">
              <Icon
                name="search"
                size="md"
                className="absolute top-2.5 left-3 text-outline"
              />
              <input
                className={cn(
                  CHAMP,
                  "w-full pr-4 pl-9 transition-all placeholder:text-outline focus:bg-surface-container-lowest",
                )}
                placeholder={trad(
                  "Rechercher par nom, SIREN, contact, contrat...",
                )}
                aria-label={trad("Rechercher un tiers")}
                type="text"
                value={filtres.recherche}
                onChange={(e) => modifier({ recherche: e.target.value })}
              />
            </div>
            <div className="flex items-center gap-space-xs">
              <select
                className={cn(CHAMP, "cursor-pointer px-space-sm")}
                aria-label={trad("Type de tiers")}
                value={filtres.categorie}
                onChange={(e) =>
                  modifier({
                    categorie: e.target.value as Filtres["categorie"],
                  })
                }
              >
                {registre.categories.map((c) => (
                  <option key={c.valeur} value={c.valeur}>
                    {trad(c.libelle)} ({c.nombre})
                  </option>
                ))}
              </select>
              <select
                className={cn(CHAMP, "cursor-pointer px-space-sm")}
                aria-label={trad("Niveau de risque")}
                value={filtres.niveau}
                onChange={(e) =>
                  modifier({ niveau: e.target.value as Filtres["niveau"] })
                }
              >
                <option value="tous">{trad("Niveau de risque : Tous")}</option>
                {NIVEAUX.map((n) => (
                  <option key={n.valeur} value={n.valeur}>
                    {trad(n.libelle)}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-space-sm pt-space-xs">
            <div className="flex items-center gap-space-xs">
              <span className="mr-1 font-caption text-caption font-semibold text-outline uppercase">
                {trad("Filtres rapides :")}
              </span>
              {rapides.map((r) =>
                filtres[r.cle] ? (
                  <button
                    key={r.cle}
                    type="button"
                    aria-pressed="true"
                    onClick={() => modifier({ [r.cle]: false })}
                    className="flex items-center gap-1 rounded-full bg-primary-container px-2 py-1 font-caption text-caption font-semibold text-on-primary"
                  >
                    <span>{trad(r.libelle)}</span>
                    <Icon name="check" size="xs" />
                  </button>
                ) : (
                  <button
                    key={r.cle}
                    type="button"
                    aria-pressed="false"
                    onClick={() => modifier({ [r.cle]: true })}
                    className="rounded-full bg-surface-container px-2 py-1 font-caption text-caption text-on-surface transition-colors hover:bg-surface-container-high"
                  >
                    {trad(r.libelle)}
                  </button>
                ),
              )}
            </div>
            <div className="flex items-center gap-2">
              <span className="font-caption text-caption text-outline">
                {trad("Affichage :")}{" "}
                <strong className="tabular">{lignes.length}</strong> sur{" "}
                {filtres.psee ? `${kpis.psee} PSEE` : `${kpis.actifs} tiers`}
              </span>
              <button
                className="rounded p-1 text-outline transition-colors hover:bg-surface-container hover:text-on-surface"
                title={trad("Actualiser la liste")}
                aria-label={trad("Actualiser la liste")}
                type="button"
                onClick={reinitialiser}
              >
                <Icon name="refresh" size="md" />
              </button>
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-line bg-surface-container-lowest">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left font-body-sm text-body-sm">
              <thead>
                <tr className="bg-surface-container-low font-caption text-caption tracking-wider text-outline uppercase select-none">
                  <th className="px-space-md py-2.5 font-semibold">
                    {trad("Tiers & Service Critique")}
                  </th>
                  <th className={TH}>{trad("Type")}</th>
                  <th className={TH}>{trad("Juridiction")}</th>
                  <th className={cn(TH, "text-center")}>
                    {trad("Niveau Risque")}
                  </th>
                  <th className={cn(TH, "text-center")}>{trad("Statut")}</th>
                  <th className={TH}>{trad("Prochaine Revue")}</th>
                  <th className={cn(TH, "text-center")}>
                    {trad("ESG / Due Dil.")}
                  </th>
                  <th className={cn(TH, "text-right")}>{trad("Actions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container">
                {lignes.length === 0 && (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-space-md py-space-xl text-center text-on-surface-variant"
                    >
                      {trad(
                        "Aucun tiers ne correspond aux filtres sélectionnés.",
                      )}
                    </td>
                  </tr>
                )}
                {lignes.map((t) => {
                  const actif = t.id === selection;
                  const critique = t.niveau === "critique";
                  const niveau = NIVEAUX.find((n) => n.valeur === t.niveau)!;
                  const statut = STATUTS[t.statut];
                  return (
                    <tr
                      key={t.id}
                      onClick={() => setSelection(t.id)}
                      aria-selected={actif}
                      className={cn(
                        "cursor-pointer transition-colors",
                        actif
                          ? "relative bg-surface-container/70"
                          : "hover:bg-surface-container-low",
                        !actif && critique && "bg-error-container/10",
                      )}
                    >
                      <td className="px-space-md py-3">
                        <div className="flex items-center gap-space-sm">
                          <div
                            className={cn(
                              "h-10 w-1.5 shrink-0",
                              actif
                                ? "rounded-full bg-primary-container"
                                : critique
                                  ? "rounded-full bg-error"
                                  : "bg-transparent",
                            )}
                          />
                          <div
                            className={cn(
                              "flex h-8 w-8 shrink-0 items-center justify-center rounded text-caption font-bold",
                              actif
                                ? "bg-primary-container text-on-primary"
                                : critique
                                  ? "bg-tertiary text-on-tertiary"
                                  : "bg-surface-container-high text-on-surface",
                            )}
                          >
                            {t.initiales}
                          </div>
                          <div className="flex min-w-0 flex-col">
                            <div className="flex items-center gap-1.5">
                              <span
                                className={cn(
                                  "truncate font-label-md text-label-md",
                                  actif
                                    ? "font-bold text-primary"
                                    : "font-semibold text-on-surface",
                                )}
                              >
                                {t.nom}
                              </span>
                              {t.psee && (
                                <span className="rounded bg-error-container px-1 font-caption text-tiny font-bold text-on-error-container">
                                  PSEE
                                </span>
                              )}
                            </div>
                            <span className="truncate font-caption text-caption text-outline">
                              {t.service}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-space-sm py-3">
                        <span className="font-body-sm text-body-sm text-on-surface">
                          {t.type}
                        </span>
                      </td>
                      <td className="px-space-sm py-3">
                        <div className="flex items-center gap-1 font-caption text-caption">
                          <span className="font-semibold text-on-surface">
                            {t.juridiction}
                          </span>
                          {t.juridictionNote && (
                            <span
                              className="text-tiny text-outline"
                              title={t.juridictionNote.info}
                            >
                              {trad(t.juridictionNote.libelle)}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-space-sm py-3 text-center">
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full px-2 py-0.5 font-caption text-caption tabular",
                            niveau.classes,
                          )}
                        >
                          {trad(niveau.libelle)} ({t.score}/100)
                        </span>
                      </td>
                      <td className="px-space-sm py-3 text-center">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-caption text-caption",
                            statut.classes,
                          )}
                        >
                          <span
                            className={cn(
                              "h-1.5 w-1.5 rounded-full",
                              statut.point,
                            )}
                          />
                          {trad(statut.libelle)}
                        </span>
                      </td>
                      <td className="px-space-sm py-3">
                        <div className="flex flex-col">
                          <span
                            className={cn(
                              "font-body-sm text-body-sm tabular",
                              REVUE[t.prochaineRevue.alerte].date,
                            )}
                          >
                            {t.prochaineRevue.date}
                          </span>
                          <span
                            className={cn(
                              "font-caption text-caption tabular",
                              REVUE[t.prochaineRevue.alerte].delai,
                            )}
                          >
                            {t.prochaineRevue.delai}
                          </span>
                        </div>
                      </td>
                      <td className="px-space-sm py-3 text-center">
                        <span
                          className={cn(
                            "rounded px-1.5 py-0.5 font-caption text-caption tabular",
                            DUE_DIL[t.dueDiligence.etat],
                          )}
                        >
                          {trad(t.dueDiligence.libelle)}
                        </span>
                      </td>
                      <td className="px-space-sm py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            className={cn(
                              "rounded p-1 hover:bg-surface-container",
                              actif
                                ? "text-primary"
                                : "text-outline hover:text-on-surface",
                            )}
                            title={trad("Inspecter le dossier")}
                            aria-label={trad("Inspecter le dossier {nom}", {
                              nom: t.nom,
                            })}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelection(t.id);
                            }}
                          >
                            <Icon name="visibility" size="md" />
                          </button>
                          <button
                            className="rounded p-1 text-outline hover:bg-surface-container hover:text-on-surface"
                            title={trad("Menu contextuel")}
                            aria-label={trad("Actions sur {nom}", {
                              nom: t.nom,
                            })}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              confirmer({
                                titre: "Agir sur le tiers",
                                description:
                                  "Choisissez l’opération ; elle est tracée dans le dossier du tiers.",
                                icone: "tune",
                                envoi: "Appliquer",
                                toast: "Opération enregistrée",
                                detail: t.nom,
                                recapitulatif: (
                                  <Recap
                                    lignes={[
                                      ["Tiers", t.nom],
                                      ["Référence", `TIER-ID ${t.numero}`],
                                    ]}
                                  />
                                ),
                                champs: [
                                  {
                                    nom: "operation",
                                    label: "Opération",
                                    type: "cartes",
                                    requis: true,
                                    defaut: "revue",
                                    options: [
                                      {
                                        value: "revue",
                                        label: "Relancer la revue",
                                        icone: "autorenew",
                                      },
                                      {
                                        value: "export",
                                        label: "Exporter la fiche",
                                        icone: "download",
                                      },
                                      {
                                        value: "archiver",
                                        label: "Archiver",
                                        icone: "archive",
                                      },
                                    ],
                                  },
                                  {
                                    nom: "motif",
                                    label: "Motif",
                                    type: "zone",
                                  },
                                ],
                              });
                            }}
                          >
                            <Icon name="more_vert" size="md" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between bg-surface-container-low px-space-md py-space-sm font-caption text-caption text-on-surface-variant">
            <div className="flex items-center gap-2">
              <span>
                {trad("Lignes par page :")}{" "}
                <strong className="tabular">{registre.lignesParPage}</strong>{" "}
                {trad("sur {actifs} tiers enregistrés", {
                  actifs: kpis.actifs,
                })}
              </span>
            </div>
            <div className="flex items-center gap-space-sm">
              <span className="tabular">
                {trad("Page 1 de {totalPages}", {
                  totalPages: registre.totalPages,
                })}
              </span>
              <div className="flex items-center gap-1">
                <button
                  className="rounded bg-surface-container-lowest p-1 text-outline shadow-xs hover:text-on-surface disabled:opacity-40"
                  disabled
                  aria-label={trad("Page précédente")}
                  type="button"
                >
                  <Icon name="chevron_left" size="sm" />
                </button>
                <button
                  className="rounded bg-surface-container-lowest p-1 text-on-surface shadow-xs hover:bg-surface-container"
                  aria-label={trad("Page suivante")}
                  type="button"
                  onClick={() =>
                    toast({
                      title: trad("Page 2 de {total}", { total: registre.totalPages }),
                      description: "Chargement des tiers suivants du registre.",
                      tone: "info",
                    })
                  }
                >
                  <Icon name="chevron_right" size="sm" />
                </button>
              </div>
            </div>
          </div>
        </div>
        {children}
      </div>
      {selectionne && (
        <div className="flex flex-col gap-space-xl xl:col-span-4">
          <DossierTiers
            key={selectionne.id}
            tiers={selectionne}
            onFermer={() => setSelection(null)}
          />
        </div>
      )}
      {fenetre}
    </div>
  );
}
