"use client";

import Link from "next/link";
import { Fragment, useMemo, useState } from "react";
import { Badge, Button, ProgressBar, RiskChip, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import { formatMillionsFcfa } from "@/lib/format";
import type { ProprietaireRisque } from "@/types/risques";
import type { PlanTraitement, StatutPlan, StrategieTraitement } from "@/types/risques-plans";
import { BoutonReinitialiser, ChampRecherche, ENTETE_TABLEAU, Initiales, ListeDeroulante } from "../filtres-vue";
import { PRIORITE_ACTION, STATUT_PLAN, STRATEGIE } from "./commun";

type Props = { plans: PlanTraitement[]; proprietaires: ProprietaireRisque[] };

const STATUTS = Object.keys(STATUT_PLAN) as StatutPlan[];
const STRATEGIES = Object.keys(STRATEGIE) as StrategieTraitement[];

/** Filtres et tableau dépliable des plans de traitement avec leurs actions. */
export function PortefeuillePlans({ plans, proprietaires }: Props) {
  const toast = useToast();
  const [recherche, setRecherche] = useState("");
  const [statut, setStatut] = useState("");
  const [strategie, setStrategie] = useState("");
  const [proprietaire, setProprietaire] = useState("");
  const [deplies, setDeplies] = useState<Set<string>>(() => new Set(plans.slice(0, 1).map((p) => p.id)));

  const filtres = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return plans.filter(
      (p) =>
        (!q || [p.id, p.risqueId, p.risqueLibelle, p.proprietaire.nom, ...p.actions.map((a) => a.titre)].some((t) => t.toLowerCase().includes(q))) &&
        (!statut || p.statut === statut) &&
        (!strategie || p.strategie === strategie) &&
        (!proprietaire || p.proprietaire.utilisateurId === proprietaire),
    );
  }, [plans, recherche, statut, strategie, proprietaire]);

  const basculer = (id: string) =>
    setDeplies((d) => {
      const n = new Set(d);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const toutDeplie = filtres.length > 0 && filtres.every((p) => deplies.has(p.id));
  const reinitialiser = () => {
    setRecherche("");
    setStatut("");
    setStrategie("");
    setProprietaire("");
  };

  return (
    <>
      <div className="space-y-space-md rounded-xl border border-outline-variant/40 bg-surface-container-lowest p-space-xl shadow-xs">
        <div className="grid grid-cols-1 items-center gap-space-sm md:grid-cols-12">
          <div className="md:col-span-6">
            <ChampRecherche label="Rechercher un plan" placeholder="Rechercher par plan, risque, propriétaire, action..." value={recherche} onChange={setRecherche} />
          </div>
          <div className="md:col-span-2">
            <ListeDeroulante label="Statut" value={statut} onChange={setStatut}>
              <option value="">Tous statuts</option>
              {STATUTS.map((s) => (
                <option key={s} value={s}>
                  {STATUT_PLAN[s].libelle}
                </option>
              ))}
            </ListeDeroulante>
          </div>
          <div className="md:col-span-2">
            <ListeDeroulante label="Stratégie" value={strategie} onChange={setStrategie}>
              <option value="">Toutes stratégies</option>
              {STRATEGIES.map((s) => (
                <option key={s} value={s}>
                  {STRATEGIE[s].libelle}
                </option>
              ))}
            </ListeDeroulante>
          </div>
          <div className="md:col-span-2">
            <ListeDeroulante label="Propriétaire" value={proprietaire} onChange={setProprietaire}>
              <option value="">Tous propriétaires</option>
              {proprietaires.map((p) => (
                <option key={p.utilisateurId} value={p.utilisateurId}>
                  {p.libelleFiltre}
                </option>
              ))}
            </ListeDeroulante>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-space-sm border-t border-outline-variant/20 pt-space-xs font-caption text-caption text-outline">
          <div className="flex flex-wrap items-center gap-space-md">
            <span className="font-semibold text-primary tabular">{filtres.length} plans de traitement</span>
            <span>•</span>
            <button type="button" className="flex items-center gap-1 text-secondary hover:underline" onClick={() => setDeplies(toutDeplie ? new Set() : new Set(filtres.map((p) => p.id)))}>
              <span className="material-symbols-outlined text-icon-xs">{toutDeplie ? "unfold_less" : "unfold_more"}</span>
              {toutDeplie ? "Replier toutes les actions" : "Déplier toutes les actions"}
            </button>
          </div>
          <BoutonReinitialiser onClick={reinitialiser} />
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-outline-variant/40 bg-surface-container-lowest shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className={ENTETE_TABLEAU}>
                <th className="w-10 px-3" scope="col">
                  <span className="sr-only">Déplier</span>
                </th>
                <th className="w-24 px-2" scope="col">
                  Plan
                </th>
                <th className="min-w-56 px-3" scope="col">
                  Risque traité
                </th>
                <th className="min-w-40 px-3" scope="col">
                  Propriétaire
                </th>
                <th className="min-w-36 px-3" scope="col">
                  Résiduel → cible
                </th>
                <th className="min-w-36 px-3" scope="col">
                  Avancement
                </th>
                <th className="min-w-32 px-3" scope="col">
                  Statut
                </th>
              </tr>
            </thead>
            <tbody className="font-body-sm text-body-sm text-on-surface">
              {filtres.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-space-xl text-center font-caption text-caption text-outline">
                    Aucun plan ne correspond aux filtres sélectionnés.
                  </td>
                </tr>
              )}
              {filtres.map((p) => {
                const ouvert = deplies.has(p.id);
                const st = STATUT_PLAN[p.statut];
                return (
                  <Fragment key={p.id}>
                    <tr
                      onClick={() => basculer(p.id)}
                      className={cn("group cursor-pointer border-t border-outline-variant/30 transition-colors hover:bg-surface-container-low/40", ouvert && "bg-surface-container-low/40")}
                    >
                      <td className="px-3 text-center">
                        <button
                          type="button"
                          aria-expanded={ouvert}
                          aria-label={`${ouvert ? "Replier" : "Déplier"} les actions de ${p.id}`}
                          className="rounded p-0.5 text-outline hover:bg-surface-container hover:text-on-surface"
                          onClick={(e) => {
                            e.stopPropagation();
                            basculer(p.id);
                          }}
                        >
                          <span className={cn("material-symbols-outlined block text-icon-md transition-transform", ouvert && "rotate-90")}>chevron_right</span>
                        </button>
                      </td>
                      <td className="px-2 font-mono font-semibold whitespace-nowrap text-primary">{p.id}</td>
                      <td className="px-3 py-3">
                        <Link
                          href={`/risques/${p.risqueId}`}
                          onClick={(e) => e.stopPropagation()}
                          className="font-label-md text-label-md font-semibold text-on-surface transition-colors hover:text-primary hover:underline"
                        >
                          {p.risqueLibelle}
                        </Link>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-space-xs font-caption text-caption text-outline">
                          <span className="font-semibold text-secondary">{p.risqueReference ?? p.risqueId}</span>
                          <span>•</span>
                          <span>{p.categorieLibelle}</span>
                          <span>•</span>
                          <span className="inline-flex items-center gap-0.5">
                            <span className="material-symbols-outlined text-icon-xs">{STRATEGIE[p.strategie].icone}</span>
                            {STRATEGIE[p.strategie].libelle}
                          </span>
                        </div>
                      </td>
                      <td className="px-3">
                        <div className="flex items-center gap-2">
                          <Initiales initiales={p.proprietaire.initiales} />
                          <div className="min-w-0">
                            <div className="truncate font-label-sm text-label-sm font-semibold">{p.proprietaire.nom}</div>
                            <div className="truncate font-caption text-caption text-outline">{p.proprietaire.role}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3">
                        <div className="flex items-center gap-1">
                          <RiskChip niveau={p.niveau} score={p.score} size="sm" />
                          <span className="material-symbols-outlined text-icon-sm text-outline">arrow_forward</span>
                          <span className="rounded border border-outline-variant/60 px-1.5 py-0.5 font-caption text-caption font-semibold whitespace-nowrap text-secondary tabular">
                            ≤ {p.scoreCible}/25
                          </span>
                        </div>
                      </td>
                      <td className="px-3">
                        <div className="flex items-center gap-space-sm">
                          <ProgressBar value={p.avancement} size="sm" barClassName={st.barre} className="w-16" label={`Avancement de ${p.id}`} />
                          <span className="font-label-sm text-label-sm font-semibold whitespace-nowrap tabular">{p.avancement} %</span>
                        </div>
                        <div className="mt-0.5 font-caption text-caption text-outline tabular">Échéance {p.echeance}</div>
                      </td>
                      <td className="px-3">
                        <Badge tone={st.ton} icon={st.icone} size="sm" className="whitespace-nowrap">
                          {st.libelle}
                        </Badge>
                        {p.retardJours !== undefined && <div className="mt-1 font-caption text-caption font-semibold text-warning tabular">J+{p.retardJours}</div>}
                      </td>
                    </tr>
                    {ouvert && (
                      <tr className="bg-surface-container-low/40">
                        <td />
                        <td colSpan={6} className="px-2 pt-0 pb-space-md">
                          <div className="rounded-lg border border-outline-variant/40 bg-surface-container-lowest">
                            {p.actions.length === 0 ? (
                              <div className="flex flex-wrap items-center justify-between gap-space-sm p-space-md">
                                <span className="flex items-center gap-space-xs font-body-sm text-body-sm text-error">
                                  <span className="material-symbols-outlined text-icon-md">report</span>
                                  Aucun plan validé : risque orphelin à traiter en priorité.
                                </span>
                                <Button
                                  size="sm"
                                  icon="add"
                                  onClick={() => toast({ title: `Plan initialisé pour ${p.risqueId}`, description: `${p.proprietaire.nom} est invité à proposer les actions avant le ${p.echeance}.` })}
                                >
                                  Initialiser le plan
                                </Button>
                              </div>
                            ) : (
                              <ul className="divide-y divide-outline-variant/30">
                                {p.actions.map((a) => (
                                  <li key={a.id} className="grid grid-cols-1 items-center gap-space-sm px-space-md py-space-sm md:grid-cols-12">
                                    <div className="flex min-w-0 items-center gap-space-sm md:col-span-6">
                                      <Badge tone={PRIORITE_ACTION[a.priorite]} size="xs">
                                        {a.priorite}
                                      </Badge>
                                      <div className="min-w-0">
                                        <div className="truncate font-label-sm text-label-sm font-semibold" title={a.titre}>
                                          {a.titre}
                                        </div>
                                        <div className="font-caption text-caption text-outline">
                                          <span className="font-mono">{a.id}</span> • {a.responsable}
                                        </div>
                                      </div>
                                    </div>
                                    <div className="font-caption text-caption text-on-surface-variant tabular md:col-span-2">Éch. {a.echeance}</div>
                                    <div className="flex items-center gap-space-sm md:col-span-3">
                                      <ProgressBar value={a.avancement} size="xs" barClassName={a.statut === "En retard" ? "bg-warning" : "bg-secondary"} label={`Avancement de ${a.id}`} />
                                      <span className="w-9 shrink-0 text-right font-caption text-caption tabular">{a.avancement} %</span>
                                    </div>
                                    <div
                                      className={cn(
                                        "font-caption text-caption font-semibold md:col-span-1 md:text-right",
                                        a.statut === "En retard" ? "text-warning" : a.statut === "Terminée" ? "text-secondary" : "text-outline",
                                      )}
                                    >
                                      {a.statut}
                                    </div>
                                  </li>
                                ))}
                              </ul>
                            )}
                            <div className="flex flex-wrap items-center justify-between gap-space-sm border-t border-outline-variant/30 px-space-md py-space-sm font-caption text-caption text-outline">
                              <span className="tabular">
                                {p.risqueReference ? `${p.actions.length} action${p.actions.length > 1 ? "s" : ""} (module Actions)` : `Budget alloué : ${formatMillionsFcfa(p.budget)}`}
                              </span>
                              <div className="flex items-center gap-space-md">
                                <button
                                  type="button"
                                  className="flex items-center gap-1 font-semibold text-secondary hover:underline"
                                  onClick={() => toast({ title: `Relance envoyée pour ${p.id}`, description: `Les responsables des ${p.actions.length} actions ont été notifiés.`, tone: "info" })}
                                >
                                  <span className="material-symbols-outlined text-icon-xs">notifications_active</span>
                                  Relancer
                                </button>
                                <Link href="/actions" className="flex items-center gap-1 font-semibold text-secondary hover:underline">
                                  <span className="material-symbols-outlined text-icon-xs">task_alt</span>
                                  Suivre dans Mes actions
                                </Link>
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
