"use client";

import Link from "next/link";
import { useMemo, useState, useTransition, type MouseEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { MenuActions, Pagination, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { NiveauRisque } from "@/types/commun";
import type { CategorieRisque, EntiteFiltre, ProprietaireRisque, RisqueDetaille, TonPlan } from "@/types/risques";
import { ApercuRisque, LIBELLE_NIVEAU, SCORE, TENDANCE } from "./apercu-risque";
import { useT } from "@/i18n/client";

type Props = {
  risques: RisqueDetaille[];
  categories: CategorieRisque[];
  entites: EntiteFiltre[];
  proprietaires: ProprietaireRisque[];
};

const NIVEAUX: { id: NiveauRisque; libelle: string; point: string }[] = [
  { id: "critique", libelle: "Critiques", point: "bg-risk-critique" },
  { id: "eleve", libelle: "Élevés", point: "bg-risk-eleve" },
  { id: "modere", libelle: "Modérés", point: "bg-risk-modere" },
  { id: "faible", libelle: "Faibles", point: "bg-risk-faible" },
];

const TAILLES = [25, 50, 100];

const PLAN: Record<TonPlan, string> = {
  conforme: "border-success-line bg-success-tint text-success",
  neutre: "border-line bg-surface-container-low text-on-surface-variant",
  alerte: "border-danger-line bg-danger-tint text-danger",
};

const CHAMP = "h-10 rounded-lg border border-line bg-surface-container-lowest text-body-sm text-on-surface transition-colors focus:border-primary-container focus:outline-hidden";

function ListeDeroulante({ value, onChange, label, children }: { value: string; onChange: (v: string) => void; label: string; children: ReactNode }) {
  return (
    <div className="relative">
      <select aria-label={label} className={cn(CHAMP, "cursor-pointer appearance-none pr-8 pl-space-sm")} value={value} onChange={(e) => onChange(e.target.value)}>
        {children}
      </select>
      <span className="material-symbols-outlined pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-icon-md text-on-surface-variant">expand_more</span>
    </div>
  );
}

/** Score coté, ou mention « Non coté » (score 0). */
function Score({ score, niveau, attenue }: { score: number; niveau: NiveauRisque; attenue?: boolean }) {
  const t = useT();
  if (score <= 0) return <span className="inline-flex rounded-lg border border-dashed border-outline-variant px-2 py-0.5 text-caption text-on-surface-variant">{t("Non coté")}</span>;
  return (
    <span
      title={t(LIBELLE_NIVEAU[niveau])}
      className={cn("inline-flex h-6.5 min-w-9.5 items-center justify-center rounded-lg px-2 text-caption font-bold tabular", SCORE[niveau], attenue && "opacity-75")}
    >
      {score}
    </span>
  );
}

/** Filtres, tableau, pagination et aperçu latéral du registre des risques. */
export function RegistreTable({ risques, categories, entites, proprietaires }: Props) {
  const t = useT();
  const toast = useToast();
  const [recherche, setRecherche] = useState("");
  const [categorie, setCategorie] = useState("");
  const [entite, setEntite] = useState<string>(entites[0]?.id ?? "groupe");
  const [proprietaire, setProprietaire] = useState("");
  const [niveau, setNiveau] = useState<NiveauRisque | "">("");
  const [taille, setTaille] = useState(TAILLES[0]);
  const [page, setPage] = useState(1);
  const [apercu, setApercu] = useState<RisqueDetaille | null>(null);
  const router = useRouter();
  const [ouverture, demarrer] = useTransition();
  const [cible, setCible] = useState<string | null>(null);
  /** Clic sur une ligne : ouvre la fiche, sauf sur un lien, un bouton ou une sélection de texte. */
  const ouvrirLigne = (e: MouseEvent<HTMLTableRowElement>, id: string) => {
    if ((e.target as HTMLElement).closest("a, button, input, select, [role=menu]") || window.getSelection()?.toString()) return;
    if (e.metaKey || e.ctrlKey) window.open(`/risques/${id}`, "_blank", "noopener");
    else {
      setCible(id);
      demarrer(() => router.push(`/risques/${id}`));
    }
  };

  // Filtres hors niveau : servent aussi aux compteurs du sélecteur de niveau.
  const avantNiveau = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return risques.filter(
      (r) =>
        (!q || [r.reference ?? r.id, r.libelle, r.description, r.proprietaire.nom, r.categorieLibelle].some((v) => v.toLowerCase().includes(q))) &&
        (!categorie || r.categorie === categorie) &&
        (entite === "groupe" || r.entites.includes(entite as (typeof r.entites)[number])) &&
        (!proprietaire || r.proprietaireId === proprietaire),
    );
  }, [risques, recherche, categorie, entite, proprietaire]);
  const filtres = niveau ? avantNiveau.filter((r) => r.residuel.score > 0 && r.residuel.niveau === niveau) : avantNiveau;
  const compte = (n: NiveauRisque) => avantNiveau.filter((r) => r.residuel.score > 0 && r.residuel.niveau === n).length;

  const nbPages = Math.max(1, Math.ceil(filtres.length / taille));
  const pageCourante = Math.min(page, nbPages);
  const lignes = filtres.slice((pageCourante - 1) * taille, pageCourante * taille);
  const premier = filtres.length === 0 ? 0 : (pageCourante - 1) * taille + 1;
  const dernier = Math.min(pageCourante * taille, filtres.length);
  const cleFiltres = [recherche, categorie, entite, proprietaire, niveau, taille].join("|");
  const filtre = recherche || categorie || proprietaire || niveau || entite !== (entites[0]?.id ?? "groupe");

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

  const segments: { id: NiveauRisque | ""; libelle: string; nombre: number; point?: string }[] = [
    { id: "", libelle: "Tous", nombre: avantNiveau.length },
    ...NIVEAUX.map((n) => ({ id: n.id, libelle: n.libelle, nombre: compte(n.id), point: n.point })),
  ];

  return (
    <section className="overflow-hidden rounded-xl border border-line bg-surface-container-lowest shadow-hairline">
      <div className="flex flex-wrap items-center gap-space-sm border-b border-line px-space-xl py-space-md">
        <label className={cn(CHAMP, "flex min-w-0 flex-1 basis-72 items-center gap-2 px-space-sm text-on-surface-variant focus-within:border-primary-container")}>
          <span className="material-symbols-outlined text-icon-md">search</span>
          <input
            type="search"
            aria-label={t("Rechercher un risque")}
            placeholder={t("Rechercher un risque, un code, un propriétaire…")}
            value={recherche}
            onChange={(e) => changer(setRecherche)(e.target.value)}
            className="min-w-0 flex-1 bg-transparent text-on-surface placeholder:text-on-surface-variant focus:outline-hidden"
          />
        </label>
        <ListeDeroulante label={t("Catégorie")} value={categorie} onChange={changer(setCategorie)}>
          <option value="">{t("Toutes catégories")}</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {t(c.libelle)}
            </option>
          ))}
        </ListeDeroulante>
        <ListeDeroulante label={t("Entité")} value={entite} onChange={changer(setEntite)}>
          {entites.map((e) => (
            <option key={e.id} value={e.id}>
              {t(e.libelle)}
            </option>
          ))}
        </ListeDeroulante>
        <ListeDeroulante label={t("Propriétaire")} value={proprietaire} onChange={changer(setProprietaire)}>
          <option value="">{t("Tous propriétaires")}</option>
          {proprietaires.map((p) => (
            <option key={p.utilisateurId} value={p.utilisateurId}>
              {p.libelleFiltre}
            </option>
          ))}
        </ListeDeroulante>
        <div role="group" aria-label={t("Niveau résiduel")} className="flex flex-wrap gap-0.5 rounded-lg bg-surface-container-low p-0.5">
          {segments.map((s) => {
            const actif = niveau === s.id;
            return (
              <button
                key={s.id || "tous"}
                type="button"
                aria-pressed={actif}
                onClick={() => changer(setNiveau)(s.id)}
                className={cn(
                  "inline-flex h-9 items-center gap-1.5 rounded-lg px-space-sm text-caption transition-colors",
                  actif ? "bg-surface-container-lowest font-semibold text-forest-darker shadow-hairline" : "text-on-surface-variant hover:text-on-surface",
                )}
              >
                {s.point && <span className={cn("h-2 w-2 rounded-full", s.point)} />}
                {t(s.libelle)}
                <span className="font-semibold tabular">{s.nombre}</span>
              </button>
            );
          })}
        </div>
        {filtre && (
          <button type="button" onClick={reinitialiser} className="inline-flex items-center gap-1 text-caption font-semibold text-primary-container hover:underline">
            <span className="material-symbols-outlined text-icon-xs">restart_alt</span>
            {t("Réinitialiser")}
          </button>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-5xl border-collapse text-left">
          <thead>
            <tr className="bg-canvas text-caption font-semibold tracking-wider text-on-surface-variant uppercase">
              <th scope="col" className="w-5/12 px-space-xl py-2.5">
                {t("Risque")}
              </th>
              <th scope="col" className="px-space-sm py-2.5">
                {t("Propriétaire")}
              </th>
              <th scope="col" className="px-space-sm py-2.5">
                {t("Inhérent → résiduel")}
              </th>
              <th scope="col" className="px-space-sm py-2.5">
                {t("Contrôles efficaces")}
              </th>
              <th scope="col" className="px-space-sm py-2.5">
                {t("Traitement")}
              </th>
              <th scope="col" className="w-12 px-space-sm py-2.5">
                <span className="sr-only">{t("Actions")}</span>
              </th>
            </tr>
          </thead>
          <tbody className="text-body-sm text-on-surface">
            {lignes.length === 0 && (
              <tr>
                <td colSpan={6} className="px-space-xl py-space-2xl text-center text-caption text-on-surface-variant">
                  {t("Aucun risque ne correspond aux filtres sélectionnés.")}
                </td>
              </tr>
            )}
            {lignes.map((r) => {
              const alerte = !!r.depassementAppetence;
              const td = TENDANCE[r.tendance];
              const pct = r.controles > 0 ? Math.round((r.controlesEfficaces / r.controles) * 100) : 0;
              const ref = r.reference ?? r.id;
              return (
                <tr
                  key={r.id}
                  onClick={(e) => ouvrirLigne(e, r.id)}
                  aria-busy={ouverture && cible === r.id ? true : undefined}
                  className={cn(
                    "cursor-pointer border-t border-line align-top transition-colors",
                    alerte ? "bg-danger-tint/40 hover:bg-danger-tint" : "hover:bg-canvas",
                    ouverture && cible === r.id && "animate-pulse cursor-progress bg-forest-tint/60",
                  )}
                >
                  <td className="px-space-xl py-space-md">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link href={`/risques/${r.id}`} className="font-mono text-caption font-semibold text-primary-container hover:underline">
                        {ref}
                      </Link>
                      <span className="rounded-md bg-surface-container-low px-1.5 py-0.5 text-caption font-semibold text-on-surface-variant">{t(r.categorieLibelle)}</span>
                      {r.entites.length > 0 && <span className="text-caption text-on-surface-variant tabular">{t("{n} entité(s)", { n: r.entites.length })}</span>}
                      {alerte && (
                        <span className="inline-flex items-center gap-0.5 rounded-full border border-danger-line bg-surface-container-lowest px-2 py-0.5 text-caption font-bold text-danger">
                          <span className="material-symbols-outlined text-icon-xs">priority_high</span>
                          {t("Hors appétence")}
                        </span>
                      )}
                    </div>
                    <Link href={`/risques/${r.id}`} className="mt-1.5 block text-left text-label-md font-semibold text-on-surface hover:text-primary-container hover:underline">
                      {t(r.libelle)}
                    </Link>
                    {r.description && <p className="mt-0.5 line-clamp-2 text-caption text-on-surface-variant">{t(r.description)}</p>}
                  </td>
                  <td className="px-space-sm py-space-md">
                    <div className="flex items-center gap-2">
                      <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-forest-tint text-caption font-bold text-primary-container">
                        {r.proprietaire.initiales}
                      </span>
                      <span className="min-w-0">
                        <span className="block max-w-44 truncate text-label-sm font-semibold">{r.proprietaire.nom}</span>
                        <span className="block max-w-44 truncate text-caption text-on-surface-variant">{r.proprietaire.fonction}</span>
                      </span>
                    </div>
                  </td>
                  <td className="px-space-sm py-space-md">
                    <div className="flex items-center gap-1.5">
                      <Score score={r.inherent.score} niveau={r.inherent.niveau} attenue />
                      <span className="material-symbols-outlined text-icon-sm text-on-surface-variant">arrow_forward</span>
                      <Score score={r.residuel.score} niveau={r.residuel.niveau} />
                      {r.residuel.score > 0 && (
                        <span title={t("Tendance : {t}", { t: t(td.libelle).toLowerCase() })} className={cn("material-symbols-outlined ml-1 text-icon-md", td.classe)}>
                          {td.icone}
                        </span>
                      )}
                    </div>
                    {r.residuel.score > 0 && (
                      <p className="mt-1 text-caption text-on-surface-variant tabular">
                        {t("Résiduel {niveau} · {score}/25", { niveau: t(LIBELLE_NIVEAU[r.residuel.niveau]).toLowerCase(), score: r.residuel.score })}
                      </p>
                    )}
                  </td>
                  <td className="px-space-sm py-space-md">
                    <Link href="/controle-interne/matrice" className="text-label-sm font-semibold text-on-surface tabular hover:underline">
                      {r.controles > 0 ? `${r.controlesEfficaces} / ${r.controles}` : t("Aucun")}
                    </Link>
                    <div className="mt-1.5 h-1.5 w-24 overflow-hidden rounded-full bg-surface-container-low">
                      <div className={cn("h-full rounded-full", pct === 100 ? "bg-primary-container" : pct >= 50 ? "bg-forest-secondary" : "bg-danger")} style={{ width: `${pct}%` }} />
                    </div>
                  </td>
                  <td className="px-space-sm py-space-md">
                    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-caption font-semibold whitespace-nowrap", PLAN[r.plan.ton])}>
                      <span className="h-1.5 w-1.5 rounded-full bg-current" />
                      {t(r.plan.libelle)}
                    </span>
                  </td>
                  <td className="px-space-sm py-space-sm">
                    <MenuActions
                      label={t("Actions sur {ref}", { ref })}
                      elements={[
                        { libelle: t("Ouvrir la fiche"), icone: "open_in_full", href: `/risques/${r.id}` },
                        { libelle: t("Aperçu rapide"), icone: "visibility", onSelect: () => setApercu(r) },
                        { libelle: t("Ouvrir dans un nouvel onglet"), icone: "open_in_new", href: `/risques/${r.id}`, nouvelOnglet: true },
                        "separateur",
                        { libelle: r.residuel.score > 0 ? t("Réviser la cotation") : t("Coter le risque"), icone: "edit_square", href: `/risques/${r.id}?ouvrir=coter` },
                        { libelle: t("Modifier"), icone: "edit", href: `/risques/${r.id}?ouvrir=modifier` },
                        { libelle: t("Changer le statut"), icone: "sync_alt", href: `/risques/${r.id}?ouvrir=statut` },
                        { libelle: t("Rattacher une obligation"), icone: "add_link", href: `/risques/${r.id}?ouvrir=rattacher` },
                        "separateur",
                        { libelle: t("Voir sur la cartographie"), icone: "grid_view", href: "/risques/cartographie" },
                        { libelle: t("Plans de traitement"), icone: "assignment", href: "/risques/plans" },
                        { libelle: t("Contrôles liés"), icone: "fact_check", href: "/controle-interne/matrice" },
                        "separateur",
                        {
                          libelle: t("Copier la référence"),
                          icone: "content_copy",
                          onSelect: () => void navigator.clipboard?.writeText(ref).then(() => toast({ title: t("Référence copiée"), description: ref, tone: "info" })),
                        },
                      ]}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-space-md border-t border-line px-space-xl py-space-md text-caption text-on-surface-variant">
        <div className="flex flex-wrap items-center gap-space-md">
          <span className="tabular">{t("Affichage de {premier} à {dernier} sur {total} risques", { premier, dernier, total: filtres.length })}</span>
          <select
            aria-label={t("Nombre de lignes par page")}
            className="h-8 rounded-lg border border-line bg-surface-container-lowest px-2 text-caption text-on-surface focus:border-primary-container focus:outline-hidden"
            value={taille}
            onChange={(e) => changer(setTaille)(Number(e.target.value))}
          >
            {TAILLES.map((n) => (
              <option key={n} value={n}>
                {t("{t} lignes par page", { t: n })}
              </option>
            ))}
          </select>
        </div>
        {nbPages > 1 && <Pagination key={cleFiltres} total={nbPages} defaultPage={pageCourante} onChange={setPage} showEdges />}
      </div>

      <ApercuRisque risque={apercu} entites={entites} onClose={() => setApercu(null)} />
    </section>
  );
}
