import Link from "next/link";
import { PageBody } from "@/components/layout/page";
import {
  BarreOnglets,
  classeOnglet,
  IconeOnglet,
  PastilleOnglet,
} from "@/components/layout/barre-onglets";
import { Surligne } from "@/components/layout/recherche-globale";
import { EmptyState, Icon } from "@/components/ui";
import { rechercherTout } from "@/lib/api/recherche";
import { cn } from "@/lib/cn";
import { getT } from "@/i18n/serveur";
import { termesDe } from "./index-pages";

export type ParamsRecherche = {
  q?: string | string[];
  type?: string | string[];
  module?: string | string[];
};

const un = (v?: string | string[]) =>
  (Array.isArray(v) ? v[0] : v)?.trim() ?? "";

/** Icône de l’onglet de chaque famille d’objets. */
const ICONES: Record<string, string> = {
  Risques: "crisis_alert",
  Actions: "task_alt",
  Preuves: "folder_supervised",
  Obligations: "menu_book",
  Rapports: "summarize",
  Tiers: "supervised_user_circle",
  Traitements: "folder_special",
  "Demandes des personnes": "person_search",
  Violations: "gpp_maybe",
};

/**
 * Recherche étendue : un onglet par famille (pages, risques, actions…) avec son compteur,
 * filtre par module, pages correspondantes puis objets avec leur chemin et l’extrait qui correspond.
 */
