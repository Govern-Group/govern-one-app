"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Icon, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { NiveauMaturite, StartupCohorte, TonAlerte } from "@/types/partenaire";
import { MenuFiltre, type OptionFiltre } from "./menu-filtre";
import { useT } from "@/i18n/client";

const PAR_PAGE = 6;

const NIVEAU_CLASSES: Record<NiveauMaturite, string> = {
  1: "bg-surface-container-highest text-on-surface-variant",
  2: "bg-secondary-fixed text-on-secondary-fixed-variant",
  3: "bg-primary-container text-on-primary",
  4: "bg-secondary text-on-secondary",
  5: "bg-primary text-on-primary",
};

const ALERTE_CLASSES: Record<TonAlerte, string> = {
  ok: "bg-secondary-fixed text-on-secondary-fixed-variant",
  neutre: "bg-surface-container-highest text-on-surface-variant",
  attention: "bg-surface-container-highest text-tertiary-container",
  critique: "bg-error-container text-on-error-container",
};

const BARRE_CLASSES: Record<StartupCohorte["barreTon"], string> = {
  "outline-variant": "bg-outline-variant",
  "secondary-fixed-dim": "bg-secondary-fixed-dim",
  "secondary-container": "bg-secondary-container",
  "primary-container": "bg-primary-container",
};

const INITIALES_CLASSES: Record<StartupCohorte["initialesTon"], string> = {
  primary: "text-primary",
  secondary: "text-secondary",
  outline: "text-outline",
};

const TOUS = "tous";

const OPTIONS_MATURITE: OptionFiltre[] = [{ valeur: TOUS, libelle: "Tous les niveaux" }, ...([1, 2, 3, 4, 5] as const).map((n) => ({ valeur: String(n), libelle: `Niveau ${n}` }))];

const OPTIONS_PARTAGE: OptionFiltre[] = [
  { valeur: TOUS, libelle: "Tous les statuts" },
  { valeur: "partage", libelle: "Partagé" },
  { valeur: "agrege", libelle: "Agrégé seulement" },
];

/** Minuscules sans accents, pour une recherche tolérante. */
const normaliser = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

const BOUTON_SECONDAIRE = "h-8 rounded-lg px-space-sm text-label-sm font-medium text-on-surface transition-colors";

/** Menu « ⋮ » d'une ligne de startup. */
function MenuLigne({ startup }: { startup: StartupCohorte }) {
  const t = useT();
  const [ouvert, setOuvert] = useState(false);
  const racine = useRef<HTMLDivElement>(null);
  const toast = useToast();

  useEffect(() => {
    if (!ouvert) return;
    const fermer = (e: MouseEvent) => {
      if (racine.current && !racine.current.contains(e.target as Node)) setOuvert(false);
    };
    document.addEventListener("mousedown", fermer);
    return () => document.removeEventListener("mousedown", fermer);
  }, [ouvert]);

  const action = (titre: string, description: string) => {
    setOuvert(false);
    toast({ title: titre, description });
  };
  const ITEM = "flex w-full items-center gap-space-sm px-3 py-1.5 text-left text-label-sm whitespace-nowrap text-on-surface hover:bg-surface-container-low";

  return (
    <div ref={racine} className="relative">
      <button
        type="button"
        aria-label={t("Options pour {nom}", { nom: startup.nom })}
        aria-haspopup="menu"
        aria-expanded={ouvert}
        onClick={() => setOuvert((o) => !o)}
        className="flex h-8 w-8 items-center justify-center rounded-lg text-outline hover:bg-surface-container"
      >
        <Icon name="more_vert" />
      </button>
      {ouvert && (
        <div role="menu" className="absolute top-full right-0 z-30 mt-1 rounded-lg border border-outline-variant/50 bg-surface-container-lowest py-1 text-left shadow-popover">
          {startup.cockpitHref && (
            <Link role="menuitem" href={`${startup.cockpitHref}/passeport`} className={ITEM}>
              <Icon name="badge" size="sm" className="text-outline" />
              {t("Voir le passeport")}
            </Link>
          )}
          <button type="button" role="menuitem" className={ITEM} onClick={() => action("Message envoyé", `${startup.fondateur} (${startup.nom}) a été notifié.`)}>
            <Icon name="mail" size="sm" className="text-outline" />
            {t("Contacter le fondateur")}
          </button>
          <button type="button" role="menuitem" className={ITEM} onClick={() => action("Fiche exportée", `La fiche de suivi de ${startup.nom} a été générée.`)}>
            <Icon name="file_download" size="sm" className="text-outline" />
            {t("Exporter la fiche")}
          </button>
        </div>
      )}
    </div>
  );
}

