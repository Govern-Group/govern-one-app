"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui";
import { cn } from "@/lib/cn";
import { formatNombre } from "@/lib/format";
import type { CategorieRisque } from "@/types/risques";
import type { FrequenceKri, KriDetaille, StatutKri } from "@/types/risques-kri";
import { BoutonReinitialiser, ChampRecherche, ENTETE_TABLEAU, ListeDeroulante } from "../filtres-vue";
import { CourbeKri, sensSeuil, STATUT_KRI } from "./commun";
import { EtatKriApi } from "./saisie-kri";
import { useT } from "@/i18n/client";

type Props = { kris: KriDetaille[]; categories: CategorieRisque[] };

/** Adresse de la page d’un indicateur, éventuellement sur un onglet. */
export const lienKri = (k: KriDetaille, onglet?: string) => `/risques/kri/${encodeURIComponent(k.code)}${onglet ? `?onglet=${onglet}` : ""}`;

const FREQUENCES: FrequenceKri[] = ["Quotidienne", "Hebdomadaire", "Mensuelle", "Trimestrielle"];
const STATUTS: StatutKri[] = ["alerte", "non-mesure", "vigilance", "normal"];
/** Nombre d’indicateurs à partir duquel les filtres et la répartition par catégorie s’affichent. */
export const SEUIL_FILTRES = 6;

/** Jauge vert / orange / rouge avec la position de la dernière valeur. */
function Jauge({ kri }: { kri: KriDetaille }) {
  const v = kri.seuilVigilance;
  const l = kri.seuilAlerte;
  const hausse = kri.sens === "hausse";
  const max = Math.max(hausse ? l * 1.5 : v * 1.5, kri.historique.length ? kri.valeur : 0, 1);
  const zones = hausse
    ? [
        [v, "bg-risk-faible"],
        [l - v, "bg-risk-modere"],
        [max - l, "bg-error-container"],
      ]
    : [
        [l, "bg-error-container"],
        [v - l, "bg-risk-modere"],
        [max - v, "bg-risk-faible"],
      ];
  const position = kri.historique.length ? Math.min((kri.valeur / max) * 100, 99) : null;
  return (
    <div className="relative mt-1.5 w-40" aria-hidden>
      <div className="flex h-1.5 overflow-hidden rounded-full">
        {zones.map(([largeur, fond], i) => (
          <span key={i} className={fond as string} style={{ flex: Math.max(largeur as number, 0) }} />
        ))}
      </div>
      {position !== null && <span className="absolute -top-0.75 h-3 w-0.75 rounded-sm bg-ink" style={{ left: `calc(${position}% - 1px)` }} />}
    </div>
  );
}

function Variation({ kri }: { kri: KriDetaille }) {
  const trad = useT();
  if (kri.variation === 0) return <span className="font-caption text-caption text-outline">{trad("Stable")}</span>;
  const defavorable = kri.variation > 0 === (kri.sens === "hausse");
  return (
    <span className={cn("inline-flex items-center gap-0.5 font-caption text-caption tabular", defavorable ? "text-error" : "text-secondary")}>
      <span className="material-symbols-outlined text-icon-xs">{kri.variation > 0 ? "arrow_upward" : "arrow_downward"}</span>
      {formatNombre(Math.abs(kri.variation))} %
    </span>
  );
}