export async function ResultatsEtendus({
  recherche,
}: {
  recherche: Promise<ParamsRecherche>;
}) {
  const t = await getT();
  const params = await recherche;
  const q = un(params.q);
  const type = un(params.type) || "tout";
  const filtre = un(params.module);
  const lien = (p: { type?: string; module?: string }) => {
    const u = new URLSearchParams({ q });
    const ty = p.type ?? type;
    const mo = p.module ?? filtre;
    if (ty !== "tout") u.set("type", ty);
    if (mo) u.set("module", mo);
    return `/recherche?${u}`;
  };

  const champ = (
    <form
      role="search"
      action="/recherche"
      className="flex flex-wrap gap-space-sm"
    >
      <label className="flex h-12 min-w-0 flex-[1_1_28rem] items-center gap-space-sm rounded-lg border-2 border-primary-container bg-surface-container-lowest px-space-md">
        <Icon name="search" className="text-primary-container" />
        <input
          name="q"
          defaultValue={q}
          minLength={2}
          aria-label={t("Rechercher")}
          placeholder={t(
            "Rechercher une page, un risque, une preuve, un tiers…",
          )}
          className="min-w-0 flex-1 bg-transparent text-body-lg font-medium text-on-surface outline-hidden"
        />
      </label>
      <button
        type="submit"
        className="h-12 rounded-lg bg-primary-container px-space-xl text-label-md font-semibold text-on-primary transition-colors hover:bg-primary"
      >
        {t("Rechercher")}
      </button>
    </form>
  );

  if (termesDe(q).join("").length < 2)
    return (
      <PageBody className="gap-space-lg lg:px-space-3xl">
        {champ}
        <EmptyState
          icon="search"
          title={t("Saisissez au moins 2 caractères")}
          description={t(
            "Nom d’une page, référence (RSK-, ACT-, PRV-…) ou mots de l’intitulé.",
          )}
        />
      </PageBody>
    );

  const { pages, objets } = await rechercherTout(q);
  const modules = [
    ...new Set([...pages.map((p) => p.module), ...objets.map((o) => o.module)]),
  ].map((m) => ({
    libelle: m,
    n:
      pages.filter((p) => p.module === m).length +
      objets.filter((o) => o.module === m).length,
  }));
  const pagesF = filtre ? pages.filter((p) => p.module === filtre) : pages;
  const objetsF = filtre ? objets.filter((o) => o.module === filtre) : objets;
  const types = [...new Set(objetsF.map((o) => o.type))];
  const onglets = [
    {
      id: "tout",
      libelle: "Tout",
      icone: "apps",
      n: pagesF.length + objetsF.length,
    },
    { id: "pages", libelle: "Pages", icone: "web", n: pagesF.length },
    ...types.map((ty) => ({
      id: ty,
      libelle: ty,
      icone: ICONES[ty] ?? "category",
      n: objetsF.filter((o) => o.type === ty).length,
    })),
  ];
  const visibles =
    type === "tout"
      ? objetsF
      : type === "pages"
        ? []
        : objetsF.filter((o) => o.type === type);
  const montrerPages =
    (type === "tout" || type === "pages") && pagesF.length > 0;
  const termes = termesDe(q);
  const chemin = (c: string) =>
    c
      .split(" › ")
      .map((s) => t(s))
      .join(" › ");

  return (
    <PageBody className="gap-space-lg lg:px-space-3xl">
      {champ}
      <BarreOnglets label={t("Familles de résultats")}>
        {onglets.map((o) => {
          const actif = o.id === type;
          return (
            <Link
              key={o.id}
              href={lien({ type: o.id })}
              aria-current={actif ? "page" : undefined}
              className={classeOnglet(actif)}
            >
              <IconeOnglet nom={o.icone} actif={actif} />
              <span>{t(o.libelle)}</span>
              <PastilleOnglet actif={actif}>{String(o.n)}</PastilleOnglet>
            </Link>
          );
        })}
      </BarreOnglets>
      <div className="flex flex-col gap-space-lg lg:flex-row lg:items-start">
        <aside
          aria-label={t("Filtres")}
          className="flex shrink-0 flex-col gap-space-md rounded-xl border border-line bg-surface-container-lowest p-space-lg lg:w-64"
        >
          <p className="text-caption font-semibold tracking-wide text-on-surface-variant uppercase">
            {t("Module")}
          </p>
          <ul className="flex flex-col gap-0.5">
            <li>
              <Link
                href={lien({ module: "" })}
                aria-current={!filtre ? "true" : undefined}
                className={cn(
                  "flex items-center gap-space-xs rounded-lg px-space-sm py-1.5 text-body-sm",
                  !filtre
                    ? "bg-primary-fixed/50 font-semibold text-on-surface"
                    : "text-on-surface-variant hover:bg-surface-container-low",
                )}
              >
                <span className="flex-1">{t("Tous les modules")}</span>
                <span className="tabular">{pages.length + objets.length}</span>
              </Link>
            </li>
            {modules.map((m) => (
              <li key={m.libelle}>
                <Link
                  href={lien({ module: m.libelle, type: "tout" })}
                  aria-current={filtre === m.libelle ? "true" : undefined}
                  className={cn(
                    "flex items-center gap-space-xs rounded-lg px-space-sm py-1.5 text-body-sm",
                    filtre === m.libelle
                      ? "bg-primary-fixed/50 font-semibold text-on-surface"
                      : "text-on-surface-variant hover:bg-surface-container-low",
                  )}
                >
                  <span className="flex-1">{t(m.libelle)}</span>
                  <span className="tabular">{m.n}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="text-caption text-on-surface-variant">
            {t(
              "Seuls les modules de votre offre et de votre rôle sont interrogés.",
            )}
          </p>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col gap-space-md">
          <p className="text-body-sm text-on-surface-variant">
            {t("{n} résultats pour « {q} » : {p} pages, {o} objets", {
              n: pagesF.length + objetsF.length,
              q,
              p: pagesF.length,
              o: objetsF.length,
            })}
          </p>
          {!pagesF.length && !objetsF.length && (
            <EmptyState
              icon="search_off"
              title={t("Aucun résultat pour « {q} »", { q })}
              description={t(
                "Vérifiez l’orthographe ou cherchez par référence.",
              )}
            />
          )}
          {montrerPages && (
            <section
              aria-labelledby="pages-trouvees"
              className="flex flex-col gap-space-sm rounded-xl border border-line bg-surface-container-lowest p-space-lg"
            >
              <h2
                id="pages-trouvees"
                className="text-caption font-semibold tracking-wide text-on-surface-variant uppercase"
              >
                {t("Pages correspondantes")}
              </h2>
              <ul className="grid gap-space-sm sm:grid-cols-2 xl:grid-cols-3">
                {pagesF.map((p) => (
                  <li key={p.href}>
                    <Link
                      href={p.href}
                      className="flex items-center gap-space-sm rounded-lg border border-line px-space-md py-space-sm transition-colors hover:bg-surface-container-low"
                    >
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-container-low text-on-surface-variant">
                        <Icon name={p.icone} size="sm" />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-body-md font-semibold text-on-surface">
                          <Surligne texte={t(p.libelle)} termes={termes} />
                        </span>
                        <span className="block truncate text-body-sm text-on-surface-variant">
                          {p.module === p.libelle ? t("Page") : t(p.module)}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {visibles.length > 0 && (
            <ul
              aria-label={t("Objets trouvés")}
              className="flex flex-col divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface-container-lowest"
            >
              {visibles.map((o) => (
                <li key={`${o.type}-${o.reference}-${o.titre}`}>
                  <Link
                    href={o.href}
                    className="flex gap-space-md px-space-lg py-space-md transition-colors hover:bg-surface-container-low"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-container-low text-on-surface-variant">
                      <Icon name={o.icone} size="sm" />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="flex items-center gap-1 text-body-sm text-on-surface-variant">
                        {t(o.type)}
                        <Icon name="chevron_right" size="xs" />
                        {chemin(o.chemin)}
                      </span>
                      <span className="flex flex-wrap items-center gap-space-xs">
                        {o.reference && (
                          <span className="rounded bg-primary-fixed/60 px-1.5 font-mono text-mini font-semibold text-on-primary-fixed-variant tabular">
                            {o.reference}
                          </span>
                        )}
                        <span className="text-body-md font-semibold text-on-surface">
                          <Surligne texte={t(o.titre)} termes={termes} />
                        </span>
                      </span>
                      {o.detail && (
                        <span className="line-clamp-2 text-body-sm text-on-surface-variant">
                          <Surligne texte={t(o.detail)} termes={termes} />
                        </span>
                      )}
                    </span>
                    {o.statut && (
                      <span className="h-fit shrink-0 rounded bg-surface-container px-1.5 py-0.5 text-mini font-semibold text-on-surface-variant">
                        {t(o.statut)}
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {type !== "tout" &&
            type !== "pages" &&
            !visibles.length &&
            (pagesF.length > 0 || objetsF.length > 0) && (
              <EmptyState
                icon="search_off"
                title={t("Aucun résultat dans cet onglet")}
                description={t(
                  "Essayez « Tout » ou retirez le filtre de module.",
                )}
              />
            )}
        </div>
      </div>
    </PageBody>
  );
}