function ActionPrincipale({ startup }: { startup: StartupCohorte }) {
  const t = useT();
  const toast = useToast();
  if (startup.action === "demander-acces") {
    return (
      <button
        type="button"
        onClick={() => toast({ title: "Demande d'accès envoyée", description: `${startup.fondateur} doit consentir au partage nominatif des données de ${startup.nom}.`, tone: "info" })}
        className="h-8 rounded-lg bg-primary-container px-space-sm text-label-sm font-medium text-on-primary transition-colors hover:bg-primary"
      >
        {t("Demander accès")}
      </button>
    );
  }
  if (startup.action === "relancer") {
    return (
      <button
        type="button"
        onClick={() => toast({ title: "Relance envoyée", description: `${startup.nom} : dernière activité ${startup.derniereActivite.toLowerCase()}.` })}
        className={cn(BOUTON_SECONDAIRE, "bg-surface-container-high hover:bg-surface-container")}
      >
        {t("Relancer")}
      </button>
    );
  }
  const classes = cn(BOUTON_SECONDAIRE, "inline-flex items-center bg-surface-container hover:bg-surface-container-high");
  if (startup.cockpitHref) {
    return (
      <Link href={startup.cockpitHref} className={classes}>
        {t("Voir cockpit")}
      </Link>
    );
  }
  return (
    <button
      type="button"
      onClick={() => toast({ title: "Cockpit non disponible", description: `Le cockpit de ${startup.nom} n'est pas inclus dans la démonstration.`, tone: "info" })}
      className={classes}
    >
      {t("Voir cockpit")}
    </button>
  );
}

