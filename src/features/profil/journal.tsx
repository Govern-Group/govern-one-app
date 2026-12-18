"use client";

import { useState } from "react";
import { Icon, Pagination } from "@/components/ui";
import type { CategorieJournal, JourJournal, JournalProfil, OperationJournal } from "@/lib/api/profil-reel";

const PAR_PAGE = 10;
import { CATEGORIES, ORDRE } from "./journal-categories";
import { cn } from "@/lib/cn";
import { useLangue, useT } from "@/i18n/client";

/** Titre traduit d’une opération : phrase seule, ou acte suivi de l’objet. */
export function TitreOperation({ op }: { op: OperationJournal }) {
  const t = useT();
  return (
    <>
      {t(op.titre)}
      {op.objet && ` — ${t(op.objet).toLowerCase()}`}
    </>
  );
}

/** Journal personnel : filtres par catégorie, opérations groupées par jour, résumé sur 7 jours. */
export function JournalActivite({ journal }: { journal: JournalProfil }) {
  const t = useT();
  const langue = useLangue();
  const dateLongue = (cle: string) => new Intl.DateTimeFormat(langue === "en" ? "en-GB" : "fr-FR", { weekday: "long", day: "numeric", month: "long" }).format(new Date(`${cle}T12:00:00`));
  const [filtre, setFiltre] = useState<CategorieJournal | "tout">("tout");
  const [page, setPage] = useState(1);
  const toutes = journal.jours.flatMap((j) => j.operations);
  const compte = (c: CategorieJournal | "tout") => toutes.filter((o) => c === "tout" || o.categorie === c).reduce((n, o) => n + o.nombre, 0);
  // Pagination par opérations (un regroupement « ×3 » compte pour une ligne), puis regroupement par jour.
  const lignes = journal.jours.flatMap((j) => j.operations.filter((o) => filtre === "tout" || o.categorie === filtre).map((op) => ({ jour: j, op })));
  const pages = Math.max(1, Math.ceil(lignes.length / PAR_PAGE));
  const courante = Math.min(page, pages);
  const jours = lignes.slice((courante - 1) * PAR_PAGE, courante * PAR_PAGE).reduce<(JourJournal & { operations: OperationJournal[] })[]>((acc, { jour, op }) => {
    const dernier = acc.at(-1);
    if (dernier && dernier.cle === jour.cle) dernier.operations.push(op);
    else acc.push({ ...jour, operations: [op] });
    return acc;
  }, []);
  const presentes = ORDRE.filter((c) => compte(c) > 0);

  return (
    <div className="flex flex-wrap items-start gap-space-xl">
      <section className="flex min-w-0 flex-[999_1_34rem] flex-col gap-space-lg rounded-full border border-line bg-surface-container-lowest p-space-xl shadow-hairline">
        <div className="flex flex-wrap items-end justify-between gap-space-md">
          <div>
            <h2 className="text-headline-sm font-bold text-primary">{t("Journal de mes opérations")}</h2>
            <p className="mt-0.5 text-body-sm text-on-surface-variant">{t("Extrait du journal d’audit chaîné : chaque entrée est scellée et ne peut pas être modifiée.")}</p>
          </div>
          {journal.chaine.continue ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-success-tint px-space-sm py-1 text-body-sm font-semibold text-success" title={t("Vérifiée sur les {n} dernières entrées lues", { n: journal.chaine.entrees })}>
              <Icon name="link" size="sm" />
              {t("Chaîne continue")}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-danger-tint px-space-sm py-1 text-body-sm font-semibold text-danger">
              <Icon name="link_off" size="sm" />
              {t("Rupture de chaîne détectée")}
            </span>
          )}
        </div>

        {toutes.length > 0 && (
          <div role="group" aria-label={t("Filtrer le journal")} className="flex flex-wrap gap-space-xs">
            {(["tout", ...presentes] as const).map((c) => {
              const actif = filtre === c;
              return (
                <button
                  key={c}
                  type="button"
                  aria-pressed={actif}
                  onClick={() => {
                    setFiltre(c);
                    setPage(1);
                  }}
                  className={cn(
                    "inline-flex h-9 items-center gap-1.5 rounded-full border px-space-md text-body-sm font-semibold transition-colors",
                    actif ? "border-primary bg-primary text-on-primary" : "border-line bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-low",
                  )}
                >
                  {c === "tout" ? t("Tout") : t(CATEGORIES[c].filtre)}
                  <span className="text-caption opacity-75 tabular">{compte(c)}</span>
                </button>
              );
            })}
          </div>
        )}

        {jours.length === 0 ? (
          <p className="text-body-sm text-on-surface-variant">{t("Aucune opération récente.")}</p>
        ) : (
          jours.map((j) => (
            <div key={j.cle} className="flex flex-col">
              <div className="mb-space-xs flex items-center gap-space-sm">
                <span className="text-body-sm font-bold text-primary">{t(j.titre)}</span>
                <span className="text-body-sm text-outline">{dateLongue(j.cle)}</span>
                <span aria-hidden className="h-px flex-1 bg-surface-container" />
              </div>
              <ul className="flex flex-col">
                {j.operations.map((op, k) => {
                  const c = CATEGORIES[op.categorie];
                  return (
                    <li key={k} className={cn("flex items-start gap-space-md rounded-xl p-space-sm", op.categorie === "refus" && "bg-danger-tint")}>
                      <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-xl", c.tuile)}>
                        <Icon name={c.icone} size="sm" />
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="flex flex-wrap items-center gap-space-xs">
                          <span className={cn("text-body-sm font-semibold", op.categorie === "refus" ? "text-danger" : "text-on-surface")}>
                            <TitreOperation op={op} />
                          </span>
                          {op.nombre > 1 && <span className="rounded-full bg-surface-container px-1.5 py-0.5 text-caption font-bold text-on-surface-variant tabular">{`×${op.nombre}`}</span>}
                        </span>
                        {op.detail && <span className="truncate text-body-sm text-on-surface-variant">{t(op.detail)}</span>}
                        <span className="flex items-center gap-space-xs text-caption text-outline">
                          <span className={cn("rounded px-1.5 py-0.5 font-semibold", c.tuile)}>{t(c.libelle)}</span>
                          {op.empreinte && <span className="font-mono tabular" title={t("Empreinte de l’entrée dans la chaîne")}>{`#${op.empreinte}`}</span>}
                        </span>
                      </span>
                      <span className="shrink-0 pt-0.5 text-body-sm text-on-surface-variant tabular">{op.heure}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))
        )}
        {pages > 1 && (
          <div className="flex flex-wrap items-center justify-between gap-space-md border-t border-line pt-space-md">
            <span className="text-body-sm text-on-surface-variant tabular">
              {t("Page {page} sur {pages}", { page: courante, pages })}
            </span>
            <Pagination key={filtre} total={pages} onChange={setPage} />
          </div>
        )}
      </section>

      <aside className="flex min-w-0 flex-[1_1_18rem] flex-col gap-space-xl">
        <section className="flex flex-col gap-space-md rounded-full bg-primary p-space-xl text-on-primary">
          <span className="text-caption font-bold tracking-wider text-primary-fixed-dim uppercase">{t("7 derniers jours")}</span>
          <div className="grid grid-cols-2 gap-space-md">
            <div className="flex flex-col">
              <span className="text-headline-md font-bold tabular">{journal.semaine.total}</span>
              <span className="text-body-sm text-primary-fixed-dim">{t("opérations")}</span>
            </div>
            <div className="flex flex-col">
              <span className={cn("text-headline-md font-bold tabular", journal.semaine.refus > 0 && "text-warning-line")}>{journal.semaine.refus}</span>
              <span className="text-body-sm text-primary-fixed-dim">{t("accès refusés")}</span>
            </div>
          </div>
        </section>

        {journal.semaine.total > 0 && (
          <section className="flex flex-col gap-space-md rounded-full border border-line bg-surface-container-lowest p-space-xl shadow-hairline">
            <h3 className="text-body-md font-bold text-primary">{t("Répartition")}</h3>
            {ORDRE.filter((c) => journal.semaine[c] > 0).map((c) => (
              <div key={c} className="flex flex-col gap-1">
                <span className="flex justify-between text-body-sm">
                  <span className="font-semibold text-on-surface">{t(CATEGORIES[c].filtre)}</span>
                  <span className="text-on-surface-variant tabular">{journal.semaine[c]}</span>
                </span>
                <span aria-hidden className="block h-1.5 overflow-hidden rounded-full bg-surface-container">
                  <span className={cn("block h-full rounded-full", CATEGORIES[c].barre)} style={{ width: `${(journal.semaine[c] / journal.semaine.total) * 100}%` }} />
                </span>
              </div>
            ))}
          </section>
        )}

        <section className="flex flex-col gap-space-sm rounded-full border border-line bg-surface-container-lowest p-space-xl shadow-hairline">
          <h3 className="text-body-md font-bold text-primary">{t("Un doute sur une opération ?")}</h3>
          <p className="text-body-sm text-on-surface-variant">
            {t("Si vous ne reconnaissez pas une opération, fermez vos autres sessions dans l’onglet Sécurité et prévenez votre administrateur.")}
          </p>
          <a href="#securite" className="flex items-center gap-1 text-body-sm font-semibold text-secondary hover:text-primary">
            {t("Aller à la sécurité")}
            <Icon name="arrow_forward" size="sm" />
          </a>
        </section>
      </aside>
    </div>
  );
}
