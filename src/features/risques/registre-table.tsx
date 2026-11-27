"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { RiskChip, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { NiveauRisque } from "@/types/commun";
import type { CategorieRisque, EntiteFiltre, ProprietaireRisque, RisqueDetaille, TendanceRisque, TonPlan } from "@/types/risques";

type Props = {
  risques: RisqueDetaille[];
  categories: CategorieRisque[];
  entites: EntiteFiltre[];
  proprietaires: ProprietaireRisque[];
};

const NIVEAUX: { id: NiveauRisque; libelle: string }[] = [
  { id: "critique", libelle: "Critique (Score ≥ 15)" },
  { id: "eleve", libelle: "Élevé (Score 10 - 14)" },
  { id: "modere", libelle: "Modéré (Score 5 - 9)" },
  { id: "faible", libelle: "Faible (Score 1 - 4)" },
];

const TAILLES = [25, 50, 100];

const TENDANCE: Record<TendanceRisque, { icone: string; titre: string; classe: string }> = {
  hausse: { icone: "trending_up", titre: "Tendance : En hausse", classe: "text-error font-bold" },
  stable: { icone: "trending_flat", titre: "Tendance : Stable", classe: "text-outline" },
  baisse: { icone: "trending_down", titre: "Tendance : En baisse", classe: "text-secondary" },
};

const PLAN: Record<TonPlan, { point: string; texte: string }> = {
  conforme: { point: "bg-secondary", texte: "font-medium text-secondary" },
  neutre: { point: "bg-outline-variant", texte: "text-outline" },
  alerte: { point: "bg-error", texte: "font-semibold text-error" },
};

const SELECT =
  "w-full h-9 pl-2.5 pr-8 bg-surface border border-outline-variant/70 rounded-md font-body-sm text-body-sm text-on-surface appearance-none focus:outline-hidden focus:border-primary-container cursor-pointer";
const PAGE = "w-8 h-8 rounded border border-outline-variant/50 bg-surface flex items-center justify-center";
const PAGE_ACTIVE = "w-8 h-8 rounded bg-primary-container text-on-primary font-label-sm text-label-sm font-bold flex items-center justify-center shadow-xs";
const PAGE_LIBRE = "hover:bg-surface-container text-on-surface transition-colors";
const PAGE_BLOQUEE = "text-outline cursor-not-allowed opacity-60";

function ListeDeroulante({ value, onChange, label, children }: { value: string; onChange: (v: string) => void; label: string; children: ReactNode }) {
  return (
    <div className="relative">
      <select aria-label={label} className={SELECT} value={value} onChange={(e) => onChange(e.target.value)}>
        {children}
      </select>
      <span className="material-symbols-outlined pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-icon-md text-outline">expand_more</span>
    </div>
  );
}

/** Pages affichées : 1, 2, 3 … dernière (fenêtre glissante autour de la page courante). */
function pagesVisibles(page: number, total: number): (number | "…")[] {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  const debut = Math.max(1, Math.min(page - 1, total - 3));
  const fenetre = [debut, debut + 1, debut + 2].filter((p) => p < total);
  const liste: (number | "…")[] = [];
  if (fenetre[0] > 1) liste.push(1, ...(fenetre[0] > 2 ? (["…"] as const) : []));
  liste.push(...fenetre);
  if (fenetre[fenetre.length - 1] < total - 1) liste.push("…");
  liste.push(total);
  return liste;
}

/** Filtres, tableau et pagination du registre des risques. */
/** Risque identifié mais pas encore coté (score 0) : pas de niveau affiché. */
function NonCote() {
  return <span className="inline-flex rounded border border-dashed border-outline-variant px-2 py-0.5 text-label-sm text-on-surface-variant">Non coté</span>;
}

