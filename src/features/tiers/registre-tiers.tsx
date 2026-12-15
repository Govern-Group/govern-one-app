"use client";

import { useState, type ReactNode } from "react";
import { Icon, Pagination } from "@/components/ui";
import { Recap, useConfirmation } from "@/features/commun/confirmation";
import { PucesFiltre } from "@/features/gouvernance/elements-api";
import { cn } from "@/lib/cn";
import type { NiveauRisque } from "@/types/commun";
import type { CategorieTiers, ProchaineRevue, RegistreTiers, Tiers } from "@/types/tiers";
import { DossierTiers } from "./dossier-tiers";
import { Initiales, Jauge, PastillePoint, STATUTS_TIERS, TEINTE_NIVEAU, TEINTES } from "./elements-tiers";
import { useT } from "@/i18n/client";

type Rapide = "tous" | "psee" | "echues" | "horsUemoa" | "reservesLcbFt";

const NIVEAUX: { valeur: NiveauRisque; libelle: string }[] = [
  { valeur: "critique", libelle: "Critique" },
  { valeur: "eleve", libelle: "Élevé" },
  { valeur: "modere", libelle: "Modéré" },
  { valeur: "faible", libelle: "Faible" },
];

const DELAI_REVUE: Record<ProchaineRevue["alerte"], string> = {
  normale: "text-outline",
  proche: "font-semibold text-warning",
  retard: "font-semibold text-danger",
};

const GARDES: Record<Rapide, (t: Tiers) => boolean> = {
  tous: () => true,
  psee: (t) => t.psee,
  echues: (t) => t.dueDiligenceEchue,
  horsUemoa: (t) => t.horsUemoa,
  reservesLcbFt: (t) => t.reserveLcbFt,
};

const PAR_PAGE = 8;
const CHAMP = "h-9 rounded-lg border border-outline-variant bg-surface-container-lowest text-body-sm text-on-surface focus:border-primary focus:outline-hidden";

