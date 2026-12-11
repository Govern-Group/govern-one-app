"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { cn } from "@/lib/cn";
import type { Efficacite } from "@/lib/api/controle-interne-reel";
import { Anneau } from "@/features/gouvernance/anneau";
import { CARTE_G } from "@/features/gouvernance/elements-api";
import { useT } from "@/i18n/client";

export type Option = { value: string; label: string; description?: string; icone?: string };

export const TYPES: Option[] = [
  { value: "preventive", label: "Préventif", icone: "shield" },
  { value: "detective", label: "Détectif", icone: "search" },
  { value: "corrective", label: "Correctif", icone: "build" },
];
export const NATURES: Option[] = [
  { value: "manual", label: "Manuel" },
  { value: "semi-automated", label: "Semi-automatisé" },
  { value: "automated", label: "Automatisé" },
];
export const FREQUENCES: Option[] = [
  { value: "event", label: "À l’événement" },
  { value: "daily", label: "Quotidienne" },
  { value: "weekly", label: "Hebdomadaire" },
  { value: "monthly", label: "Mensuelle" },
  { value: "quarterly", label: "Trimestrielle" },
  { value: "semiannual", label: "Semestrielle" },
  { value: "annual", label: "Annuelle" },
];
export const GRAVITES: Option[] = [
  { value: "low", label: "Faible" },
  { value: "medium", label: "Modérée" },
  { value: "high", label: "Élevée" },
  { value: "critical", label: "Critique" },
];
export const SOURCES: Record<string, { libelle: string; icone: string }> = {
  test: { libelle: "Test", icone: "fact_check" },
  audit: { libelle: "Audit", icone: "travel_explore" },
  "self-assessment": { libelle: "Auto-évaluation", icone: "checklist" },
  incident: { libelle: "Incident", icone: "report" },
  inspection: { libelle: "Inspection", icone: "account_balance" },
};
export const libelle = (liste: Option[], v: string) => liste.find((x) => x.value === v)?.label ?? v;
export const optionsPersonnes = (personnes: { id: string; nom: string }[]) => [{ value: "", label: "Choisir" }, ...personnes.map((p) => ({ value: p.id, label: p.nom }))];
/** Date courte au format français, ou « – ». */
export const jourFr = (iso: string) => (iso ? new Date(iso).toLocaleDateString("fr-FR") : "–");

/** Efficacité : libellé et teintes (pastille, puce de contrôle dans la matrice). */
export const EFFICACITE: Record<Efficacite, { libelle: string; pastille: string; point: string; puce: string }> = {
  effective: { libelle: "Efficace", pastille: "bg-success-tint text-success", point: "bg-success", puce: "border-l-success bg-success-tint" },
  "partially-effective": { libelle: "Partiellement efficace", pastille: "bg-warning-tint text-warning", point: "bg-warning", puce: "border-l-warning bg-warning-tint" },
  ineffective: { libelle: "Inefficace", pastille: "bg-danger-tint text-danger", point: "bg-danger", puce: "border-l-danger bg-danger-tint" },
  untested: { libelle: "Non testé", pastille: "bg-surface-container-high text-on-surface-variant", point: "bg-outline-variant", puce: "border-l-outline-variant bg-surface-container-low" },
};

export function PastilleEfficacite({ v }: { v: Efficacite }) {
  const t = useT();
  const e = EFFICACITE[v];
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-label-sm font-semibold", e.pastille)}>
      <span className={cn("h-1.5 w-1.5 rounded-full", e.point)} />
      {t(e.libelle)}
    </span>
  );
}

/** Indicateur principal d’un onglet : anneau de pourcentage, titre et détail. */
export function CarteAnneau({ pct, titre, detail }: { pct: number | null; titre: string; detail: string }) {
  const t = useT();
  return (
    <div className={cn(CARTE_G, "flex items-center gap-space-md px-space-lg py-space-md")}>
      {pct === null ? (
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-4 border-surface-container-high text-body-sm font-bold text-on-surface-variant">–</span>
      ) : (
        <Anneau valeur={pct} className="h-16 w-16" libelleClassName="text-body-sm font-bold text-ink" />
      )}
      <div className="min-w-0">
        <p className="text-body-md font-semibold text-ink">{t(titre)}</p>
        <p className="text-body-sm text-on-surface-variant">{detail}</p>
      </div>
    </div>
  );
}

/** Champ de recherche des listes. */
export function Recherche({ valeur, changer, placeholder }: { valeur: string; changer: (v: string) => void; placeholder: string }) {
  const t = useT();
  return (
    <label className="flex h-9 w-full items-center gap-space-xs rounded-lg border border-line bg-surface-container-lowest px-space-sm text-body-sm text-on-surface-variant sm:w-64">
      <span className="material-symbols-outlined text-icon-sm">search</span>
      <input
        type="search"
        value={valeur}
        onChange={(e) => changer(e.target.value)}
        placeholder={t(placeholder)}
        aria-label={t(placeholder)}
        className="min-w-0 flex-1 bg-transparent text-ink outline-none"
      />
    </label>
  );
}

/** Choix de l’entité dans le bandeau : la page se relit avec `?entite=`. */
export function ChoixEntiteBandeau({ entites, entiteId }: { entites: { id: string; nom: string }[]; entiteId: string }) {
  const t = useT();
  const routeur = useRouter();
  const chemin = usePathname();
  const params = useSearchParams();
  const [enCours, demarrer] = useTransition();
  if (entites.length < 2) return null;
  return (
    <label className={cn("flex h-10 items-center gap-space-xs rounded-lg border border-line bg-surface-container-lowest px-space-sm text-body-sm font-semibold text-ink", enCours && "opacity-60")}>
      <span className="material-symbols-outlined text-icon-sm text-on-surface-variant">domain</span>
      <span className="sr-only">{t("Entité")}</span>
      <select
        value={entiteId}
        disabled={enCours}
        onChange={(e) => {
          const p = new URLSearchParams(params.toString());
          p.set("entite", e.target.value);
          demarrer(() => routeur.push(`${chemin}?${p.toString()}`));
        }}
        className="max-w-56 cursor-pointer bg-transparent outline-none"
      >
        {entites.map((e) => (
          <option key={e.id} value={e.id}>
            {e.nom}
          </option>
        ))}
      </select>
    </label>
  );
}