export function RegistreTable({ risques, categories, entites, proprietaires }: Props) {
  const toast = useToast();
  const [recherche, setRecherche] = useState("");
  const [categorie, setCategorie] = useState("");
  const [entite, setEntite] = useState<string>(entites[0]?.id ?? "groupe");
  const [proprietaire, setProprietaire] = useState("");
  const [niveau, setNiveau] = useState("");
  const [taille, setTaille] = useState(TAILLES[0]);
  const [page, setPage] = useState(1);
  const [selection, setSelection] = useState<Set<string>>(new Set());

  const filtres = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return risques.filter(
      (r) =>
        (!q || [r.reference ?? r.id, r.libelle, r.description, r.proprietaire.nom, r.categorieLibelle].some((t) => t.toLowerCase().includes(q))) &&
        (!categorie || r.categorie === categorie) &&
        (entite === "groupe" || r.entites.includes(entite as (typeof r.entites)[number])) &&
        (!proprietaire || r.proprietaireId === proprietaire) &&
        (!niveau || (r.residuel.score > 0 && r.residuel.niveau === niveau)),
    );
  }, [risques, recherche, categorie, entite, proprietaire, niveau]);

  const nbPages = Math.max(1, Math.ceil(filtres.length / taille));
  const pageCourante = Math.min(page, nbPages);
  const lignes = filtres.slice((pageCourante - 1) * taille, pageCourante * taille);
  const compte = (n: NiveauRisque) => filtres.filter((r) => r.residuel.score > 0 && r.residuel.niveau === n).length;

  const changer =
    <T,>(set: (v: T) => void) =>
    (v: T) => {
      set(v);
      setPage(1);
    };
  const reinitialiser = () => {
    setRecherche("");
    setCategorie("");
    setEntite(entites[0]?.id ?? "groupe");
    setProprietaire("");
    setNiveau("");
    setPage(1);
  };
  const basculer = (id: string) =>
    setSelection((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const toutCoche = lignes.length > 0 && lignes.every((r) => selection.has(r.id));
  const basculerTout = () =>
    setSelection((s) => {
      const n = new Set(s);
      lignes.forEach((r) => (toutCoche ? n.delete(r.id) : n.add(r.id)));
      return n;
    });

  const premier = filtres.length === 0 ? 0 : (pageCourante - 1) * taille + 1;
  const dernier = Math.min(pageCourante * taille, filtres.length);

  return (
    <>
      <div className="space-y-space-md rounded-xl border border-outline-variant/40 bg-surface-container-lowest p-space-xl shadow-xs">
        <div className="grid grid-cols-1 items-center gap-space-sm md:grid-cols-12">
          <div className="relative md:col-span-4">
            <span className="material-symbols-outlined absolute top-1/2 left-3 -translate-y-1/2 text-icon-md text-outline">search</span>
            <input
              aria-label="Rechercher un risque"
              className="h-9 w-full rounded-md border border-outline-variant/70 bg-surface pr-3 pl-9 font-body-sm text-body-sm text-on-surface transition-colors placeholder:text-outline focus:border-primary-container focus:outline-hidden"
              placeholder="Rechercher par libellé, code ID, mot-clé, propriétaire..."
              type="text"
              value={recherche}
              onChange={(e) => changer(setRecherche)(e.target.value)}
            />
          </div>
          <div className="md:col-span-2">
            <ListeDeroulante label="Catégorie" value={categorie} onChange={changer(setCategorie)}>
              <option value="">Toutes catégories ({categories.length})</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.libelle}
                </option>
              ))}
            </ListeDeroulante>
          </div>
          <div className="md:col-span-2">
            <ListeDeroulante label="Entité" value={entite} onChange={changer(setEntite)}>
              {entites.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.libelle}
                </option>
              ))}
            </ListeDeroulante>
          </div>
          <div className="md:col-span-2">
            <ListeDeroulante label="Propriétaire" value={proprietaire} onChange={changer(setProprietaire)}>
              <option value="">Tous propriétaires</option>
              {proprietaires.map((p) => (
                <option key={p.utilisateurId} value={p.utilisateurId}>
                  {p.libelleFiltre}
                </option>
              ))}
            </ListeDeroulante>
          </div>
          <div className="md:col-span-2">
            <ListeDeroulante label="Niveau résiduel" value={niveau} onChange={changer(setNiveau)}>
              <option value="">Tous niveaux résiduels</option>
              {NIVEAUX.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.libelle}
                </option>
              ))}
            </ListeDeroulante>
          </div>
        </div>
        <div className="flex items-center justify-between border-t border-outline-variant/20 pt-space-xs font-caption text-caption text-outline">
          <div className="flex items-center gap-space-md">
            <span className="font-semibold text-primary tabular">{filtres.length} risques répertoriés</span>
            <span>•</span>
            {(
              [
                ["critique", "bg-error", "Critiques"],
                ["eleve", "bg-risk-eleve", "Élevés"],
                ["modere", "bg-risk-modere", "Modérés"],
                ["faible", "bg-risk-faible", "Faibles"],
              ] as const
            ).map(([n, point, libelle]) => (
              <span key={n} className="flex items-center gap-1">
                <span className={cn("h-2 w-2 rounded-full", point)} />
                <span className="tabular">{compte(n)}</span> {libelle}
              </span>
            ))}
          </div>
          <button className="flex items-center gap-1 text-secondary hover:underline" type="button" onClick={reinitialiser}>
            <span className="material-symbols-outlined text-icon-xs">restart_alt</span>
            <span>Réinitialiser tous les filtres</span>
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-outline-variant/40 bg-surface-container-lowest shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="h-10 border-b border-outline-variant/50 bg-surface-container-low/70 font-label-sm text-label-sm tracking-wider text-outline uppercase select-none">
                <th className="w-10 px-3 text-center" scope="col">
                  <input
                    aria-label="Tout sélectionner"
                    className="h-4 w-4 cursor-pointer rounded border-outline-variant/80 text-primary-container focus:ring-0"
                    type="checkbox"
                    checked={toutCoche}
                    onChange={basculerTout}
                  />
                </th>
                <th className="w-20 px-3" scope="col">
                  ID
                </th>
                <th className="min-w-70 px-4" scope="col">
                  Libellé du Risque &amp; Portée
                </th>
                <th className="min-w-35 px-3" scope="col">
                  Catégorie
                </th>
                <th className="min-w-45 px-3" scope="col">
                  Propriétaire
                </th>
                <th className="min-w-30 px-3 text-center" scope="col">
                  Inhérent
                </th>
                <th className="min-w-32.5 px-3 text-center" scope="col">
                  Résiduel
                </th>
                <th className="w-16 px-2 text-center" scope="col">
                  Tend.
                </th>
                <th className="min-w-27.5 px-3 text-center" scope="col">
                  Contrôles
                </th>
                <th className="min-w-42.5 px-3" scope="col">
                  Plan de traitement
                </th>
                <th className="w-12 px-2 text-center" scope="col">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/30 font-body-sm text-body-sm text-on-surface">
              {lignes.length === 0 && (
                <tr>
                  <td colSpan={11} className="px-4 py-space-xl text-center font-caption text-caption text-outline">
                    Aucun risque ne correspond aux filtres sélectionnés.
                  </td>
                </tr>
              )}
              {lignes.map((r) => {
                const alerte = !!r.depassementAppetence;
                const t = TENDANCE[r.tendance];
                const p = PLAN[r.plan.ton];
                return (
                  <tr
                    key={r.id}
                    className={cn("group transition-colors", alerte ? "border-l-4 border-l-error bg-error-container/10 hover:bg-error-container/20" : "hover:bg-surface-container-low/40")}
                  >
                    <td className="px-3 text-center">
                      <input
                        aria-label={`Sélectionner risque ${r.reference ?? r.id}`}
                        className="h-4 w-4 cursor-pointer rounded border-outline-variant/80 text-primary-container focus:ring-0"
                        type="checkbox"
                        checked={selection.has(r.id)}
                        onChange={() => basculer(r.id)}
                      />
                    </td>
                    <td className={cn("px-3 font-mono font-semibold", alerte ? "text-error" : "text-primary")}>
                      <Link href={`/risques/${r.id}`}>{r.reference ?? r.id}</Link>
                    </td>
                    <td className="px-4 py-3">
                      {alerte ? (
                        <div className="flex items-center gap-2">
                          <Link href={`/risques/${r.id}`} className="font-label-md text-label-md font-semibold text-error group-hover:underline">
                            {r.libelle}
                          </Link>
                          <span className="shrink-0 rounded px-1.5 text-tiny leading-tight font-bold text-on-error uppercase bg-error">Dépassement CA</span>
                        </div>
                      ) : (
                        <Link href={`/risques/${r.id}`} className="block font-label-md text-label-md font-semibold text-on-surface transition-colors group-hover:text-primary">
                          {r.libelle}
                        </Link>
                      )}
                      <div className={cn("mt-0.5 line-clamp-1 font-caption text-caption", alerte ? "text-on-surface-variant" : "text-outline")}>{r.description}</div>
                    </td>
                    <td className="px-3">
                      <span className="inline-flex items-center rounded bg-surface-container-high px-2 py-0.5 text-mini font-semibold text-on-surface-variant">{r.categorieLibelle}</span>
                    </td>
                    <td className="px-3">
                      <div className="flex items-center gap-2">
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-container/15 font-label-sm text-label-sm font-bold text-primary-container">
                          {r.proprietaire.initiales}
                        </div>
                        <div className="min-w-0">
                          <div className="truncate font-label-sm text-label-sm font-semibold">{r.proprietaire.nom}</div>
                          <div className="truncate font-caption text-caption text-outline">{r.proprietaire.fonction}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 text-center">{r.inherent.score > 0 ? <RiskChip niveau={r.inherent.niveau} score={r.inherent.score} className="whitespace-normal" /> : <NonCote />}</td>
                    <td className="px-3 text-center">
                      {r.residuel.score > 0 ? <RiskChip niveau={r.residuel.niveau} score={r.residuel.score} className={cn("whitespace-normal", alerte && "shadow-xs")} /> : <NonCote />}
                    </td>
                    <td className="px-2 text-center" title={t.titre}>
                      <span className={cn("material-symbols-outlined text-icon-md", t.classe)}>{t.icone}</span>
                    </td>
                    <td className="px-3 text-center">
                      <Link
                        href="/controle-interne/matrice"
                        className="inline-flex items-center gap-1 rounded border border-outline-variant/60 bg-surface px-2 py-1 font-label-sm text-label-sm whitespace-nowrap text-secondary transition-colors hover:bg-surface-container"
                      >
                        <span className="material-symbols-outlined text-icon-xs">shield</span>
                        <span>
                          {r.controles} contrôle{r.controles > 1 ? "s" : ""}
                        </span>
                      </Link>
                    </td>
                    <td className="px-3">
                      <div className="flex items-center gap-1.5">
                        <span className={cn("h-2 w-2 shrink-0 rounded-full", p.point)} />
                        <span className={cn("font-label-sm text-label-sm", p.texte)}>{r.plan.libelle}</span>
                      </div>
                    </td>
                    <td className="px-2 text-center">
                      <button
                        aria-label={`Menu actions ${r.id}`}
                        className="rounded p-1 text-outline transition-colors hover:bg-surface-container hover:text-on-surface"
                        type="button"
                        onClick={() => toast({ title: `Actions sur ${r.id}`, description: "Réévaluer, réaffecter ou archiver le risque : bientôt disponible.", tone: "info" })}
                      >
                        <span className="material-symbols-outlined text-icon-md">more_vert</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col items-center justify-between gap-space-md border-t border-outline-variant/40 bg-surface-container-low/60 px-space-xl py-space-md sm:flex-row">
          <div className="flex items-center gap-space-md font-caption text-caption text-on-surface-variant">
            <span>
              Affichage de{" "}
              <span className="font-semibold text-primary tabular">
                {premier} à {dernier}
              </span>{" "}
              sur <span className="font-semibold text-primary tabular">{filtres.length}</span> risques répertoriés
            </span>
            <div className="h-4 w-px bg-outline-variant/60" />
            <div className="flex items-center gap-1.5">
              <span>Afficher</span>
              <select
                aria-label="Nombre de lignes par page"
                className="h-7 rounded border border-outline-variant/80 bg-surface px-2 font-caption text-caption text-on-surface focus:border-primary-container focus:outline-hidden"
                value={taille}
                onChange={(e) => changer(setTaille)(Number(e.target.value))}
              >
                {TAILLES.map((t) => (
                  <option key={t} value={t}>
                    {t} lignes par page
                  </option>
                ))}
              </select>
            </div>
          </div>
          <nav aria-label="Pagination" className="flex items-center gap-1">
            {(
              [
                ["first_page", 1, "Première page"],
                ["chevron_left", pageCourante - 1, "Page précédente"],
              ] as const
            ).map(([icone, cible, label]) => (
              <button key={icone} aria-label={label} className={cn(PAGE, pageCourante === 1 ? PAGE_BLOQUEE : PAGE_LIBRE)} disabled={pageCourante === 1} type="button" onClick={() => setPage(cible)}>
                <span className="material-symbols-outlined text-icon-sm">{icone}</span>
              </button>
            ))}
            {pagesVisibles(pageCourante, nbPages).map((p, i) =>
              p === "…" ? (
                <span key={`e${i}`} className="px-1 font-caption text-caption text-outline">
                  ...
                </span>
              ) : (
                <button
                  key={p}
                  aria-current={p === pageCourante ? "page" : undefined}
                  className={p === pageCourante ? PAGE_ACTIVE : cn(PAGE, PAGE_LIBRE, "font-label-sm text-label-sm")}
                  type="button"
                  onClick={() => setPage(p)}
                >
                  {p}
                </button>
              ),
            )}
            {(
              [
                ["chevron_right", pageCourante + 1, "Page suivante"],
                ["last_page", nbPages, "Dernière page"],
              ] as const
            ).map(([icone, cible, label]) => (
              <button
                key={icone}
                aria-label={label}
                className={cn(PAGE, pageCourante === nbPages ? PAGE_BLOQUEE : PAGE_LIBRE)}
                disabled={pageCourante === nbPages}
                type="button"
                onClick={() => setPage(cible)}
              >
                <span className="material-symbols-outlined text-icon-sm">{icone}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>
    </>
  );
}
