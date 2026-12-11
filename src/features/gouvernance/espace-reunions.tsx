"use client";

import { useMemo, useState } from "react";
import { ToastButton } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { EspaceReunions, FiltreInstance, Seance, StatutSeance } from "@/types/gouvernance";
import { DetailSeance } from "./detail-seance";
import { useT } from "@/i18n/client";

const STATUTS: Record<StatutSeance, { libelle: string; icone?: string; classes: string; iconeClasses?: string }> = {
  "en-cours": { libelle: "En cours de séance", classes: "bg-secondary-fixed text-on-secondary-fixed-variant" },
  "pv-scelle": { libelle: "Clôturée & PV Scellé", icone: "verified", classes: "bg-surface-container text-on-surface-variant", iconeClasses: "text-primary-container" },
  "pv-signe": { libelle: "Clôturée & PV Signé", icone: "check_circle", classes: "bg-surface-container text-on-surface-variant", iconeClasses: "text-primary-container" },
  programmee: { libelle: "Programmée", icone: "schedule", classes: "bg-surface-container-high text-on-surface" },
};

function normaliser(texte: string) {
  return texte
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

function correspond(seance: Seance, recherche: string) {
  if (!recherche) return true;
  const corpus = [seance.titre, seance.reference, seance.lieu, seance.nature, ...seance.points.map((p) => p.titre), ...seance.points.flatMap((p) => p.pieces.map((f) => f.nom))].join(" ");
  return normaliser(corpus).includes(normaliser(recherche));
}

function CarteSeance({ seance, active, onSelect }: { seance: Seance; active: boolean; onSelect: () => void }) {
  const t = useT();
  const statut = STATUTS[seance.statut];
  const plusieursLignes = seance.lignesCarte.length > 1;
  return (
    <div
      role="listitem"
      tabIndex={0}
      aria-current={active ? "true" : undefined}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect();
        }
      }}
      className={cn("relative cursor-pointer rounded-lg bg-surface-container-lowest p-space-md shadow-xs transition-all hover:bg-surface-container-low", active && "pl-4")}
    >
      {active && <div className="absolute top-0 bottom-0 left-0 w-1.5 rounded-l bg-primary-container" />}
      <div className="mb-1.5 flex items-center justify-between gap-space-xs">
        <span className={cn("inline-flex items-center gap-1 rounded px-2 py-0.5 text-mini font-semibold", statut.classes)}>
          {statut.icone ? (
            <span className={cn("material-symbols-outlined text-icon-xs", statut.iconeClasses)}>{statut.icone}</span>
          ) : (
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-secondary" />
          )}
          {t(statut.libelle)}
        </span>
        <span className={cn("font-caption text-caption text-on-surface-variant", seance.statut === "en-cours" && "font-medium")}>{seance.dateCourte}</span>
      </div>
      <h3 className={cn("mb-1 font-headline-sm leading-tight font-semibold", active ? "text-medium text-primary" : "text-regular text-on-surface")}>{t(seance.titre)}</h3>
      <div className={cn("text-body-sm text-on-surface-variant", plusieursLignes ? "mb-2.5 flex flex-col gap-1" : "mb-2")}>
        {seance.lignesCarte.map((l) => (
          <div key={l.texte} className="flex items-center gap-1.5">
            <span className="material-symbols-outlined text-icon-sm text-on-surface-variant">{l.icone}</span>
            <span className="truncate">{t(l.texte)}</span>
          </div>
        ))}
      </div>
      {seance.piedEnBandeau ? (
        <div className="flex items-center justify-between rounded bg-surface-container-low/60 px-2 py-1.5 pt-2">
          <span className="flex items-center gap-1 text-caption font-semibold text-secondary">
            <span className="material-symbols-outlined text-icon-xs">group</span>
            {seance.piedCarte.gauche}
          </span>
          <span className="text-caption font-medium text-on-surface-variant">{seance.piedCarte.droite}</span>
        </div>
      ) : (
        <div className="flex items-center justify-between text-caption text-on-surface-variant">
          <span>{seance.piedCarte.gauche}</span>
          <span className={cn("flex items-center gap-0.5 font-medium", seance.piedCarte.droiteMiseEnAvant && "text-secondary")}>
            {seance.piedCarte.droiteIcone && <span className="material-symbols-outlined text-icon-xs">{seance.piedCarte.droiteIcone}</span>}
            {seance.piedCarte.droite}
          </span>
        </div>
      )}
    </div>
  );
}