/** Barre de filtres, tableau du registre et volet du tiers sélectionné. */
export function RegistreTiersInteractif({ registre, children }: { registre: RegistreTiers; children?: ReactNode }) {
  const trad = useT();
  const { confirmer, fenetre } = useConfirmation();
  const [recherche, setRecherche] = useState("");
  const [rapide, setRapide] = useState<Rapide>("tous");
  const [categorie, setCategorie] = useState<CategorieTiers | "tous">("tous");
  const [niveau, setNiveau] = useState<NiveauRisque | "tous">("tous");
  const [page, setPage] = useState(1);
  const [selection, setSelection] = useState<string | null>(registre.tiersSelectionne);

  const q = recherche.trim().toLowerCase();
  const lignes = registre.tiers.filter(
    (t) =>
      GARDES[rapide](t) &&
      (categorie === "tous" || t.categorie === categorie) &&
      (niveau === "tous" || t.niveau === niveau) &&
      (!q || [t.nom, t.service, t.type, t.numero, t.dossier.contrat.reference].some((v) => v.toLowerCase().includes(q))),
  );
  const pages = Math.max(1, Math.ceil(lignes.length / PAR_PAGE));
  const pageCourante = Math.min(page, pages);
  const tranche = lignes.slice((pageCourante - 1) * PAR_PAGE, pageCourante * PAR_PAGE);
  const selectionne = registre.tiers.find((t) => t.id === selection) ?? null;
  const changer =
    <T,>(f: (v: T) => void) =>
    (v: T) => {
      f(v);
      setPage(1);
    };
  const compte = (r: Rapide) => registre.tiers.filter(GARDES[r]).length;

  const agir = (t: Tiers) =>
    confirmer({
      titre: "Agir sur le tiers",
      description: "Choisissez l’opération ; elle est tracée dans le dossier du tiers.",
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
            { value: "revue", label: "Relancer la revue", icone: "autorenew" },
            { value: "export", label: "Exporter la fiche", icone: "download" },
            { value: "archiver", label: "Archiver", icone: "archive" },
          ],
        },
        { nom: "motif", label: "Motif", type: "zone" },
      ],
    });

  return (
    <div className={cn("grid grid-cols-1 items-start gap-space-md", selectionne && "xl:grid-cols-[minmax(0,1fr)_25rem]")}>
      <div className="flex min-w-0 flex-col gap-space-md">
        <section aria-label={trad("Registre des tiers")} className="overflow-hidden rounded-2xl border border-line bg-surface-container-lowest">
          <div className="flex flex-col gap-space-sm border-b border-outline-variant/40 p-space-md">
            <div className="flex flex-wrap items-center gap-space-sm">
              <div className="relative min-w-52 flex-1">
                <Icon name="search" size="sm" className="absolute top-2.5 left-3 text-outline" />
                <input
                  className={cn(CHAMP, "w-full pr-3 pl-9 placeholder:text-outline")}
                  placeholder={trad("Nom, service, numéro, contrat…")}
                  aria-label={trad("Rechercher un tiers")}
                  type="search"
                  value={recherche}
                  onChange={(e) => changer(setRecherche)(e.target.value)}
                />
              </div>
              <select
                className={cn(CHAMP, "cursor-pointer px-space-sm")}
                aria-label={trad("Catégorie de tiers")}
                value={categorie}
                onChange={(e) => changer(setCategorie)(e.target.value as CategorieTiers | "tous")}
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
                value={niveau}
                onChange={(e) => changer(setNiveau)(e.target.value as NiveauRisque | "tous")}
              >
                <option value="tous">{trad("Tous niveaux de risque")}</option>
                {NIVEAUX.map((n) => (
                  <option key={n.valeur} value={n.valeur}>
                    {trad(n.libelle)}
                  </option>
                ))}
              </select>
            </div>
            <PucesFiltre
              label={trad("Filtres rapides")}
              actif={rapide}
              choisir={changer(setRapide)}
              options={[
                { id: "tous", libelle: "Tous", n: compte("tous") },
                { id: "psee", libelle: "PSEE", n: compte("psee") },
                { id: "echues", libelle: "Due diligence échue", n: compte("echues") },
                { id: "horsUemoa", libelle: "Hors UEMOA", n: compte("horsUemoa") },
                { id: "reservesLcbFt", libelle: "Réserve LCB-FT", n: compte("reservesLcbFt") },
              ]}
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-body-sm">
              <thead>
                <tr className="border-b border-outline-variant/40 text-mini font-semibold tracking-wider text-outline uppercase">
                  <th className="px-space-md py-2.5">{trad("Tiers")}</th>
                  <th className="px-space-sm py-2.5">{trad("Juridiction")}</th>
                  <th className="px-space-sm py-2.5">{trad("Score de risque")}</th>
                  <th className="px-space-sm py-2.5">{trad("Statut")}</th>
                  <th className="px-space-sm py-2.5">{trad("Prochaine revue")}</th>
                  <th className="w-10 px-space-sm py-2.5">
                    <span className="sr-only">{trad("Actions")}</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/25">
                {tranche.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-space-md py-space-xl text-center text-on-surface-variant">
                      {trad("Aucun tiers ne correspond aux filtres sélectionnés.")}
                    </td>
                  </tr>
                )}
                {tranche.map((t) => {
                  const actif = t.id === selection;
                  const teinte = TEINTE_NIVEAU[t.niveau];
                  const statut = STATUTS_TIERS[t.statut];
                  return (
                    <tr
                      key={t.id}
                      onClick={() => setSelection(t.id)}
                      aria-selected={actif}
                      className={cn("cursor-pointer transition-colors", actif ? "bg-forest-tint" : "hover:bg-surface-container-low")}
                    >
                      <td className="max-w-52 px-space-md py-2.5">
                        <div className="flex min-w-0 items-center gap-space-sm">
                          <Initiales texte={t.initiales} teinte={teinte} inverse={actif} />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelection(t.id);
                                }}
                                className="truncate text-left font-semibold text-on-surface hover:text-primary"
                                aria-label={trad("Inspecter le dossier {nom}", { nom: t.nom })}
                              >
                                {t.nom}
                              </button>
                              {t.psee && <span className={cn("rounded px-1 text-nano font-bold text-primary", actif ? "bg-surface-container-lowest" : "bg-forest-tint")}>PSEE</span>}
                            </div>
                            <span className="block truncate text-caption text-on-surface-variant">{trad(t.service)}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-space-sm py-2.5 text-caption text-on-surface">
                        {trad(t.juridiction)}
                        {t.juridictionNote && (
                          <span className="ml-1 text-tiny text-outline" title={t.juridictionNote.info}>
                            {trad(t.juridictionNote.libelle)}
                          </span>
                        )}
                      </td>
                      <td className="px-space-sm py-2.5">
                        <span className="flex min-w-20 items-center gap-2" title={trad(NIVEAUX.find((n) => n.valeur === t.niveau)!.libelle)}>
                          <span className={cn("w-6 font-bold tabular", TEINTES[teinte].texte)}>{t.score}</span>
                          <span className="flex-1">
                            <Jauge pct={t.score} teinte={teinte} epaisse />
                          </span>
                        </span>
                      </td>
                      <td className="px-space-sm py-2.5">
                        <PastillePoint teinte={statut.teinte}>{trad(statut.libelle)}</PastillePoint>
                      </td>
                      <td className="px-space-sm py-2.5 tabular">
                        <span className="block text-caption text-on-surface">{t.prochaineRevue.date}</span>
                        <span className={cn("block text-mini", DELAI_REVUE[t.prochaineRevue.alerte])}>{trad(t.prochaineRevue.delai)}</span>
                      </td>
                      <td className="px-space-sm py-2.5 text-right">
                        <button
                          className="rounded-lg p-1 text-outline hover:bg-surface-container hover:text-on-surface"
                          title={trad("Agir sur le tiers")}
                          aria-label={trad("Actions sur {nom}", { nom: t.nom })}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            agir(t);
                          }}
                        >
                          <Icon name="more_horiz" size="md" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-space-sm border-t border-outline-variant/40 px-space-md py-space-sm text-caption text-on-surface-variant">
            <span className="tabular">
              {lignes.length
                ? trad("{debut} à {fin} sur {total} tiers", { debut: (pageCourante - 1) * PAR_PAGE + 1, fin: (pageCourante - 1) * PAR_PAGE + tranche.length, total: lignes.length })
                : trad("0 tiers")}
            </span>
            {pages > 1 && <Pagination key={`${rapide}|${categorie}|${niveau}|${q}`} total={pages} defaultPage={pageCourante} onChange={setPage} />}
          </div>
        </section>
        {children}
      </div>
      {selectionne && (
        <div className="xl:sticky xl:top-24">
          <DossierTiers key={selectionne.id} tiers={selectionne} onFermer={() => setSelection(null)} />
        </div>
      )}
      {fenetre}
    </div>
  );
}