/** Tableau des startups de la cohorte : recherche, filtres (secteur, maturité, partage) et pagination. */
export function TableauStartups({ startups }: { startups: StartupCohorte[] }) {
  const t = useT();
  const [recherche, setRecherche] = useState("");
  const [secteur, setSecteur] = useState(TOUS);
  const [maturite, setMaturite] = useState(TOUS);
  const [partage, setPartage] = useState(TOUS);
  const [page, setPage] = useState(1);

  const optionsSecteur = useMemo<OptionFiltre[]>(() => {
    const secteurs = [...new Set(startups.map((s) => s.secteur))];
    return [{ valeur: TOUS, libelle: t("Tous (FinTech, Health, ...)") }, ...secteurs.map((s) => ({ valeur: s, libelle: s }))];
  }, [startups]);

  const filtrees = useMemo(() => {
    const q = normaliser(recherche.trim());
    return startups.filter(
      (s) =>
        (secteur === TOUS || s.secteur === secteur) &&
        (maturite === TOUS || String(s.niveau) === maturite) &&
        (partage === TOUS || s.partage === partage) &&
        (!q || normaliser(`${s.nom} ${s.fondateur} ${s.secteur} ${s.ville} ${s.pays}`).includes(q)),
    );
  }, [startups, recherche, secteur, maturite, partage]);

  const pages = Math.max(1, Math.ceil(filtrees.length / PAR_PAGE));
  const pageCourante = Math.min(page, pages);
  const visibles = filtrees.slice((pageCourante - 1) * PAR_PAGE, pageCourante * PAR_PAGE);

  /** Change un filtre et revient à la première page. */
  const filtrer = (set: (v: string) => void) => (v: string) => {
    set(v);
    setPage(1);
  };
  const reinitialiser = () => {
    setRecherche("");
    setSecteur(TOUS);
    setMaturite(TOUS);
    setPartage(TOUS);
    setPage(1);
  };

  return (
    <div className="overflow-hidden rounded-xl bg-surface-container-lowest">
      <div className="flex flex-col items-stretch justify-between gap-space-md bg-surface-container-lowest p-space-lg md:flex-row md:items-center">
        <div className="relative max-w-md flex-1">
          <Icon name="search" className="absolute top-1/2 left-3 -translate-y-1/2 text-outline" />
          <input
            type="search"
            aria-label={t("Rechercher une startup")}
            value={recherche}
            onChange={(e) => filtrer(setRecherche)(e.target.value)}
            placeholder={t("Rechercher une startup, un fondateur, un secteur...")}
            className="h-9 w-full rounded-lg bg-surface-container-low pr-4 pl-9 text-body-sm text-on-surface placeholder:text-outline focus:ring-1 focus:ring-primary-container focus:outline-hidden"
          />
        </div>
        <div className="flex flex-wrap items-center gap-space-sm">
          <MenuFiltre libelle={t("Secteur")} options={optionsSecteur} valeur={secteur} onChange={filtrer(setSecteur)} />
          <MenuFiltre libelle={t("Maturité")} options={OPTIONS_MATURITE} valeur={maturite} onChange={filtrer(setMaturite)} />
          <MenuFiltre libelle={t("Partage")} options={OPTIONS_PARTAGE} valeur={partage} onChange={filtrer(setPartage)} />
          <button
            type="button"
            title={t("Réinitialiser filtres")}
            aria-label={t("Réinitialiser les filtres")}
            onClick={reinitialiser}
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface-container-low text-outline transition-colors hover:bg-surface-container-high hover:text-on-surface"
          >
            <Icon name="restart_alt" />
          </button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-body-sm">
          <thead>
            <tr className="bg-surface-container-low text-label-sm tracking-wider text-outline uppercase">
              <th className="px-space-lg py-space-md" scope="col">
                {t("Startup & Secteur")}
              </th>
              <th className="px-space-md py-space-md" scope="col">
                {t("Niveau de Maturité")}
              </th>
              <th className="px-space-md py-space-md" scope="col">
                {t("Progression (Étapes)")}
              </th>
              <th className="px-space-md py-space-md" scope="col">
                {t("Dernière Activité")}
              </th>
              <th className="px-space-md py-space-md" scope="col">
                {t("Partage Nominatif (Confidentialité)")}
              </th>
              <th className="px-space-md py-space-md" scope="col">
                {t("Alertes & Statut")}
              </th>
              <th className="px-space-lg py-space-md text-right" scope="col">
                {t("Actions")}
              </th>
            </tr>
          </thead>
          <tbody className="text-on-surface">
            {visibles.length === 0 && (
              <tr>
                <td colSpan={7} className="px-space-lg py-space-3xl text-center text-body-sm text-on-surface-variant">
                  {t("Aucune startup ne correspond à ces critères.")}{" "}
                  <button type="button" onClick={reinitialiser} className="font-semibold text-secondary hover:underline">
                    {t("Réinitialiser les filtres")}
                  </button>
                </td>
              </tr>
            )}
            {visibles.map((s) => (
              <tr key={s.id} className="transition-colors hover:bg-surface-container-low/50">
                <td className="px-space-lg py-space-md">
                  <div className="flex items-center gap-space-sm">
                    <div className={cn("flex h-8 w-8 items-center justify-center rounded-lg bg-surface-container text-caption font-bold", INITIALES_CLASSES[s.initialesTon])}>{s.initiales}</div>
                    <div>
                      <span className="block text-label-md leading-tight font-semibold text-on-surface">{s.nom}</span>
                      <span className="text-caption text-outline">
                        {s.secteur} • {s.ville} ({s.pays})
                      </span>
                    </div>
                  </div>
                </td>
                <td className="px-space-md py-space-md">
                  <div className="flex items-center gap-1.5">
                    <span className={cn("rounded-lg px-2 py-0.5 text-label-sm font-semibold", NIVEAU_CLASSES[s.niveau])}>{t("Niveau {niveau}", { niveau: s.niveau })}</span>
                    <span className="tabular text-caption font-semibold text-outline">{s.score}/100</span>
                  </div>
                </td>
                <td className="px-space-md py-space-md">
                  <div className="w-32 space-y-1">
                    <div className="flex justify-between text-caption">
                      <span className="tabular font-semibold text-on-surface">{t("Étape {etape}/{etapesTotal}", { etape: s.etape, etapesTotal: s.etapesTotal })}</span>
                      <span className="tabular text-outline">{s.progression}%</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-surface-container-high">
                      <div className={cn("h-full rounded-full", BARRE_CLASSES[s.barreTon])} style={{ width: `${s.progression}%` }} />
                    </div>
                  </div>
                </td>
                <td className={cn("px-space-md py-space-md text-caption", s.inactive ? "font-semibold text-error" : "text-outline")}>{s.derniereActivite}</td>
                <td className="px-space-md py-space-md">
                  {s.partage === "partage" ? (
                    <div title={s.partageDetail} className="flex w-fit items-center gap-1 rounded-lg bg-secondary-fixed px-2 py-0.5 text-label-sm font-semibold text-on-secondary-fixed-variant">
                      <Icon name="lock_open" size="xs" />
                      <span>{t("Partagé")}</span>
                    </div>
                  ) : (
                    <div title={s.partageDetail} className="flex w-fit items-center gap-1 rounded-lg bg-surface-container-high px-2 py-0.5 text-label-sm font-semibold text-on-surface-variant">
                      <Icon name="lock" size="xs" className="text-outline" />
                      <span>{t("Agrégé seulement")}</span>
                    </div>
                  )}
                </td>
                <td className="px-space-md py-space-md">
                  <span className={cn("rounded-lg px-2 py-0.5 text-caption font-semibold", ALERTE_CLASSES[s.alerteTon])}>{s.alerte}</span>
                </td>
                <td className="px-space-lg py-space-md text-right">
                  <div className="inline-flex items-center gap-1">
                    <ActionPrincipale startup={s} />
                    <MenuLigne startup={s} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between bg-surface-container-lowest px-space-lg py-space-md text-caption text-outline">
        <p>
          {t("Affichage de")} <span className="font-semibold text-on-surface">{visibles.length}</span> sur <span className="font-semibold text-on-surface">{filtrees.length}</span>{" "}
          {t("startups de la cohorte")}
        </p>
        <nav aria-label={t("Pagination")} className="flex items-center gap-1">
          <button
            type="button"
            disabled={pageCourante === 1}
            onClick={() => setPage(pageCourante - 1)}
            className="rounded bg-surface-container-low px-2.5 py-1 text-on-surface-variant hover:bg-surface-container disabled:opacity-50 disabled:hover:bg-surface-container-low"
          >
            {t("Précédent")}
          </button>
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              type="button"
              aria-current={n === pageCourante ? "page" : undefined}
              onClick={() => setPage(n)}
              className={cn(
                "rounded px-2.5 py-1",
                n === pageCourante ? "bg-primary-container font-semibold text-on-primary" : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container",
              )}
            >
              {n}
            </button>
          ))}
          <button
            type="button"
            disabled={pageCourante === pages}
            onClick={() => setPage(pageCourante + 1)}
            className="rounded bg-surface-container-low px-2.5 py-1 text-on-surface-variant hover:bg-surface-container disabled:opacity-50 disabled:hover:bg-surface-container-low"
          >
            {t("Suivant")}
          </button>
        </nav>
      </div>
    </div>
  );
}
