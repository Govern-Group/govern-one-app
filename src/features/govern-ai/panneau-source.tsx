"use client";

import Link from "next/link";
import { Icon, ToastButton } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { EspaceGovernAI, SourceOfficielle } from "@/types/govern-ai";

const SOUS_TITRE = "text-caption font-semibold tracking-wider text-outline uppercase";
const ATTRIBUT = "flex items-center justify-between rounded bg-surface-container-low p-space-xs";

/** Colonne droite : source officielle de la citation sélectionnée et couverture réglementaire. */
export function PanneauSource({ source, couverture }: { source: SourceOfficielle; couverture: EspaceGovernAI["couverture"] }) {
  return (
    <aside className="flex flex-col gap-space-xl xl:col-span-4">
      <div className="rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
        <div className="flex items-center justify-between pb-space-sm">
          <div className="flex items-center gap-2">
            <Icon name="menu_book" size="lg" className="text-secondary" />
            <span className="text-headline-sm font-bold text-primary">Source Officielle &amp; Extrait</span>
          </div>
          <span className="rounded-full bg-secondary px-2 py-0.5 text-caption font-bold text-on-secondary">Citation [{source.citation}]</span>
        </div>
        <div className="mt-space-xs space-y-1 rounded-lg bg-surface-container-low p-space-sm">
          <div className="flex items-center justify-between">
            <span className="text-label-sm font-bold text-primary">{source.titre}</span>
            <span className="rounded bg-surface-container px-1.5 py-0.5 text-tiny font-bold text-on-surface-variant">{source.badge}</span>
          </div>
          <p className="text-caption text-on-surface-variant">{source.chapitre}</p>
          <div className="text-caption font-semibold text-secondary">{source.article}</div>
        </div>
        <div className="relative my-space-md rounded-xl bg-surface-container p-space-md text-on-surface shadow-xs">
          <span className="absolute top-2 left-2 font-serif text-display leading-none text-outline opacity-30">“</span>
          <p className="relative z-10 pl-space-md font-serif text-body-md leading-relaxed text-primary italic">{source.extrait}</p>
          <div className="mt-space-sm flex items-center justify-between pt-space-sm text-caption text-outline">
            <span>{source.journal}</span>
            <span>{source.reference}</span>
          </div>
        </div>
        <div className="space-y-space-sm">
          <span className={SOUS_TITRE}>Attributs Prudentiels &amp; Traçabilité</span>
          <div className="grid grid-cols-1 gap-2 text-body-sm">
            <div className={ATTRIBUT}>
              <span className="text-on-surface-variant">Statut réglementaire</span>
              <span className="flex items-center gap-1 font-semibold text-secondary">
                <span className="h-2 w-2 rounded-full bg-secondary" />
                {source.statut}
              </span>
            </div>
            <div className={ATTRIBUT}>
              <span className="text-on-surface-variant">Force d&apos;application</span>
              <span className="rounded bg-error-container px-1.5 py-0.5 text-caption font-semibold text-on-error-container uppercase">{source.force}</span>
            </div>
            <div className={ATTRIBUT}>
              <span className="text-on-surface-variant">Dernière revue juridique</span>
              <span className="font-medium text-on-surface">{source.revue}</span>
            </div>
          </div>
        </div>
        <div className="mt-space-md space-y-space-xs">
          <span className={SOUS_TITRE}>Objets rattachés dans Govern One</span>
          {source.objets.map((o) => (
            <Link
              key={o.code}
              href={o.href}
              className="flex items-center justify-between rounded-lg bg-surface-container-low p-space-sm transition-colors hover:bg-surface-container"
            >
              <div className="flex items-center gap-2">
                <Icon name={o.icone} size="sm" className={o.ton === "error" ? "text-error" : "text-secondary"} />
                <span className="text-body-sm font-semibold text-on-surface">{o.type}</span>
              </div>
              <code
                className={cn(
                  "rounded bg-surface-container-highest px-2 py-0.5 font-mono text-caption font-bold",
                  o.ton === "error" ? "text-error" : "text-primary",
                )}
              >
                {o.code}
              </code>
            </Link>
          ))}
        </div>
        <div className="mt-space-md flex flex-col gap-2">
          <ToastButton
            toast="Ouverture du texte intégral"
            toastDescription={`${source.titre} — ${source.pages} pages, version certifiée.`}
            toastTone="info"
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-surface-container px-space-md py-2 text-label-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
          >
            <Icon name="picture_as_pdf" size="sm" />
            <span>Consulter le texte intégral (PDF {source.pages}p)</span>
          </ToastButton>
          <div className="grid grid-cols-2 gap-2">
            <ToastButton
              toast="Contrôle créé en brouillon"
              toastDescription="Le contrôle a été ajouté à la matrice risques-contrôles, en attente de validation."
              className="flex items-center justify-center gap-1.5 rounded-lg bg-primary-container px-space-sm py-2 text-label-sm font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary"
            >
              <Icon name="add_moderator" size="sm" />
              <span>Créer contrôle</span>
            </ToastButton>
            <ToastButton
              toast="Règle générée"
              toastDescription="Proposition de règle de conformité soumise à la revue du RCCI."
              className="flex items-center justify-center gap-1.5 rounded-lg bg-surface-container-low px-space-sm py-2 text-label-sm font-medium text-on-surface transition-colors hover:bg-surface-container"
            >
              <Icon name="auto_fix_high" size="sm" />
              <span>Générer règle</span>
            </ToastButton>
          </div>
        </div>
      </div>
      <div className="rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
        <div className="flex items-center justify-between pb-space-xs">
          <span className="text-label-sm font-semibold text-on-surface">{couverture.titre}</span>
          <span className="text-caption font-bold text-secondary tabular">{couverture.pourcentage}%</span>
        </div>
        <div className="flex items-center gap-space-md pt-space-xs">
          <svg className="h-14 w-14 shrink-0 text-secondary" viewBox="0 0 36 36" role="img" aria-label={`${Math.round(couverture.pourcentage)}% de conformité`}>
            <path
              className="text-surface-container"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              stroke="currentColor"
              strokeWidth="3.5"
            />
            <path
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              stroke="currentColor"
              strokeDasharray={`${Math.floor(couverture.pourcentage)}, 100`}
              strokeLinecap="round"
              strokeWidth="3.5"
            />
            <text className="fill-current font-sans text-nano font-bold" textAnchor="middle" x="18" y="20.5">
              {Math.floor(couverture.pourcentage)}%
            </text>
          </svg>
          <div className="flex flex-col">
            <span className="text-body-sm font-medium text-on-surface">{couverture.libelle}</span>
            <span className="text-caption text-outline">{couverture.detail}</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