/** Liste filtrable des séances (colonne gauche) et séance ouverte (colonne droite). */
export function EspaceReunionsClient({ espace }: { espace: EspaceReunions }) {
  const t = useT();
  const [filtre, setFiltre] = useState<FiltreInstance["id"]>("toutes");
  const [recherche, setRecherche] = useState("");
  const [activeId, setActiveId] = useState(espace.seanceActiveId);

  const visibles = useMemo(() => espace.seances.filter((s) => (filtre === "toutes" || s.instance === filtre) && correspond(s, recherche.trim())), [espace.seances, filtre, recherche]);
  const active = espace.seances.find((s) => s.id === activeId) ?? espace.seances[0];

  return (
    <div className="grid grid-cols-1 items-start gap-space-xl lg:grid-cols-12">
      <div className="flex flex-col gap-space-xl lg:col-span-4">
        <div className="flex flex-col gap-space-sm rounded-lg bg-surface-container-lowest p-space-xl shadow-xs">
          <div className="relative">
            <span className="material-symbols-outlined absolute top-1/2 left-space-md -translate-y-1/2 text-icon-md text-on-surface-variant">search</span>
            <input
              className="h-9 w-full rounded-lg bg-surface-container-low pr-space-md pl-9 text-body-sm text-on-surface transition-all placeholder:text-on-surface-variant focus:bg-surface-container focus:outline-hidden"
              placeholder={t("Filtrer les séances, PVs, ordres du jour...")}
              type="text"
              aria-label={t("Filtrer les séances")}
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1" role="group" aria-label={t("Filtrer par instance")}>
            {espace.filtres.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={filtre === f.id}
                onClick={() => setFiltre(f.id)}
                className={cn(
                  "shrink-0 rounded px-2.5 py-1 text-caption",
                  filtre === f.id ? "bg-primary-container font-semibold text-on-primary" : "bg-surface-container-low font-medium text-on-surface-variant hover:text-on-surface",
                )}
              >
                {t(f.libelle)}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-space-sm" role="list">
          {visibles.map((s) => (
            <CarteSeance key={s.id} seance={s} active={s.id === active.id} onSelect={() => setActiveId(s.id)} />
          ))}
          {visibles.length === 0 && (
            <div className="rounded-lg bg-surface-container-lowest p-space-md text-center text-body-sm text-on-surface-variant shadow-xs">{t("Aucune séance ne correspond aux filtres.")}</div>
          )}
        </div>

        <div className="flex flex-col gap-1.5 rounded-lg bg-surface-container-low p-space-xl">
          <div className="flex items-center gap-space-xs font-label-md text-label-sm font-semibold text-primary">
            <span className="material-symbols-outlined text-icon-sm">balance</span>
            <span>{t(espace.registre.titre)}</span>
          </div>
          <p className="font-caption text-caption leading-relaxed text-on-surface-variant">{t(espace.registre.texte)}</p>
        </div>
      </div>

      <div className="flex flex-col gap-space-xl lg:col-span-8">
        <DetailSeance key={active.id} seance={active} />
        <div className="flex flex-col justify-between gap-space-sm rounded-lg bg-surface-container-lowest p-space-xl font-caption text-caption text-on-surface-variant shadow-xs md:flex-row md:items-center">
          <div className="flex flex-wrap items-center gap-space-md">
            <div className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-icon-sm text-primary">verified_user</span>
              <span>{active.conformite}</span>
            </div>
            <div className="flex items-center gap-1 font-mono text-mini text-on-surface">
              <span>{t("SHA-256 :")}</span>
              <span className="max-w-45 truncate rounded bg-surface-container px-1">{active.empreinte}</span>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-space-sm">
            <span className="h-2 w-2 rounded-full bg-secondary" />
            <span>{t("Dernière synchronisation serveur : {synchronisation}", { synchronisation: active.synchronisation })}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Actions d'en-tête de l'écran Réunions. */
export function ActionsReunions() {
  const t = useT();
  return (
    <div className="flex shrink-0 items-center gap-space-sm">
      <ToastButton
        toast={t("Calendrier annuel consolidé")}
        toastDescription={t("Export du calendrier 2025 des instances en cours de génération.")}
        toastTone="info"
        className="flex h-9 items-center gap-space-xs rounded-lg bg-surface-container-lowest px-space-md font-label-md text-label-sm font-medium text-on-surface shadow-xs transition-colors hover:bg-surface-container-low"
      >
        <span className="material-symbols-outlined text-icon-md text-on-surface-variant">calendar_month</span>
        <span>{t("Calendrier annuel consolidé")}</span>
      </ToastButton>
      <ToastButton
        toast={t("Réunion planifiée")}
        toastDescription={t("Le brouillon de convocation a été créé dans le calendrier des instances.")}
        className="flex h-9 items-center gap-space-xs rounded-lg bg-primary-container px-space-md font-label-md text-label-sm font-medium text-on-primary shadow-xs transition-colors hover:bg-primary"
      >
        <span className="material-symbols-outlined text-icon-md">add_circle</span>
        <span>{t("Planifier une réunion")}</span>
      </ToastButton>
    </div>
  );
}
