"use client";

import { useRef, useState, type ReactNode } from "react";
import { BarreOnglets, classeOnglet, PastilleOnglet } from "@/components/layout/barre-onglets";
import { Icon, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { CategorieBaseLegale, CategorieFinalite, DemandeDroits, ElementOnglet, OngletViePrivee, StatutAipd, Traitement, ViePrivee } from "@/types/vie-privee";
import { useT } from "@/i18n/client";

const CHAMP = "px-space-sm py-1.5 bg-surface-container-low text-on-surface-variant text-body-sm rounded focus:outline-hidden";
const TH = "py-2.5 px-space-md font-semibold";

const AIPD: Record<StatutAipd, { classes: string; icone: string }> = {
  validee: { classes: "bg-secondary-container text-on-secondary-container", icone: "check_circle" },
  "en-revue": { classes: "bg-tertiary-fixed text-on-tertiary-fixed", icone: "pending" },
  dispense: { classes: "bg-surface-container text-on-surface-variant", icone: "remove" },
};

const TON_ELEMENT: Record<ElementOnglet["ton"], string> = {
  succes: "bg-secondary-container text-on-secondary-container",
  attente: "bg-tertiary-fixed text-on-tertiary-fixed",
  alerte: "bg-error-container text-on-error-container",
  neutre: "bg-surface-container text-on-surface-variant",
};

const DEMANDE: Record<DemandeDroits["ton"], { barre: string; pastille: string; bouton: string }> = {
  urgent: { barre: "bg-tertiary", pastille: "bg-tertiary-fixed text-on-tertiary-fixed font-bold", bouton: "text-primary" },
  normal: { barre: "bg-secondary", pastille: "bg-secondary-container text-on-secondary-container font-semibold", bouton: "text-on-surface" },
  instruction: { barre: "bg-outline", pastille: "bg-surface-container text-on-surface-variant font-semibold", bouton: "text-on-surface" },
};
const PROGRESSION: Record<DemandeDroits["ton"], string> = { urgent: "bg-tertiary", normal: "bg-secondary", instruction: "bg-primary" };

type Filtres = { recherche: string; finalite: CategorieFinalite | "toutes"; base: CategorieBaseLegale | "toutes"; aipd: StatutAipd | "tous" };

function filtrer(liste: Traitement[], f: Filtres) {
  const q = f.recherche.trim().toLowerCase();
  return liste.filter(
    (t) =>
      (!q || [t.id, t.nom, t.responsable, t.finalite, t.securite].some((v) => v.toLowerCase().includes(q))) &&
      (f.finalite === "toutes" || t.finaliteCategorie === f.finalite) &&
      (f.base === "toutes" || t.basesLegales.includes(f.base)) &&
      (f.aipd === "tous" || t.aipd.statut === f.aipd),
  );
}

/** Onglets du registre DPO, tableau des traitements filtrable et suivi de l'exercice des droits. */
export function EspaceViePrivee({ donnees, incident }: { donnees: ViePrivee; incident: ReactNode }) {
  const trad = useT();
  const toast = useToast();
  const ancre = useRef<HTMLDivElement>(null);
  const [onglet, setOnglet] = useState<OngletViePrivee>("registre");
  const [filtres, setFiltres] = useState<Filtres>({ recherche: "", finalite: "toutes", base: "toutes", aipd: "tous" });
  const modifier = (patch: Partial<Filtres>) => setFiltres((f) => ({ ...f, ...patch }));

  const ongletActif = donnees.onglets.find((o) => o.id === onglet)!;
  const traitements = filtrer(donnees.traitements, filtres);
  const total = donnees.kpis.traitements;
  const demandesTotal = donnees.kpis.demandesActives;

  const ouvrirDroits = () => {
    setOnglet("droits");
    ancre.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <div ref={ancre} className="scroll-mt-20">
        <BarreOnglets label={trad("Vues du registre DPO")} role="tablist">
          {donnees.onglets.map((o) => {
            const actif = o.id === onglet;
            return (
              <button key={o.id} type="button" role="tab" aria-selected={actif} onClick={() => setOnglet(o.id)} className={cn(classeOnglet(actif), o.critique && !actif && "text-error")}>
                <span className={cn("material-symbols-outlined text-icon-md", actif ? "text-primary-container" : o.critique ? "text-error" : undefined)}>{o.icone}</span>
                <span className={cn(o.critique && !actif && "font-semibold")}>{trad(o.libelle)}</span>
                <PastilleOnglet actif={actif}>{o.total}</PastilleOnglet>
                {o.pastille && (
                  <span className={cn("rounded px-1.5 py-0.5 text-tiny leading-none font-bold", o.pastille.ton === "critique" ? "bg-error text-on-error" : "bg-tertiary-fixed text-on-tertiary-fixed")}>
                    {trad(o.pastille.libelle)}
                  </span>
                )}
              </button>
            );
          })}
        </BarreOnglets>
      </div>

      <div className="overflow-hidden rounded-xl bg-surface-container-lowest shadow-xs" role="tabpanel">
        {onglet === "registre" ? (
          <>
            <div className="flex flex-col justify-between gap-space-md bg-surface-container-lowest p-space-xl md:flex-row md:items-center">
              <div className="flex flex-1 items-center gap-space-sm">
                <div className="relative w-72">
                  <Icon name="search" size="md" className="absolute top-2.5 left-2.5 text-outline" />
                  <input
                    className="w-full rounded bg-surface-container-low py-1.5 pr-3 pl-9 text-body-sm text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-hidden"
                    placeholder={trad("Rechercher un traitement, un sous-traitant...")}
                    aria-label={trad("Rechercher un traitement")}
                    type="text"
                    value={filtres.recherche}
                    onChange={(e) => modifier({ recherche: e.target.value })}
                  />
                </div>
                <select className={CHAMP} aria-label={trad("Finalité")} value={filtres.finalite} onChange={(e) => modifier({ finalite: e.target.value as Filtres["finalite"] })}>
                  <option value="toutes">{trad("Finalité : Toutes (RH, Banques, Scoring...)")}</option>
                  {donnees.finalites.map((o) => (
                    <option key={o.valeur} value={o.valeur}>
                      {trad(o.libelle)}
                    </option>
                  ))}
                </select>
                <select className={CHAMP} aria-label={trad("Base légale")} value={filtres.base} onChange={(e) => modifier({ base: e.target.value as Filtres["base"] })}>
                  <option value="toutes">{trad("Base légale : Toutes")}</option>
                  {donnees.basesLegales.map((o) => (
                    <option key={o.valeur} value={o.valeur}>
                      {trad(o.libelle)}
                    </option>
                  ))}
                </select>
                <select className={CHAMP} aria-label={trad("Statut AIPD")} value={filtres.aipd} onChange={(e) => modifier({ aipd: e.target.value as Filtres["aipd"] })}>
                  <option value="tous">{trad("Statut AIPD : Tous")}</option>
                  {donnees.statutsAipd.map((o) => (
                    <option key={o.valeur} value={o.valeur}>
                      {trad(o.libelle)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-space-xs font-caption text-caption text-outline">
                <span>{trad("{total} traitements répertoriés", { total })}</span>
                <span>•</span>
                <span className="font-medium text-secondary">{trad("Dernier scellement horodaté : {dernierScellement}", { dernierScellement: donnees.dernierScellement })}</span>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-surface-container-low font-caption text-caption tracking-wider text-on-surface-variant uppercase">
                    <th className={TH}>{trad("Réf & Nom du Traitement")}</th>
                    <th className={TH}>{trad("Finalité Principale")}</th>
                    <th className={TH}>{trad("Base Légale")}</th>
                    <th className={TH}>{trad("Catégories de Données")}</th>
                    <th className={cn(TH, "text-center")}>{trad("Statut AIPD")}</th>
                    <th className={TH}>{trad("Durée de Conservation")}</th>
                    <th className={TH}>{trad("Mesures de Sécurité")}</th>
                    <th className={cn(TH, "text-right")}>{trad("Prochaine Revue")}</th>
                    <th className={cn(TH, "text-right")}>{trad("Action")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container font-body-sm text-body-sm text-on-surface">
                  {traitements.length === 0 && (
                    <tr>
                      <td colSpan={9} className="px-space-md py-space-xl text-center text-on-surface-variant">
                        {trad("Aucun traitement ne correspond aux filtres sélectionnés.")}
                      </td>
                    </tr>
                  )}
                  {traitements.map((t) => (
                    <tr key={t.id} className="transition-colors hover:bg-surface-container-low/50">
                      <td className="px-space-md py-3">
                        <div className="flex flex-col">
                          <span className="font-label-sm text-label-sm font-semibold text-primary">
                            {t.id}&nbsp;: {t.nom}
                          </span>
                          <span className="font-caption text-caption text-outline">{trad("Responsable : {responsable}", { responsable: t.responsable })}</span>
                        </div>
                      </td>
                      <td className="px-space-md py-3">
                        <span className="rounded bg-surface-container px-2 py-0.5 font-caption text-caption text-on-surface-variant">{t.finalite}</span>
                      </td>
                      <td className="px-space-md py-3 font-body-sm">
                        <span className="text-on-surface">{t.baseLegale}</span>
                      </td>
                      <td className="px-space-md py-3 font-body-sm">
                        <div className="flex flex-wrap items-center gap-1">
                          {t.donnees.map((d) => (
                            <span
                              key={d.libelle}
                              className={cn(
                                "rounded px-1.5 py-0.5 font-caption text-tiny",
                                d.sensible ? "bg-error-container font-bold text-on-error-container" : "bg-surface-container text-on-surface-variant",
                              )}
                            >
                              {trad(d.libelle)}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-space-md py-3 text-center">
                        <span className={cn("inline-flex items-center gap-1 rounded px-2 py-0.5 font-caption text-caption font-semibold", AIPD[t.aipd.statut].classes)}>
                          <Icon name={AIPD[t.aipd.statut].icone} size="xs" />
                          {trad(t.aipd.libelle)}
                        </span>
                      </td>
                      <td className="px-space-md py-3 font-body-sm">
                        <span className="text-on-surface">{t.conservation}</span>
                      </td>
                      <td className="px-space-md py-3 font-body-sm">
                        <span className="font-caption text-caption text-outline">{t.securite}</span>
                      </td>
                      <td className={cn("px-space-md py-3 text-right font-caption text-caption font-semibold tabular", t.revueProche ? "text-tertiary" : "text-on-surface")}>{t.prochaineRevue}</td>
                      <td className="px-space-md py-3 text-right">
                        <button
                          type="button"
                          aria-label={trad("Actions sur {id}", { id: t.id })}
                          className="rounded p-1 text-outline transition-colors hover:bg-surface-container hover:text-primary"
                          onClick={() => toast({ title: `${t.id} · ${t.nom}`, description: "Actions : modifier la fiche, lancer une AIPD, exporter.", tone: "info" })}
                        >
                          <Icon name="more_vert" size="md" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between bg-surface-container-low p-space-md font-caption text-caption text-on-surface-variant">
              <div>
                {trad("Affichage")} {traitements.length ? 1 : 0} {trad("à {length} sur {total} traitements actifs", { length: traitements.length, total })}
              </div>
              <div className="flex items-center gap-space-xs">
                <button type="button" className="rounded bg-surface-container px-2 py-1 text-on-surface disabled:opacity-50" disabled>
                  {trad("Précédent")}
                </button>
                <span className="rounded bg-primary-container px-2 py-1 font-semibold text-on-primary">1</span>
                {Array.from({ length: donnees.pagesRegistre - 1 }, (_, i) => i + 2).map((p) => (
                  <button
                    key={p}
                    type="button"
                    className="rounded px-2 py-1 text-on-surface hover:bg-surface-container"
                    onClick={() => toast({ title: `Page ${p} de ${donnees.pagesRegistre}`, description: "Chargement des traitements suivants.", tone: "info" })}
                  >
                    {p}
                  </button>
                ))}
                <button
                  type="button"
                  className="rounded bg-surface-container px-2 py-1 text-on-surface"
                  onClick={() => toast({ title: `Page 2 de ${donnees.pagesRegistre}`, description: "Chargement des traitements suivants.", tone: "info" })}
                >
                  {trad("Suivant")}
                </button>
              </div>
            </div>
          </>
        ) : (
          <ListeOnglet onglet={ongletActif.libelle} elements={ongletActif.elements ?? []} total={ongletActif.total} />
        )}
      </div>

      <div className="grid grid-cols-1 gap-space-xl lg:grid-cols-12">
        <div className="flex flex-col gap-space-xl lg:col-span-5">
          <div className="flex h-full flex-col justify-between rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
            <div>
              <div className="flex items-center justify-between pb-space-sm">
                <div className="flex items-center gap-2">
                  <Icon name="manage_accounts" size="xl" className="text-secondary" />
                  <h2 className="font-headline-sm text-headline-sm text-primary">{trad("Exercice des Droits & Forclusion (30j)")}</h2>
                </div>
                <span className="rounded bg-surface-container px-2 py-0.5 font-caption text-caption font-bold text-on-surface">{trad("{demandesTotal} en cours", { demandesTotal })}</span>
              </div>
              <p className="mt-1 mb-space-md font-body-sm text-body-sm text-on-surface-variant">
                {trad("Suivi des requêtes clients & tiers avec calendrier légal strict de 30 jours (Art. 12 RGPD & Loi CDP).")}
              </p>
              <div className="space-y-space-sm">
                {donnees.demandes.map((d) => {
                  const t = DEMANDE[d.ton];
                  return (
                    <div key={d.id} className="relative flex flex-col gap-space-xs overflow-hidden rounded-lg bg-surface-container-low p-space-md">
                      <div className={cn("absolute top-0 bottom-0 left-0 w-1.5", t.barre)} />
                      <div className="flex items-center justify-between">
                        <span className="font-label-sm text-label-sm font-semibold text-primary">
                          {d.id} · {d.objet}
                        </span>
                        <span className={cn("rounded px-2 py-0.5 font-caption text-caption", t.pastille)}>{d.echeance}</span>
                      </div>
                      <div className="flex items-center justify-between font-caption text-caption text-on-surface-variant">
                        <span>{trad("Demandeur : {demandeur}", { demandeur: d.demandeur })}</span>
                        <span className="tabular">{trad("{joursEcoules}j écoulés / {joursMax}j max", { joursEcoules: d.joursEcoules, joursMax: d.joursMax })}</span>
                      </div>
                      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-surface-container">
                        <div className={cn("h-full rounded-full", PROGRESSION[d.ton])} style={{ width: `${Math.round((d.joursEcoules / d.joursMax) * 100)}%` }} />
                      </div>
                      <div className="flex items-center justify-between pt-1">
                        <span className="font-caption text-mini text-outline">{trad("Statut : {statut}", { statut: d.statut })}</span>
                        <button
                          type="button"
                          className={cn("rounded bg-surface-container-lowest px-2 py-1 font-label-sm text-caption shadow-xs hover:bg-surface-container", t.bouton)}
                          onClick={() => toast({ title: `${d.action} · ${d.id}`, description: `${d.objet} : ${d.statut}.`, tone: d.ton === "urgent" ? "success" : "info" })}
                        >
                          {d.action}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="mt-space-md flex items-center justify-between pt-space-md font-caption text-caption text-outline">
              <span>
                {trad("Taux de respect du délai légal de 30 jours :")} <strong className="tabular">{donnees.tauxRespectDelai}</strong>
              </span>
              <button type="button" className="font-semibold text-primary hover:underline" onClick={ouvrirDroits}>
                {trad("Voir l'ensemble des {demandesTotal} requêtes →", { demandesTotal })}
              </button>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-space-xl lg:col-span-7">{incident}</div>
      </div>
    </>
  );
}

/** Liste des onglets secondaires (AIPD, droits, violations, sous-traitants). */
function ListeOnglet({ onglet, elements, total }: { onglet: string; elements: ElementOnglet[]; total: number }) {
  const trad = useT();
  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-surface-container-low font-caption text-caption tracking-wider text-on-surface-variant uppercase">
              <th className={TH}>{trad("Référence")}</th>
              <th className={TH}>{onglet}</th>
              <th className={cn(TH, "text-center")}>{trad("Statut")}</th>
              <th className={cn(TH, "text-right")}>{trad("Échéance")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-container font-body-sm text-body-sm text-on-surface">
            {elements.map((e) => (
              <tr key={e.reference} className="transition-colors hover:bg-surface-container-low/50">
                <td className="px-space-md py-3 font-label-sm text-label-sm font-semibold text-primary tabular">{e.reference}</td>
                <td className="px-space-md py-3">
                  <div className="flex flex-col">
                    <span className="font-semibold text-on-surface">{trad(e.titre)}</span>
                    <span className="font-caption text-caption text-outline">{e.detail}</span>
                  </div>
                </td>
                <td className="px-space-md py-3 text-center">
                  <span className={cn("inline-flex rounded px-2 py-0.5 font-caption text-caption font-semibold", TON_ELEMENT[e.ton])}>{e.statut}</span>
                </td>
                <td className="px-space-md py-3 text-right font-caption text-caption font-semibold tabular">{e.echeance}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="bg-surface-container-low p-space-md font-caption text-caption text-on-surface-variant">{trad("Affichage 1 à {length} sur {total}", { length: elements.length, total })}</div>
    </>
  );
}