/** Filtres et tableau des indicateurs ; chaque ligne ouvre la page de l’indicateur. */
export function TableauKri({ kris, categories }: Props) {
  const trad = useT();
  const router = useRouter();
  const [recherche, setRecherche] = useState("");
  const [categorie, setCategorie] = useState("");
  const [statut, setStatut] = useState("");
  const [frequence, setFrequence] = useState("");
  const liste = kris;
  const filtres = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return liste.filter(
      (k) =>
        (!q || [k.code, k.libelle, k.risqueId, k.risqueLibelle, k.proprietaire.nom, k.source].some((t) => t.toLowerCase().includes(q))) &&
        (!categorie || k.categorie === categorie) &&
        (!statut || k.statut === statut) &&
        (!frequence || k.frequence === frequence),
    );
  }, [liste, recherche, categorie, statut, frequence]);

  const reinitialiser = () => {
    setRecherche("");
    setCategorie("");
    setStatut("");
    setFrequence("");
  };

  const nb = liste.length;
  const avecFiltres = nb >= SEUIL_FILTRES;
  const compte = (st: StatutKri) => liste.filter((k) => k.statut === st).length;
  const aApprouver = liste.filter((k) => k.api?.etat === "draft");
  const enRetard = liste.filter((k) => !k.aTemps || k.statut === "non-mesure");
  const limites = liste.filter((k) => k.statut === "alerte");
  const aFaire = [
    limites.length > 0 && {
      cle: "limites",
      icone: "crisis_alert",
      ton: "danger" as const,
      titre: trad("{n} limite(s) franchie(s)", { n: limites.length }),
      detail: limites.map((k) => k.code).join(", "),
      action: trad("Voir"),
      kri: limites[0],
    },
    enRetard.length > 0 && {
      cle: "retard",
      icone: "schedule",
      ton: "danger" as const,
      titre: trad("{n} mesure(s) en retard", { n: enRetard.length }),
      detail: enRetard.map((k) => k.code).join(", "),
      action: trad("Saisir"),
      kri: enRetard[0],
    },
    aApprouver.length > 0 && {
      cle: "seuils",
      icone: "pending",
      ton: "warning" as const,
      titre: trad("{n} jeu(x) de seuils à approuver", { n: aApprouver.length }),
      detail: aApprouver.map((k) => k.code).join(", "),
      action: trad("Approuver"),
      kri: aApprouver[0],
      onglet: "seuils",
    },
  ].filter((x) => !!x);
  const barre = (["alerte", "vigilance", "normal", "non-mesure"] as StatutKri[]).map((st) => ({ st, n: compte(st) }));

  return (
    <>
      <div className="grid grid-cols-1 gap-space-lg xl:grid-cols-[minmax(0,1fr)_28rem]">
        <section className="rounded-2xl border border-line bg-surface-container-lowest p-space-lg">
          <div className="flex items-baseline justify-between gap-space-sm">
            <h2 className="text-body-lg font-semibold text-ink">{trad("À faire")}</h2>
            <span className="text-caption text-on-surface-variant">{aFaire.length ? trad("{n} élément(s)", { n: aFaire.length }) : trad("Rien en attente")}</span>
          </div>
          {aFaire.length ? (
            <ul className="mt-space-sm flex flex-wrap gap-space-sm">
              {aFaire.map((x) => (
                <li key={x.cle} className="min-w-56 flex-1">
                  <button
                    type="button"
                    onClick={() => router.push(lienKri(x.kri, "onglet" in x ? x.onglet : undefined))}
                    className={cn(
                      "flex w-full items-center gap-space-sm rounded-xl border px-space-md py-space-sm text-left transition-colors",
                      x.ton === "danger" ? "border-error/30 bg-error-container/30 hover:bg-error-container/50" : "border-warning-line bg-warning-tint hover:bg-warning-tint/70",
                    )}
                  >
                    <span aria-hidden className={cn("material-symbols-outlined text-icon-lg", x.ton === "danger" ? "text-error" : "text-warning")}>
                      {x.icone}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-body-sm font-semibold text-ink">{x.titre}</span>
                      <span className="block truncate font-mono text-caption text-on-surface-variant">{x.detail}</span>
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-caption font-semibold text-primary-container">
                      {x.action}
                      <span aria-hidden className="material-symbols-outlined text-icon-sm">
                        arrow_forward
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-space-sm text-body-sm text-on-surface-variant">{trad("Toutes les mesures sont à jour et aucun seuil n’attend d’approbation.")}</p>
          )}
        </section>
        <section className="rounded-2xl border border-line bg-surface-container-lowest p-space-lg">
          <div className="flex items-baseline justify-between gap-space-sm">
            <h2 className="text-body-lg font-semibold text-ink">{trad("Statut à la dernière mesure")}</h2>
            <span className="text-caption text-on-surface-variant tabular">{trad("{n} indicateur(s)", { n: nb })}</span>
          </div>
          <div className="mt-space-md flex h-3 overflow-hidden rounded-full bg-surface-container" aria-hidden>
            {barre.map(({ st, n }) => n > 0 && <span key={st} className={STATUT_KRI[st].fond} style={{ width: `${(n / Math.max(nb, 1)) * 100}%` }} />)}
          </div>
          <dl className="mt-space-sm grid grid-cols-2 gap-space-sm sm:grid-cols-4">
            {barre.map(({ st, n }) => (
              <div key={st}>
                <dt className="flex items-center gap-1.5 text-caption text-on-surface-variant">
                  <span aria-hidden className={cn("h-2 w-2 rounded-sm", STATUT_KRI[st].fond)} />
                  {trad(STATUT_KRI[st].libelle)}
                </dt>
                <dd className="text-body-lg font-bold text-ink tabular">{n}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <div className="overflow-hidden rounded-2xl border border-line bg-surface-container-lowest">
        {avecFiltres && (
          <div className="flex flex-wrap items-center gap-space-sm border-b border-surface-container px-space-md py-space-sm">
            <div className="w-full max-w-xs">
              <ChampRecherche label={trad("Rechercher un indicateur")} placeholder={trad("Rechercher un indicateur ou un risque")} value={recherche} onChange={setRecherche} />
            </div>
            {(["", ...STATUTS] as (StatutKri | "")[]).map((st) => (
              <button
                key={st || "tous"}
                type="button"
                aria-pressed={statut === st}
                onClick={() => setStatut(st)}
                className={cn(
                  "inline-flex h-8 items-center gap-1.5 rounded-full border px-space-sm text-body-sm font-semibold transition-colors",
                  statut === st ? "border-primary-container bg-primary-container text-on-primary" : "border-line bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-low",
                )}
              >
                {st ? trad(STATUT_KRI[st].libelle) : trad("Tous")}
                <span className="opacity-75 tabular">{st ? compte(st) : nb}</span>
              </button>
            ))}
            <div className="ml-auto flex items-center gap-space-sm">
              <ListeDeroulante label={trad("Catégorie")} value={categorie} onChange={setCategorie}>
                <option value="">{trad("Toutes catégories")}</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {trad(c.libelle)}
                  </option>
                ))}
              </ListeDeroulante>
              <ListeDeroulante label={trad("Fréquence")} value={frequence} onChange={setFrequence}>
                <option value="">{trad("Toutes fréquences")}</option>
                {FREQUENCES.map((fr) => (
                  <option key={fr} value={fr}>
                    {trad(fr)}
                  </option>
                ))}
              </ListeDeroulante>
              {(recherche || statut || categorie || frequence) && <BoutonReinitialiser onClick={reinitialiser} />}
            </div>
          </div>
        )}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className={ENTETE_TABLEAU}>
                <th className="min-w-72 px-space-md" scope="col">
                  {trad("Indicateur")}
                </th>
                <th className="w-56 px-space-md" scope="col">
                  {trad("Dernière valeur et seuils")}
                </th>
                <th className="w-32 px-space-md" scope="col">
                  {trad("Tendance")}
                </th>
                <th className="min-w-44 px-space-md" scope="col">
                  {trad("Prochaine mesure")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container text-body-sm text-on-surface">
              {filtres.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-space-md py-space-xl text-center text-caption text-outline">
                    {trad("Aucun indicateur ne correspond aux filtres sélectionnés.")}
                  </td>
                </tr>
              )}
              {filtres.map((k) => {
                const st = STATUT_KRI[k.statut];
                const brouillon = k.api?.etat === "draft";
                const retard = !k.aTemps || k.statut === "non-mesure";
                const prochaine = k.api?.prochainePeriode ? new Date(k.api.prochainePeriode).toLocaleDateString("fr-FR") : null;
                return (
                  <tr key={k.code} onClick={() => router.push(lienKri(k))} className="cursor-pointer transition-colors hover:bg-surface-container-low/60">
                    <td className="px-space-md py-space-sm">
                      <div className="flex flex-wrap items-center gap-space-xs">
                        <span className="font-mono text-caption text-outline">{k.code}</span>
                        {brouillon ? (
                          <Badge tone="warning" size="sm">
                            {trad("Seuils à approuver")}
                          </Badge>
                        ) : k.api && k.api.etat !== "active" ? (
                          <EtatKriApi etat={k.api.etat} />
                        ) : (
                          <Badge tone={st.ton} size="sm">
                            {trad(st.libelle)}
                          </Badge>
                        )}
                      </div>
                      <Link href={lienKri(k)} onClick={(e) => e.stopPropagation()} className="mt-0.5 block font-semibold text-ink hover:underline">
                        {trad(k.libelle)}
                      </Link>
                      <div className="mt-0.5 flex min-w-0 items-center gap-1 text-caption text-on-surface-variant">
                        <Link href={`/risques/${k.risqueId}`} onClick={(e) => e.stopPropagation()} className="shrink-0 font-semibold text-primary-container hover:underline">
                          {k.risqueReference ?? k.risqueId}
                        </Link>
                        <span className="line-clamp-1">· {k.risqueLibelle}</span>
                      </div>
                    </td>
                    <td className="px-space-md py-space-sm">
                      <div className="flex items-baseline gap-1.5">
                        <span
                          className={cn(
                            "text-body-md font-bold tabular",
                            k.historique.length ? (k.statut === "alerte" ? "text-error" : k.statut === "vigilance" ? "text-warning" : "text-ink") : "text-outline",
                          )}
                        >
                          {k.historique.length ? formatNombre(k.valeur) : "–"}
                        </span>
                        <span className="text-caption text-outline">{k.unite}</span>
                        {k.historique.length > 1 && <Variation kri={k} />}
                      </div>
                      <Jauge kri={k} />
                      <div className="mt-1 text-mini text-outline tabular">
                        {trad("Vigilance {s} {v} · Limite {s} {l}", { s: sensSeuil(k), v: formatNombre(k.seuilVigilance), l: formatNombre(k.seuilAlerte) })}
                      </div>
                    </td>
                    <td className="px-space-md py-space-sm">
                      {k.historique.length > 1 ? (
                        <CourbeKri valeurs={k.historique} kri={k} statut={k.statut} className="h-8 w-24" />
                      ) : (
                        <span className="text-caption text-outline">{trad("Pas encore de tendance")}</span>
                      )}
                    </td>
                    <td className="px-space-md py-space-sm">
                      <div className={cn("text-body-sm", retard ? "font-semibold text-error" : "text-on-surface")}>
                        {retard ? trad("En retard") : (prochaine ?? trad("Dernière le {d}", { d: k.derniereMesure }))}
                      </div>
                      <div className="text-caption text-on-surface-variant">
                        {trad(k.frequence)} · {k.proprietaire.nom}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {!avecFiltres && (
          <p className="flex items-center gap-space-xs border-t border-surface-container px-space-md py-space-sm text-caption text-on-surface-variant">
            <span aria-hidden className="material-symbols-outlined text-icon-sm text-outline">
              lightbulb
            </span>
            {trad("Les filtres et la répartition par catégorie apparaîtront à partir de {n} indicateurs.", { n: SEUIL_FILTRES })}
          </p>
        )}
      </div>
    </>
  );
}
