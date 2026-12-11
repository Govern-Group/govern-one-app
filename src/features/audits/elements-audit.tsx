"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { cn } from "@/lib/cn";
import { initiales } from "@/features/gouvernance/elements-api";
import { useT } from "@/i18n/client";

export const GRAVITES = [
  { value: "low", label: "Faible" },
  { value: "medium", label: "Modérée" },
  { value: "high", label: "Élevée" },
  { value: "critical", label: "Critique" },
];
/** Gravité : pastille et liseré gauche. */
export const GRAVITE: Record<string, { libelle: string; classe: string; bord: string }> = {
  critical: { libelle: "Critique", classe: "bg-danger-tint text-danger", bord: "border-l-danger" },
  high: { libelle: "Élevée", classe: "bg-danger-tint text-danger", bord: "border-l-danger" },
  medium: { libelle: "Modérée", classe: "bg-warning-tint text-warning", bord: "border-l-warning" },
  low: { libelle: "Faible", classe: "bg-surface-container-high text-on-surface-variant", bord: "border-l-outline-variant" },
};
export const ORDRE_GRAVITE = ["critical", "high", "medium", "low"];
export const grave = (g: string) => g === "high" || g === "critical";

export function PastilleGravite({ v }: { v: string }) {
  const t = useT();
  const g = GRAVITE[v];
  if (!g) return null;
  return <span className={cn("whitespace-nowrap rounded-full px-2 py-0.5 text-label-sm font-semibold", g.classe)}>{t(g.libelle)}</span>;
}

/** Étapes d’une mission : préparation, terrain, rapport, clôture. */
export const ETAPES_MISSION = ["Préparation", "Terrain", "Rapport", "Clôture"];
export const etapeMission = (statut: string) => ({ planned: 1, preparation: 1, fieldwork: 2, reporting: 3, closed: 4 })[statut] ?? 1;

export const ROLES: Record<string, string> = { lead: "Chef de mission", auditor: "Auditeur", supervisor: "Superviseur" };

/** Date courte au format français, ou « – ». */
export const jourFr = (iso: string) => (iso ? new Date(iso).toLocaleDateString("fr-FR") : "–");
/** Nombre de jours entre aujourd’hui et une date (négatif : dépassée). */
export const ecart = (iso: string, aujourdhui: string) => Math.round((new Date(iso).getTime() - new Date(aujourdhui).getTime()) / 86_400_000);

/** Avatar à initiales, superposable. */
export function Avatar({ nom, petit, className }: { nom: string; petit?: boolean; className?: string }) {
  return (
    <span
      title={nom}
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full border-2 border-surface-container-lowest bg-forest-tint font-semibold text-forest",
        petit ? "h-6 w-6 text-[10px]" : "h-7 w-7 text-label-sm",
        className,
      )}
    >
      {initiales(nom)}
    </span>
  );
}

/** Barre d’étapes segmentée. */
export function Segments({ n, total, termine }: { n: number; total: number; termine?: boolean }) {
  return (
    <span className="flex gap-1" aria-hidden="true">
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={cn("h-1.5 flex-1 rounded-full", i < n ? (termine ? "bg-success" : "bg-info") : "bg-surface-container-high")} />
      ))}
    </span>
  );
}

/** Choix de l’année du programme dans le bandeau : la page se relit avec `?annee=`. */
export function ChoixAnnee({ annee }: { annee: string }) {
  const t = useT();
  const routeur = useRouter();
  const chemin = usePathname();
  const params = useSearchParams();
  const [enCours, demarrer] = useTransition();
  const a = Number(annee);
  return (
    <label className={cn("flex h-10 items-center gap-space-xs rounded-lg border border-line bg-surface-container-lowest px-space-sm text-body-sm font-semibold text-ink", enCours && "opacity-60")}>
      <span className="material-symbols-outlined text-icon-sm text-on-surface-variant">calendar_month</span>
      <span className="sr-only">{t("Année")}</span>
      <select
        value={annee}
        disabled={enCours}
        onChange={(e) => {
          const p = new URLSearchParams(params.toString());
          p.set("annee", e.target.value);
          demarrer(() => routeur.push(`${chemin}?${p.toString()}`));
        }}
        className="cursor-pointer bg-transparent outline-none"
      >
        {[a - 1, a, a + 1].map((x) => (
          <option key={x} value={String(x)}>
            {x}
          </option>
        ))}
      </select>
    </label>
  );
}
