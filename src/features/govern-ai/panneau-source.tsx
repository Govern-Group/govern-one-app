"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon, ToastButton } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { EspaceGovernAI, SourceOfficielle } from "@/types/govern-ai";
import { useLangue, useT } from "@/i18n/client";

const BOUTON =
  "flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg border border-line bg-surface-container-lowest px-space-sm text-caption font-semibold text-on-surface transition-colors hover:bg-surface-container-low";

/** Colonne droite : sources citées en onglets, texte officiel, objets rattachés et couverture réglementaire. */
export function PanneauSource({
  sources,
  citation,
  onCitation,
  onFermer,
  couverture,
}: {
  sources: SourceOfficielle[];
  citation: number;
  onCitation: (n: number) => void;
  onFermer: () => void;
  couverture: EspaceGovernAI["couverture"];
}) {
  const t = useT();
  const langue = useLangue();
  const [complet, setComplet] = useState(false);
  const source = sources.find((s) => s.citation === citation) ?? sources[0];
  if (!source) return null;
  const pct = couverture.pourcentage;
  const choisir = (n: number) => {
    setComplet(false);
    onCitation(n);
  };

  return (
    <aside aria-label={t("Sources citées")} className="flex w-full shrink-0 flex-col overflow-hidden rounded-xl border border-line bg-surface-container-lowest shadow-hairline xl:w-90">
      <div className="flex items-center gap-1 border-b border-line px-space-md py-space-xs">
        <span className="flex-1 text-mini font-semibold tracking-wider text-on-surface-variant uppercase">{t("Sources citées")}</span>
        <div role="tablist" aria-label={t("Sources citées")} className="flex gap-1">
          {sources.map((s) => (
            <button
              key={s.citation}
              type="button"
              role="tab"
              aria-selected={s.citation === source.citation}
              title={`${t(s.titre)} · ${t(s.article)}`}
              onClick={() => choisir(s.citation)}
              className={cn(
                "flex h-7 w-7 items-center justify-center rounded-md text-caption font-bold tabular transition-colors",
                s.citation === source.citation ? "bg-primary-container text-on-primary" : "bg-surface-container text-on-surface-variant hover:text-on-surface",
              )}
            >
              {s.citation}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onFermer}
          title={t("Masquer les sources")}
          aria-label={t("Masquer les sources")}
          className="ml-1 flex h-7 w-7 items-center justify-center rounded-md text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-on-surface"
        >
          <Icon name="right_panel_close" size="md" />
        </button>
      </div>

      <div role="tabpanel" className="flex min-h-0 flex-1 flex-col gap-space-md overflow-y-auto p-space-md">
        <div className="flex items-start gap-space-sm">
          <div aria-hidden="true" className="flex h-12 w-10 shrink-0 items-center justify-center rounded-lg bg-danger-tint text-danger">
            <Icon name="picture_as_pdf" size="lg" />
          </div>
          <div className="min-w-0">
            <p className="text-label-md font-bold text-on-surface">{t(source.titre)}</p>
            <p className="mt-0.5 text-caption text-on-surface-variant">{t(source.chapitre)}</p>
            <div className="mt-1.5 flex flex-wrap gap-1">
              <span className="inline-flex items-center gap-1 rounded-full bg-success-tint px-2 py-0.5 text-mini font-semibold text-success">
                <Icon name="verified" size="xs" />
                {t(source.badge)}
              </span>
            </div>
          </div>
        </div>

        <div>
          <p className="text-caption font-semibold text-on-surface">{t(source.article)}</p>
          <blockquote
            className={cn(
              "mt-space-xs rounded-r-lg border-l-3 border-primary-container bg-forest-tint/40 px-space-md py-space-sm text-body-sm leading-relaxed text-on-surface",
              !complet && "line-clamp-5",
            )}
          >
            {t(source.extrait)}
          </blockquote>
          <button
            type="button"
            onClick={() => setComplet((c) => !c)}
            className="mt-1 inline-flex items-center gap-0.5 text-caption font-semibold text-primary-container hover:text-primary"
            aria-expanded={complet}
          >
            {complet ? t("Réduire l’extrait") : t("Lire l’extrait entier")}
            <Icon name={complet ? "expand_less" : "expand_more"} size="sm" />
          </button>
          <p className="mt-1 text-mini text-on-surface-variant tabular">
            {t(source.reference)} · {t(source.journal)}
          </p>
        </div>

        <dl className="grid grid-cols-3 gap-1.5">
          {[
            [t("Statut"), t(source.statut)],
            [t("Force"), t(source.force)],
            [t("Revue juridique"), t(source.revue)],
          ].map(([l, v]) => (
            <div key={l} className="min-w-0 rounded-lg bg-surface-container-low px-space-sm py-1.5">
              <dt className="text-mini text-on-surface-variant">{l}</dt>
              <dd className="mt-0.5 text-caption font-semibold text-on-surface tabular">{v}</dd>
            </div>
          ))}
        </dl>

        <div>
          <p className="mb-1 text-mini font-semibold tracking-wider text-on-surface-variant uppercase">{t("Rattaché dans Govern One")}</p>
          <ul className="divide-y divide-surface-container">
            {source.objets.map((o) => {
              const risque = o.ton === "error";
              return (
                <li key={o.code}>
                  <Link href={o.href} className="flex items-center gap-space-sm rounded-md px-1 py-2 transition-colors hover:bg-surface-container-low">
                    <Icon name={o.icone} size="sm" className={risque ? "text-danger" : "text-primary-container"} />
                    <span className="w-28 shrink-0 truncate text-caption text-on-surface-variant">{t(o.type)}</span>
                    <span className="min-w-0 flex-1 truncate font-mono text-caption font-semibold text-on-surface">{t(o.code)}</span>
                    <Icon name="chevron_right" size="sm" className="text-on-surface-variant" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex gap-1.5">
            <ToastButton toast={t("Contrôle créé en brouillon")} toastDescription={t("Le contrôle a été ajouté à la matrice risques-contrôles, en attente de validation.")} className={BOUTON}>
              <Icon name="add_task" size="sm" />
              {t("Créer un contrôle")}
            </ToastButton>
            <ToastButton toast={t("Règle générée")} toastDescription={t("Proposition de règle de conformité soumise à la revue du RCCI.")} className={BOUTON}>
              <Icon name="auto_fix_high" size="sm" />
              {t("Générer une règle")}
            </ToastButton>
          </div>
          <ToastButton
            toast={t("Ouverture du texte intégral")}
            toastDescription={t("{titre} · {pages} pages, version certifiée.", { titre: source.titre, pages: source.pages })}
            toastTone="info"
            className="inline-flex items-center gap-1 self-start text-caption font-semibold text-primary-container hover:text-primary"
          >
            <Icon name="open_in_new" size="sm" />
            {t("Texte intégral (PDF, {pages} pages)", { pages: source.pages })}
          </ToastButton>
        </div>
      </div>

      <div className="flex items-center gap-space-sm border-t border-line bg-surface-container-low px-space-md py-space-sm">
        <svg className="h-11 w-11 shrink-0 -rotate-90" viewBox="0 0 36 36" role="img" aria-label={t("{v1}% de conformité", { v1: Math.round(pct) })}>
          <circle cx="18" cy="18" r="15.9155" fill="none" strokeWidth="4" className="stroke-forest-tint" />
          <circle cx="18" cy="18" r="15.9155" fill="none" strokeWidth="4" strokeLinecap="round" strokeDasharray={`${pct} 100`} className="stroke-primary-container" />
        </svg>
        <div className="min-w-0">
          <p className="text-caption font-semibold text-on-surface">
            <span className="text-forest-darker tabular">{pct.toLocaleString(langue === "en" ? "en-GB" : "fr-FR")} %</span> · {t(couverture.libelle)}
          </p>
          <p className="truncate text-mini text-on-surface-variant tabular" title={`${t(couverture.titre)} · ${t(couverture.detail)}`}>
            {t(couverture.titre)} · {t(couverture.detail)}
          </p>
        </div>
      </div>
    </aside>
  );
}
