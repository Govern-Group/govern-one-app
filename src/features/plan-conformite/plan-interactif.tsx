"use client";

import Link from "next/link";
import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { Icon, ToastButton, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { Obligation, PlanConformite, StatutObligation } from "@/types/plan-conformite";
import { FicheObligation } from "./fiche-obligation";
import { ORDRE_STATUTS, STATUTS } from "./statuts";
import { useT } from "@/i18n/client";

/* L'obligation ouverte est portée par l'ancre de l'URL (#OBL-BCEAO-GCI-14-1) : lien partageable. */
const abonner = (rappel: () => void) => {
  window.addEventListener("hashchange", rappel);
  return () => window.removeEventListener("hashchange", rappel);
};
const lireAncre = () => decodeURIComponent(window.location.hash.slice(1));

const normaliser = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

const CHAMP = "w-full h-input pl-9 bg-surface-container-low border border-outline-variant/70 rounded-lg text-body-sm text-on-surface font-medium";
const LIBELLE = "text-mini font-semibold tracking-wider text-on-surface-variant uppercase";

/** En-tête, arborescence réglementaire et fiche de l'obligation sélectionnée. */
export function PlanInteractif({ plan }: { plan: PlanConformite }) {
  const tr = useT();
  const toast = useToast();
  const obligations = useMemo(() => plan.titres.flatMap((t) => t.chapitres.flatMap((c) => c.obligations)), [plan]);
  const [statuts, setStatuts] = useState<Record<string, StatutObligation>>(() => Object.fromEntries(obligations.map((o) => [o.id, o.statut])));
  const [ouverts, setOuverts] = useState<Set<string>>(() => new Set(["titre-1", "titre-1-chap-1", "titre-1-chap-2"]));
  const [filtreTexte, setFiltreTexte] = useState("");
  const [filtreStatut, setFiltreStatut] = useState<StatutObligation | "tous">("tous");
  const ancre = useSyncExternalStore(abonner, lireAncre, () => "");
  const selection = obligations.find((o) => o.id === ancre) ?? obligations.find((o) => o.id === plan.obligationParDefaut)!;

  const selectionner = useCallback((id: string) => {
    window.location.hash = id;
  }, []);

  // Répartition sur les 165 obligations, ajustée des réévaluations faites dans la session.
  const repartition = useMemo(() => {
    const r = { ...plan.repartition };
    for (const o of obligations) {
      r[o.statut] -= 1;
      r[statuts[o.id]] += 1;
    }
    return r;
  }, [plan.repartition, obligations, statuts]);
  const couverture = Math.round((repartition.conforme / plan.totalObligations) * 100);

  const filtrage = filtreTexte.trim() !== "" || filtreStatut !== "tous";
  const visible = (o: Obligation) => (filtreStatut === "tous" || statuts[o.id] === filtreStatut) && normaliser(`${o.article} ${o.intitule} ${o.domaine}`).includes(normaliser(filtreTexte.trim()));

  const basculer = (id: string) =>
    setOuverts((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const changerStatut = (s: StatutObligation) => {
    if (statuts[selection.id] === s) return;
    setStatuts((prev) => ({ ...prev, [selection.id]: s }));
    toast({
      title: tr("Statut mis à jour : {libelle}", { libelle: STATUTS[s].libelle }),
      description: tr("{article} · l'évaluation est consignée dans la piste d'audit WORM.", { article: selection.article }),
    });
  };

  const titresVisibles = plan.titres
    .map((t) => ({ ...t, chapitres: t.chapitres.map((c) => ({ ...c, obligations: c.obligations.filter(visible) })).filter((c) => !filtrage || c.obligations.length > 0) }))
    .filter((t) => !filtrage || t.chapitres.length > 0);

  return (
    <>
      <header className="flex flex-col space-y-space-md rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-space-xl shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-space-sm">
          <nav aria-label={tr("Fil d'ariane")} className="flex items-center gap-1.5 text-caption text-on-surface-variant">
            <Link href="/packs" className="hover:text-on-surface">
              {tr("Réglementation")}
            </Link>
            <Icon name="chevron_right" size="xs" />
            <Link href="/plan-conformite" className="hover:text-on-surface">
              {tr("Plan de conformité")}
            </Link>
            <Icon name="chevron_right" size="xs" />
            <span className="max-w-70 truncate font-semibold text-primary">{plan.packLibelle}</span>
          </nav>
          <div className="flex items-center gap-space-sm text-caption text-on-surface-variant">
            <span className="inline-flex items-center gap-1 rounded border border-outline-variant/50 bg-surface-container-low px-2 py-0.5">
              <span className="h-2 w-2 rounded-full bg-secondary" />
              <span>{tr("Pack actif")}</span>
            </span>
            <span className="font-mono text-mini text-outline">{tr("ID: {identifiant}", { identifiant: plan.identifiant })}</span>
          </div>
        </div>
        <div className="flex flex-col justify-between gap-space-lg lg:flex-row lg:items-end">
          <div className="space-y-1">
            <h1 className="text-headline-md font-semibold tracking-tight text-primary">{tr("Plan de Conformité Réglementaire")}</h1>
            <p className="text-body-sm text-on-surface-variant">{tr("Matrice d'alignement opérationnel, rattachement des risques, contrôles et preuves auditables.")}</p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-space-sm">
            <ToastButton
              toast={tr("Export du rapport d'adéquation lancé")}
              toastDescription={tr("Rapport PDF/XBRL du plan PC-BCEAO-2021-04 disponible dans Rapports d'ici quelques minutes.")}
              className="flex h-9 items-center gap-1.5 rounded-lg border border-outline-variant/70 bg-surface-container-lowest px-space-md text-label-sm font-medium text-on-surface transition-colors hover:bg-surface-container-low"
            >
              <Icon name="file_download" className="text-on-surface-variant" />
              <span>{tr("Exporter le rapport d'adéquation (PDF/XBRL)")}</span>
            </ToastButton>
            <ToastButton
              toast={tr("Version 2.1 du pack disponible")}
              toastDescription={tr("La migration sera proposée après l'analyse d'impact des 12 obligations modifiées.")}
              toastTone="info"
              className="flex h-9 items-center gap-1.5 rounded-lg border border-secondary/30 bg-secondary-fixed/50 px-space-md text-label-sm font-semibold text-on-secondary-fixed-variant transition-colors hover:bg-secondary-fixed"
            >
              <span className="h-2 w-2 animate-pulse rounded-full bg-secondary" />
              <span>{tr("Nouvelle version disponible (v2.1)")}</span>
            </ToastButton>
          </div>
        </div>
        <div className="grid grid-cols-1 items-center gap-space-md border-t border-outline-variant/50 pt-space-md md:grid-cols-2 xl:grid-cols-12">
          {(
            [
              ["referentiel", tr("Référentiel prudentiel"), "menu_book", plan.referentiels, "xl:col-span-4"],
              ["entite", tr("Entité couverte"), "account_balance", plan.entites, "xl:col-span-3"],
            ] as const
          ).map(([id, libelle, icone, options, span]) => (
            <div key={id} className={cn("flex flex-col space-y-1", span)}>
              <label htmlFor={`plan-${id}`} className={LIBELLE}>
                {libelle}
              </label>
              <div className="relative flex items-center">
                <Icon name={icone} className="pointer-events-none absolute left-2.5 text-primary-container" />
                <select
                  id={`plan-${id}`}
                  defaultValue={options[0]}
                  onChange={(e) => toast({ title: `${libelle} : ${e.target.value}`, description: "Données de démonstration : le plan affiché reste celui du pack BCEAO Gouvernance.", tone: "info" })}
                  className={cn(CHAMP, "appearance-none pr-8 transition-colors focus:border-primary-container focus:ring-1 focus:ring-primary-container focus:outline-hidden")}
                >
                  {options.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
                <Icon name="unfold_more" className="pointer-events-none absolute right-2.5 text-on-surface-variant" />
              </div>
            </div>
          ))}
          <div className="flex flex-col space-y-1 xl:col-span-2">
            <label htmlFor="plan-date" className={LIBELLE}>
              {tr("Applicable au")}
            </label>
            <div className="relative flex items-center">
              <Icon name="calendar_today" className="pointer-events-none absolute left-2.5 text-on-surface-variant" />
              <input id="plan-date" readOnly type="text" value={plan.applicableAu} className={cn(CHAMP, "cursor-pointer pr-2.5 font-mono focus:outline-hidden")} />
            </div>
          </div>
          <div className="flex items-center gap-space-md rounded-lg border border-outline-variant/60 bg-surface-container-low/70 p-2 xl:col-span-3">
            <div className="relative flex h-12 w-12 shrink-0 items-center justify-center">
              <svg className="h-12 w-12 -rotate-90" viewBox="0 0 36 36" aria-hidden>
                <path className="stroke-current text-secondary-fixed" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" strokeWidth="3.5" />
                <path
                  className="stroke-current text-primary-container"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  strokeDasharray={`${couverture}, 100`}
                  strokeLinecap="round"
                  strokeWidth="3.5"
                />
              </svg>
              <span className="absolute text-small font-bold text-primary tabular">{couverture}%</span>
            </div>
            <div className="flex min-w-0 flex-col">
              <span className="text-small leading-tight font-semibold text-on-surface">{tr("Couverture prudentielle")}</span>
              <span className="truncate text-mini text-on-surface-variant tabular">
                <strong>{repartition.conforme}</strong> / {plan.totalObligations} obligations conformes
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 items-start gap-space-xl lg:grid-cols-12">
        <aside className="flex flex-col overflow-hidden rounded-xl border border-outline-variant/60 bg-surface-container-lowest shadow-xs lg:col-span-4">
          <div className="space-y-space-sm border-b border-outline-variant/50 bg-surface-container-lowest p-space-md">
            <div className="flex items-center justify-between">
              <span className="text-label-sm font-semibold text-on-surface">{tr("Arborescence réglementaire")}</span>
              <span className="rounded bg-surface-container px-2 py-0.5 font-mono text-mini font-medium text-on-surface-variant">
                {tr("{totalObligations} obligations • {nombreChapitres} chapitres", { totalObligations: plan.totalObligations, nombreChapitres: plan.nombreChapitres })}
              </span>
            </div>
            <div className="relative flex items-center">
              <Icon name="filter_list" size="sm" className="absolute left-2.5 text-on-surface-variant" />
              <input
                type="text"
                value={filtreTexte}
                onChange={(e) => setFiltreTexte(e.target.value)}
                aria-label={tr("Filtrer les obligations")}
                placeholder={tr("Filtrer (ex: art. 14, comité, audit)...")}
                className="h-8 w-full rounded-md border border-outline-variant/60 bg-surface-container-low pr-3 pl-8 text-small text-on-surface placeholder:text-on-surface-variant focus:border-primary-container focus:outline-hidden"
              />
            </div>
            <div className="flex items-center gap-1 overflow-x-auto pt-1 pb-0.5 text-mini select-none">
              {(["tous", ...ORDRE_STATUTS] as const).map((id) => {
                const actif = filtreStatut === id;
                const libelle = id === "tous" ? `Tous (${plan.totalObligations})` : `${STATUTS[id].filtre} (${repartition[id]})`;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={actif}
                    onClick={() => setFiltreStatut(id)}
                    className={cn(
                      "rounded px-2 py-0.5 whitespace-nowrap",
                      actif
                        ? "bg-primary-container font-semibold text-on-primary"
                        : cn("bg-surface-container font-medium hover:bg-surface-container-high", id === "tous" ? "text-on-surface" : STATUTS[id].texte),
                    )}
                  >
                    {libelle}
                  </button>
                );
              })}
            </div>
          </div>
          <nav className="max-h-230 space-y-1 overflow-y-auto p-space-xs text-body-sm">
            {titresVisibles.length === 0 && <p className="px-space-sm py-space-lg text-center text-small text-on-surface-variant">{tr("Aucune obligation ne correspond au filtre.")}</p>}
            {titresVisibles.map((t) => {
              const ouvert = filtrage || ouverts.has(t.id);
              return (
                <div key={t.id} className="rounded-lg">
                  <button
                    type="button"
                    aria-expanded={ouvert}
                    onClick={() => basculer(t.id)}
                    className={cn(
                      "flex w-full items-center justify-between rounded px-space-sm py-2 text-left text-label-sm transition-colors hover:bg-surface-container-low",
                      ouvert ? "font-semibold text-primary" : "font-medium text-on-surface",
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-1.5">
                      <Icon name={ouvert ? "expand_more" : "chevron_right"} size="sm" className="text-on-surface-variant" />
                      <Icon name={ouvert ? "folder_open" : "folder"} size="sm" className={ouvert ? "text-secondary" : "text-on-surface-variant"} />
                      <span className="truncate">{tr(t.titre)}</span>
                    </div>
                    <span className="shrink-0 font-mono text-mini text-outline">{t.total} obl.</span>
                  </button>
                  {ouvert && (
                    <div className="mt-0.5 ml-3 space-y-1 border-l border-outline-variant/50 pr-1 pl-4">
                      {t.chapitres.map((c) => {
                        const chapOuvert = filtrage || ouverts.has(c.id);
                        const courant = chapOuvert && c.obligations.some((o) => o.id === selection.id);
                        return (
                          <div key={c.id}>
                            <button
                              type="button"
                              aria-expanded={chapOuvert}
                              onClick={() => basculer(c.id)}
                              className={cn(
                                "flex w-full items-center justify-between rounded px-2 py-1.5 text-left text-small transition-colors hover:bg-surface-container-low",
                                courant ? "font-semibold text-primary" : "font-medium text-on-surface-variant",
                              )}
                            >
                              <div className="flex min-w-0 items-center gap-1.5">
                                <Icon name={chapOuvert ? "expand_more" : "chevron_right"} size="xs" />
                                <Icon name={courant ? "folder_open" : "folder"} size="xs" className={courant ? "text-primary" : undefined} />
                                <span className="truncate">{tr(c.titre)}</span>
                              </div>
                              <span className="font-mono text-tiny text-outline">{c.total}</span>
                            </button>
                            {chapOuvert && (
                              <div className={cn("mt-0.5 ml-2 border-l border-outline-variant/40", c.compact ? "space-y-0.5 pl-4" : "space-y-1 pl-3")}>
                                {c.obligations.map((o) => {
                                  const st = STATUTS[statuts[o.id]];
                                  if (o.id === selection.id)
                                    return (
                                      <div
                                        key={o.id}
                                        aria-current="true"
                                        className="flex items-start gap-2 rounded-lg border-l-4 border-primary bg-secondary-container/40 px-2.5 py-2 text-primary shadow-xs"
                                      >
                                        <span className={cn("mt-1 h-2.5 w-2.5 shrink-0 rounded-full", st.pastille)} title={tr(st.libelle)} />
                                        <div className="min-w-0 flex-1">
                                          <div className="flex items-center justify-between gap-1">
                                            <span className="block text-small leading-tight font-bold text-primary">{o.article.replace("Art.", "Article")}</span>
                                            <Icon name={st.icone} size="xs" className="text-primary" />
                                          </div>
                                          <span className="line-clamp-2 text-mini leading-snug font-semibold text-on-surface">{tr(o.intitule)}</span>
                                        </div>
                                      </div>
                                    );
                                  return (
                                    <button
                                      key={o.id}
                                      type="button"
                                      onClick={() => selectionner(o.id)}
                                      className={cn(
                                        "flex w-full cursor-pointer items-start gap-2 rounded px-2 text-left text-small text-on-surface transition-colors hover:bg-surface-container-low",
                                        c.compact ? "py-1" : "py-1.5",
                                      )}
                                    >
                                      <span className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", st.pastille)} title={tr(st.libelle)} />
                                      {c.compact ? (
                                        <span className="line-clamp-1">
                                          {o.article} : {tr(o.intitule)}
                                        </span>
                                      ) : (
                                        <div className="min-w-0">
                                          <span className="block leading-tight font-medium text-on-surface">{o.article}</span>
                                          <span className="line-clamp-1 text-mini text-on-surface-variant">{tr(o.intitule)}</span>
                                        </div>
                                      )}
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
          <div className="flex items-center justify-between border-t border-outline-variant/50 bg-surface-container-low p-space-md text-mini text-on-surface-variant">
            <span>{tr("Dernière synchro circulaire")}</span>
            <span className="font-mono font-medium text-on-surface">{plan.derniereSynchro}</span>
          </div>
        </aside>
        <FicheObligation key={selection.id} obligation={selection} statut={statuts[selection.id]} onStatut={changerStatut} />
      </div>
    </>
  );
}
