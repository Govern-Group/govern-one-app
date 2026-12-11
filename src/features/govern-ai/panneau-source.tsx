"use client";

import Link from "next/link";
import { Icon, ToastButton } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { EspaceGovernAI, SourceOfficielle } from "@/types/govern-ai";
import { useT } from "@/i18n/client";

const CARTE = "rounded-xl border border-line bg-surface-container-lowest shadow-hairline";
const BOUTON =
  "flex h-9 items-center justify-center gap-1.5 rounded-lg border border-line bg-surface-container-lowest px-space-sm text-caption font-semibold text-on-surface transition-colors hover:bg-surface-container-low";

/** Colonne droite : source officielle de la citation sélectionnée et couverture réglementaire. */
export function PanneauSource({ source, couverture }: { source: SourceOfficielle; couverture: EspaceGovernAI["couverture"] }) {
  const t = useT();
  const pct = couverture.pourcentage;
  return (
    <aside aria-label={t("Source citée")} className="flex w-full shrink-0 flex-col gap-space-md xl:sticky xl:top-4 xl:w-80">
      <div className={CARTE}>
        <div className="flex items-center gap-2 border-b border-line px-space-lg py-space-sm">
          <span className="rounded-lg bg-secondary-fixed px-1.5 py-0.5 text-caption font-bold text-forest-darker tabular">[{source.citation}]</span>
          <span className="text-label-sm font-semibold text-on-surface">{t("Source officielle")}</span>
        </div>
        <div className="flex flex-col gap-space-md p-space-lg">
          <div className="flex items-start gap-space-sm">
            <div aria-hidden="true" className="flex h-12 w-10 shrink-0 items-center justify-center rounded-lg bg-danger-tint text-danger">
              <Icon name="picture_as_pdf" size="lg" />
            </div>
            <div className="min-w-0">
              <p className="text-label-md font-semibold text-on-surface">{t(source.titre)}</p>
              <p className="mt-0.5 text-caption text-on-surface-variant">{t(source.chapitre)}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-forest-tint px-2 py-0.5 text-caption font-semibold text-primary-container">
              <Icon name="verified" size="xs" />
              {t(source.badge)}
            </span>
            <span className="rounded-full border border-line px-2 py-0.5 text-caption text-on-surface">{t(source.article)}</span>
          </div>
          <blockquote className="rounded-xl bg-canvas p-space-md text-body-sm leading-relaxed text-on-surface">{t(source.extrait)}</blockquote>
          <p className="text-caption text-on-surface-variant tabular">
            {source.reference} · {t(source.journal)}
          </p>
        </div>
      </div>

      <dl className={cn(CARTE, "grid grid-cols-3 gap-space-sm p-space-lg")}>
        <div>
          <dt className="text-caption text-on-surface-variant">{t("Statut")}</dt>
          <dd className="mt-0.5 text-label-sm font-semibold text-primary-container">{t(source.statut)}</dd>
        </div>
        <div>
          <dt className="text-caption text-on-surface-variant">{t("Force")}</dt>
          <dd className="mt-0.5 text-label-sm font-semibold text-on-surface">{t(source.force)}</dd>
        </div>
        <div>
          <dt className="text-caption text-on-surface-variant">{t("Revue juridique")}</dt>
          <dd className="mt-0.5 text-label-sm font-semibold text-on-surface tabular">{t(source.revue)}</dd>
        </div>
      </dl>

      <div className={cn(CARTE, "flex flex-col gap-space-sm p-space-lg")}>
        <p className="text-label-sm font-semibold text-on-surface">{t("Objets rattachés dans Govern One")}</p>
        {source.objets.map((o) => {
          const risque = o.ton === "error";
          return (
            <Link key={o.code} href={o.href} className="flex items-center gap-space-sm rounded-lg border border-line px-space-sm py-2 transition-colors hover:bg-surface-container-low">
              <span aria-hidden="true" className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg", risque ? "bg-danger-tint text-danger" : "bg-forest-tint text-primary-container")}>
                <Icon name={o.icone} size="sm" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-caption text-on-surface-variant">{t(o.type)}</span>
                <span className="block truncate font-mono text-caption font-semibold text-on-surface">{o.code}</span>
              </span>
              <Icon name="chevron_right" size="sm" className="text-on-surface-variant" />
            </Link>
          );
        })}
        <div className="mt-1 grid grid-cols-2 gap-2">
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
          toastDescription={t("{titre} · {pages} pages, version certifiée.", {
            titre: source.titre,
            pages: source.pages,
          })}
          toastTone="info"
          className="inline-flex items-center gap-1 self-start text-caption font-semibold text-primary-container hover:text-primary"
        >
          <Icon name="open_in_new" size="sm" />
          {t("Texte intégral (PDF, {pages} pages)", { pages: source.pages })}
        </ToastButton>
      </div>

      <div className={cn(CARTE, "flex items-center gap-space-md p-space-lg")}>
        <svg className="h-14 w-14 shrink-0 -rotate-90" viewBox="0 0 36 36" role="img" aria-label={t("{v1}% de conformité", { v1: Math.round(pct) })}>
          <circle cx="18" cy="18" r="15.9155" fill="none" strokeWidth="4" className="stroke-forest-tint" />
          <circle cx="18" cy="18" r="15.9155" fill="none" strokeWidth="4" strokeLinecap="round" strokeDasharray={`${pct} 100`} className="stroke-primary-container" />
        </svg>
        <div className="min-w-0">
          <p className="text-headline-sm font-bold text-forest-darker tabular">{pct.toLocaleString("fr-FR")} %</p>
          <p className="text-caption text-on-surface-variant">
            {t(couverture.titre)} · {t(couverture.libelle)}
          </p>
          <p className="text-caption text-on-surface-variant tabular">{t(couverture.detail)}</p>
        </div>
      </div>
    </aside>
  );
}
