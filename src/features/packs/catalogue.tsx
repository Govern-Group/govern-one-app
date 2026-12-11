"use client";

import Link from "next/link";
import { useCallback, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { EmptyState, Icon, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { DomainePack, JuridictionPack, MaturitePack, PackReglementaire, TypeActionPack, TypeStatutPack } from "@/types/packs";
import { FichePack } from "./fiche-pack";
import { useT } from "@/i18n/client";

type Filtres = { juridiction: "all" | JuridictionPack; domaine: "all" | DomainePack; maturite: "all" | MaturitePack; statut: "all" | "active" | "available" | "premium" };

/** Sélection par défaut affichée à l'ouverture du catalogue (maquette). */
const FILTRES_INITIAUX: Filtres = { juridiction: "uemoa", domaine: "all", maturite: "all", statut: "active" };

const OPTIONS: { id: keyof Filtres; libelle: string; options: [string, string][] }[] = [
  {
    id: "juridiction",
    libelle: "Juridiction",
    options: [
      ["all", "Toutes les juridictions"],
      ["uemoa", "UEMOA / Ouest-Africain"],
      ["cemac", "CEMAC / Afrique Centrale"],
      ["france", "France / ACPR & AMF"],
      ["intl", "International / Bâle - GAFI"],
    ],
  },
  {
    id: "domaine",
    libelle: "Domaine réglementaire",
    options: [
      ["all", "Tous les domaines"],
      ["gov", "Gouvernance & Contrôle Interne"],
      ["lcb", "LCB-FT & Sanctions Internationales"],
      ["ict", "Cybersécurité & Résilience Numérique"],
      ["prudential", "Ratios prudentiels & Solvabilité"],
      ["data", "Données & Vie Privée"],
    ],
  },
  {
    id: "maturite",
    libelle: "Maturité de transposition",
    options: [
      ["all", "Toutes maturités"],
      ["prod", "Disponible (Production)"],
      ["beta", "Bêta réglementaire assistée"],
      ["roadmap", "En cours de codification"],
    ],
  },
  {
    id: "statut",
    libelle: "Statut d'activation",
    options: [
      ["all", "Tous statuts"],
      ["active", "Activé pour mon entité"],
      ["available", "Disponible à l'activation"],
      ["premium", "Inclus dans l'offre Régulée"],
    ],
  },
];

const normaliser = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function correspond(pack: PackReglementaire, f: Filtres, recherche: string) {
  if (f.juridiction !== "all" && !pack.juridictions.includes(f.juridiction)) return false;
  if (f.domaine !== "all" && pack.domaine !== f.domaine) return false;
  if (f.maturite !== "all" && pack.maturite !== f.maturite) return false;
  if (f.statut === "active" && pack.statut !== "active") return false;
  if (f.statut === "available" && pack.statut !== "non-active" && pack.statut !== "beta") return false;
  if (f.statut === "premium" && pack.statut !== "regulee") return false;
  if (!recherche) return true;
  const texte = normaliser([pack.titre, pack.titreCourt, pack.autorite, pack.etiquette, pack.zone, pack.version, pack.perimetre].join(" "));
  return normaliser(recherche)
    .split(/\s+/)
    .every((mot) => texte.includes(mot));
}

/* Le pack ouvert dans le tiroir est porté par l'ancre de l'URL (#cobac-controle-interne) : lien partageable. */
const abonner = (rappel: () => void) => {
  window.addEventListener("hashchange", rappel);
  return () => window.removeEventListener("hashchange", rappel);
};
const lireAncre = () => decodeURIComponent(window.location.hash.slice(1));

const STATUTS: Record<TypeStatutPack, string> = {
  active: "bg-secondary-container/50 text-on-secondary-container",
  "non-active": "bg-surface-container-high text-on-surface-variant",
  beta: "bg-tertiary-fixed text-on-tertiary-fixed",
  regulee: "bg-surface-container-high text-on-surface",
};
const STATUTS_TABLE: Record<TypeStatutPack, string> = { ...STATUTS, beta: "bg-surface-container-low text-on-surface-variant" };

const EXIGIBILITE = { error: "text-error", secondary: "text-secondary", primary: "text-primary-container", muted: "text-on-surface-variant" };
const MARQUE = { secondary: "text-secondary", primary: "text-primary-container", muted: "text-on-surface-variant" };

const PIED: Record<TypeActionPack, { libelle: string; icone: string; classe: string }> = {
  plan: { libelle: "Gérer le plan", icone: "checklist", classe: "bg-primary-container text-on-primary hover:bg-primary" },
  activer: { libelle: "Activer le pack (Assistant)", icone: "bolt", classe: "bg-primary-container text-on-primary hover:bg-primary" },
  "bac-a-sable": {
    libelle: "Tester le pack en bac à sable",
    icone: "science",
    classe: "bg-surface-container-lowest text-primary-container hover:bg-surface-container shadow-outline",
  },
  deverrouiller: { libelle: "Débloquer l'extension Régulée", icone: "key", classe: "bg-surface-container-high text-on-surface hover:bg-surface-dim" },
  livrables: {
    libelle: "Consulter les livrables",
    icone: "folder_open",
    classe: "bg-surface-container-low text-on-surface hover:bg-surface-container-high shadow-outline",
  },
};

const ACTION_TABLE: Record<TypeActionPack, { libelle: string; classe: string }> = {
  plan: { libelle: "Gérer", classe: "bg-primary-container text-on-primary hover:bg-primary" },
  livrables: { libelle: "Gérer", classe: "bg-primary-container text-on-primary hover:bg-primary" },
  activer: { libelle: "Activer", classe: "bg-surface-container text-on-surface hover:bg-surface-dim" },
  "bac-a-sable": { libelle: "Tester", classe: "bg-surface-container-low text-primary-container hover:bg-surface-container" },
  deverrouiller: { libelle: "Débloquer", classe: "bg-surface-container-high text-on-surface hover:bg-surface-dim" },
};

const MATURITE: Record<MaturitePack, { libelle: string; classe: string }> = {
  prod: { libelle: "Disponible", classe: "bg-surface-container text-on-surface-variant" },
  beta: { libelle: "Bêta", classe: "bg-tertiary-fixed text-on-tertiary-fixed" },
  roadmap: { libelle: "En codification", classe: "bg-surface-container-low text-on-surface-variant" },
};

const TOASTS: Partial<Record<TypeActionPack, { titre: string; description: string; ton: "success" | "info" }>> = {
  "bac-a-sable": { titre: "Bac à sable DORA initialisé", description: "Environnement de test isolé : aucune obligation n'est rattachée au plan réel.", ton: "success" },
  deverrouiller: { titre: "Demande d'extension Régulée transmise", description: "Votre chargé de compte vous adressera une proposition commerciale.", ton: "info" },
};

const BOUTON_PIED = "flex h-9 flex-1 items-center justify-center gap-1.5 rounded px-space-md text-label-sm font-semibold transition-colors";
const BOUTON_ICONE = "h-9 rounded bg-surface-container-lowest px-3 text-label-sm text-on-surface-variant shadow-outline transition-colors hover:bg-surface-container-low hover:text-on-surface";

/** Recherche, filtres, bascule grille / liste et tiroir de détail des packs. */
export function CatalogueInteractif({ packs }: { packs: PackReglementaire[] }) {
  const trad = useT();
  const toast = useToast();
  const [vue, setVue] = useState<"grille" | "liste">("grille");
  const [recherche, setRecherche] = useState("");
  const [filtres, setFiltres] = useState<Filtres>(FILTRES_INITIAUX);
  const [modifie, setModifie] = useState(false);
  const ancre = useSyncExternalStore(abonner, lireAncre, () => "");
  const packOuvert = packs.find((p) => p.id === ancre) ?? null;

  const ouvrir = useCallback((id: string) => {
    window.location.hash = id;
  }, []);
  const fermer = useCallback(() => {
    history.replaceState(null, "", window.location.pathname + window.location.search);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  }, []);

  // Tant que l'utilisateur n'a ni cherché ni filtré, le catalogue présente la sélection à la une.
  const visibles = useMemo(() => (modifie || recherche ? packs.filter((p) => correspond(p, filtres, recherche)) : packs.filter((p) => p.enAvant)), [packs, filtres, recherche, modifie]);

  const agir = (pack: PackReglementaire) => {
    const t = TOASTS[pack.action];
    if (t) toast({ title: t.titre, description: t.description, tone: t.ton });
    else ouvrir(pack.id);
  };

  const boutonPrincipal = (pack: PackReglementaire): ReactNode => {
    const pied = PIED[pack.action];
    const contenu = (
      <>
        <Icon name={pied.icone} size="sm" />
        <span>{trad(pied.libelle)}</span>
      </>
    );
    if (pack.action === "plan")
      return (
        <Link href="/plan-conformite" className={cn(BOUTON_PIED, pied.classe)}>
          {contenu}
        </Link>
      );
    if (pack.action === "livrables")
      return (
        <Link href="/preuves" className={cn(BOUTON_PIED, pied.classe)}>
          {contenu}
        </Link>
      );
    return (
      <button type="button" onClick={() => agir(pack)} className={cn(BOUTON_PIED, pied.classe)}>
        {contenu}
      </button>
    );
  };

  return (
    <>
      <section className="space-y-space-md rounded bg-surface-container-lowest p-space-xl shadow-outline">
        <div className="flex flex-col items-stretch justify-between gap-space-md lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Icon name="search" size="lg" className="absolute top-1/2 left-space-md -translate-y-1/2 text-on-surface-variant" />
            <input
              id="pack-search"
              type="text"
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  setRecherche("");
                  e.currentTarget.blur();
                }
              }}
              aria-label={trad("Rechercher un pack")}
              placeholder={trad("Rechercher un pack, un texte officiel, un régulateur (ex: Circulaire 04-2021, DORA, Bâle III, CEMAC)...")}
              className="h-10 w-full rounded bg-surface-container-low pr-24 pl-10 text-body-md text-on-surface shadow-outline transition-all placeholder:text-on-surface-variant focus:bg-surface-container-lowest focus:outline-hidden"
            />
            <span className="absolute top-1/2 right-3 -translate-y-1/2 rounded bg-surface-container px-1.5 py-0.5 text-caption text-on-surface-variant">{trad("Esc pour effacer")}</span>
          </div>
          <div className="flex items-center gap-1 self-end rounded bg-surface-container-low p-1 shadow-outline lg:self-center">
            {(
              [
                ["grille", "grid_view", trad("Grille"), trad("Vue grille")],
                ["liste", "table_rows", trad("Liste"), trad("Vue tabulaire")],
              ] as const
            ).map(([id, icone, libelle, titre]) => (
              <button
                key={id}
                type="button"
                title={titre}
                aria-pressed={vue === id}
                onClick={() => setVue(id)}
                className={cn(
                  "flex h-8 items-center gap-1 rounded px-2.5 text-label-sm transition-colors",
                  vue === id ? "bg-surface-container-lowest text-primary-container shadow-xs" : "text-on-surface-variant hover:text-on-surface",
                )}
              >
                <Icon name={icone} />
                <span className="hidden sm:inline">{libelle}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 gap-space-sm pt-space-xs sm:grid-cols-2 lg:grid-cols-4">
          {OPTIONS.map((o) => (
            <div key={o.id} className="space-y-1">
              <label htmlFor={`filtre-${o.id}`} className="block text-caption font-medium tracking-wider text-on-surface-variant uppercase">
                {trad(o.libelle)}
              </label>
              <div className="relative">
                <select
                  id={`filtre-${o.id}`}
                  value={filtres[o.id]}
                  onChange={(e) => {
                    setFiltres((f) => ({ ...f, [o.id]: e.target.value }));
                    setModifie(true);
                  }}
                  className="h-9 w-full cursor-pointer appearance-none rounded bg-surface-container-lowest pr-8 pl-space-sm text-body-sm text-on-surface shadow-outline focus:outline-hidden"
                >
                  {o.options.map(([valeur, texte]) => (
                    <option key={valeur} value={valeur}>
                      {texte}
                    </option>
                  ))}
                </select>
                <Icon name="expand_more" className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-on-surface-variant" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {visibles.length === 0 ? (
        <section className="rounded bg-surface-container-lowest shadow-outline">
          <EmptyState
            icon="search_off"
            title={trad("Aucun pack ne correspond à votre recherche")}
            description={trad("Modifiez les filtres ou effacez la recherche pour afficher l'ensemble du catalogue.")}
            action={
              <button
                type="button"
                onClick={() => {
                  setRecherche("");
                  setFiltres({ juridiction: "all", domaine: "all", maturite: "all", statut: "all" });
                  setModifie(true);
                }}
                className="mt-space-xs text-label-sm font-semibold text-primary-container hover:underline"
              >
                {trad("Afficher les 9 packs")}
              </button>
            }
          />
        </section>
      ) : vue === "grille" ? (
        <section id="catalog-grid" className="grid grid-cols-1 gap-space-xl md:grid-cols-2 xl:grid-cols-3">
          {visibles.map((pack) => (
            <article key={pack.id} className="flex flex-col justify-between rounded bg-surface-container-lowest p-space-xl shadow-outline transition-all hover:bg-surface-bright">
              <div className="space-y-space-md">
                <div className="flex items-start justify-between gap-space-sm">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className={cn("flex h-6 items-center gap-1 rounded px-2 text-caption font-semibold", STATUTS[pack.statut])}>
                      {pack.statut === "active" && <span className="h-1.5 w-1.5 rounded-full bg-secondary" />}
                      {pack.statut === "beta" && <span className="h-1.5 w-1.5 rounded-full bg-error" />}
                      {pack.statut === "regulee" && <Icon name="lock" size="xs" />}
                      {pack.statutLibelle}
                    </span>
                    <span className="flex h-6 items-center rounded bg-surface-container px-2 text-caption font-semibold text-on-surface-variant">{trad(pack.etiquette)}</span>
                  </div>
                  {"badge" in pack.marque ? (
                    <span className="rounded bg-primary-fixed px-2 py-0.5 text-tiny font-semibold tracking-wider text-on-primary-fixed uppercase">{pack.marque.badge}</span>
                  ) : (
                    <Icon name={pack.marque.icone} size="lg" title={trad(pack.marque.titre)} className={MARQUE[pack.marque.ton]} />
                  )}
                </div>
                <div>
                  <h2 className="text-headline-sm leading-snug font-semibold text-on-surface">
                    <button type="button" onClick={() => ouvrir(pack.id)} className="cursor-pointer text-left transition-colors hover:text-primary-container">
                      {trad(pack.titre)}
                    </button>
                  </h2>
                  <p className="mt-1 flex items-center gap-1 text-body-sm text-on-surface-variant">
                    <Icon name={pack.autoriteIcone} size="sm" />
                    <span>{pack.autorite}</span>
                  </p>
                </div>
                <div className="flex items-center justify-between rounded bg-surface-container-low p-2.5 text-body-sm text-on-surface">
                  <span className={cn("font-medium", pack.versionAccent ? "text-primary-container" : "text-on-surface")}>{pack.version}</span>
                  <span className={cn("text-caption font-semibold tracking-wider uppercase", EXIGIBILITE[pack.exigibiliteTon])}>{pack.exigibilite}</span>
                </div>
                <div className="grid grid-cols-3 gap-2 py-1 text-center">
                  {pack.indicateurs.map((ind) => (
                    <div key={ind.libelle} className="rounded bg-surface-container-low/50 p-2">
                      <div className={cn("text-label-md font-semibold tabular-nums", ind.accent ? "text-secondary" : "text-on-surface")}>{ind.valeur}</div>
                      <div className="truncate text-caption text-on-surface-variant">{trad(ind.libelle)}</div>
                    </div>
                  ))}
                </div>
                <div className="space-y-1">
                  <div className="text-caption font-medium tracking-wider text-on-surface-variant uppercase">{trad("Périmètre couvert")}</div>
                  <p className="line-clamp-2 text-body-sm text-on-surface-variant">{pack.perimetre}</p>
                </div>
              </div>
              <div className="mt-space-md flex items-center justify-between gap-space-sm pt-space-md shadow-divider-top">
                {boutonPrincipal(pack)}
                {(pack.action === "plan" || pack.action === "activer") && (
                  <button
                    type="button"
                    onClick={() => ouvrir(pack.id)}
                    title={pack.action === "plan" ? trad("Détails & Sources") : trad("Consulter le détail")}
                    aria-label={pack.action === "plan" ? trad("Détails & Sources") : trad("Consulter le détail")}
                    className={BOUTON_ICONE}
                  >
                    <Icon name={pack.action === "plan" ? "info" : "visibility"} />
                  </button>
                )}
              </div>
            </article>
          ))}
        </section>
      ) : (
        <section id="catalog-table" className="overflow-hidden rounded bg-surface-container-lowest shadow-outline">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="h-10 bg-surface-container-low text-caption tracking-wider text-on-surface-variant uppercase shadow-divider-inset">
                  <th className="px-space-md font-semibold">{trad("Référentiel Réglementaire")}</th>
                  <th className="px-space-md font-semibold">{trad("Autorité / Régulateur")}</th>
                  <th className="px-space-md font-semibold">{trad("Zone")}</th>
                  <th className="px-space-md text-right font-semibold">{trad("Obligations")}</th>
                  <th className="px-space-md text-right font-semibold">{trad("Contrôles")}</th>
                  <th className="px-space-md font-semibold">{trad("Maturité")}</th>
                  <th className="px-space-md font-semibold">{trad("Statut Groupe")}</th>
                  <th className="px-space-md text-right font-semibold">{trad("Action")}</th>
                </tr>
              </thead>
              <tbody className="text-body-sm text-on-surface">
                {visibles.map((pack) => {
                  const action = ACTION_TABLE[pack.action];
                  const classeAction = cn("inline-flex h-7 items-center rounded px-2.5 text-small font-semibold transition-colors", action.classe);
                  return (
                    <tr key={pack.id} className="h-12 shadow-divider-inset transition-colors hover:bg-surface-container-low">
                      <td className="px-space-md font-medium text-primary-container">
                        <button type="button" onClick={() => ouvrir(pack.id)} className="text-left hover:underline">
                          {pack.titreCourt}
                        </button>
                      </td>
                      <td className="px-space-md text-on-surface-variant">{pack.autoriteCourte}</td>
                      <td className="px-space-md font-semibold">{pack.zone}</td>
                      <td className="px-space-md text-right font-semibold tabular-nums">{pack.obligations}</td>
                      <td className="px-space-md text-right tabular-nums">{pack.controles}</td>
                      <td className="px-space-md">
                        <span className={cn("rounded px-2 py-0.5 text-mini font-semibold", MATURITE[pack.maturite].classe)}>{trad(MATURITE[pack.maturite].libelle)}</span>
                      </td>
                      <td className="px-space-md">
                        <span className={cn("rounded px-2 py-0.5 text-mini font-semibold", STATUTS_TABLE[pack.statut])}>{pack.statutTable ?? pack.statutLibelle}</span>
                      </td>
                      <td className="px-space-md text-right">
                        {pack.action === "plan" || pack.action === "livrables" ? (
                          <Link href="/plan-conformite" className={classeAction}>
                            {trad(action.libelle)}
                          </Link>
                        ) : (
                          <button type="button" onClick={() => agir(pack)} className={classeAction}>
                            {trad(action.libelle)}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <FichePack pack={packOuvert} onClose={fermer} />
    </>
  );
}
