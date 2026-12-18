"use client";

import { type Brut, liste, objet, premier, texte } from "@/lib/api/brut";
import { cn } from "@/lib/cn";
import { useT } from "@/i18n/client";

export const INDICATEURS: Record<string, string> = {
  "risks.level": "Niveau de risque",
  "risks.exposure": "Exposition au risque",
  "risks.high": "Risques élevés",
  "actions.overdue": "Actions en retard",
  "actions.overdue-rate": "Taux d’actions en retard",
  "controls.effective-rate": "Contrôles efficaces",
  "compliance.rate": "Taux de conformité",
  "deficiencies.open": "Déficiences ouvertes",
  "evidence.expired": "Preuves expirées",
  "audit.recommendations-open": "Recommandations ouvertes",
};
export const METHODES: Record<string, string> = {
  sum: "Somme",
  worst: "Pire cas",
  "weighted-average": "Moyenne pondérée",
  average: "Moyenne",
  max: "Maximum",
  min: "Minimum",
};
export const PERIODES: Record<string, string> = { month: "Mois", quarter: "Trimestre", half: "Semestre", year: "Année", custom: "Période libre" };
export const TAUX: Record<string, string> = { "as-of": "Taux à la date d’arrêté", "period-average": "Taux moyen de la période", "operation-date": "Taux à la date d’opération" };

/** Version en cours d’un modèle (la dernière si l’indice n’est pas donné). */
export function versionCourante(m: Brut) {
  const versions = liste(m.versions);
  const n = Number(m.current) || versions.length;
  return objet(versions.find((v) => Number(v.version) === n) ?? versions.at(-1));
}

/** Rang atteint dans le cycle d’une version : 1 brouillon, 2 approbation demandée, 3 approuvé, 4 attesté. */
export function etapeVersion(v: Brut) {
  const s = texte(v.status);
  if (texte(objet(v.attestation).firm) || objet(v.banner).attested === true) return 4;
  if (["approved", "active", "frozen"].includes(s) || texte(objet(v.approval).at) || texte(objet(v.approval).by)) return 3;
  if (/pending|requested|submitted/.test(s) || texte(objet(v.request).at) || texte(objet(v.request).by)) return 2;
  return 1;
}
export const ETAPES_VERSION = ["Brouillon", "Approbation demandée", "Approuvé", "Attesté"];

/** Frise du cycle d’une version. */
export function Cycle({ etape }: { etape: number }) {
  const t = useT();
  return (
    <ol className="flex items-center gap-1" aria-label={t("Cycle de la version")}>
      {ETAPES_VERSION.map((e, i) => (
        <li key={e} className="flex min-w-0 flex-1 items-center gap-1">
          <span
            className={cn(
              "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-label-sm font-bold",
              i < etape - 1 ? "bg-forest-secondary text-on-primary" : i === etape - 1 ? "bg-forest text-on-primary ring-4 ring-forest-tint" : "bg-surface-container-high text-outline",
            )}
          >
            {i < etape - 1 ? <span className="material-symbols-outlined text-regular">check</span> : i + 1}
          </span>
          <span className={cn("truncate text-label-sm", i === etape - 1 ? "font-semibold text-ink" : "text-on-surface-variant")}>{t(e)}</span>
          {i < 3 && <span className={cn("h-0.5 min-w-3 flex-1 rounded-full", i < etape - 1 ? "bg-forest-secondary" : "bg-surface-container-high")} />}
        </li>
      ))}
    </ol>
  );
}

const ETATS_EXECUTION: Record<string, [string, string]> = {
  completed: ["Terminée", "bg-success-tint text-success"],
  done: ["Terminée", "bg-success-tint text-success"],
  succeeded: ["Terminée", "bg-success-tint text-success"],
  running: ["En cours", "bg-info-tint text-info"],
  pending: ["En file", "bg-info-tint text-info"],
  queued: ["En file", "bg-info-tint text-info"],
  failed: ["Échec", "bg-danger-tint text-danger"],
  blocked: ["Bloquée", "bg-danger-tint text-danger"],
};
export function EtatExecution({ v }: { v: string }) {
  const t = useT();
  const [l, c] = ETATS_EXECUTION[v] ?? [v || "–", "bg-surface-container-high text-on-surface-variant"];
  return <span className={cn("inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-label-sm font-semibold", c)}>{t(l)}</span>;
}

/** Valeur lisible d’une donnée de résultat : nombre formaté, objet { value, currency }, texte. */
export function valeurLisible(v: unknown): string {
  if (v === null || v === undefined || v === "") return "–";
  if (typeof v === "number") return v.toLocaleString("fr-FR", { maximumFractionDigits: 2 });
  if (typeof v === "boolean") return v ? "oui" : "non";
  if (typeof v === "string") return /^-?\d+(\.\d+)?$/.test(v) ? Number(v).toLocaleString("fr-FR", { maximumFractionDigits: 2 }) : v;
  if (Array.isArray(v)) return v.map(valeurLisible).join(", ");
  const o = objet(v);
  const val = premier(o, "value", "amount", "converted", "level", "rate", "count");
  if (val !== undefined) return `${valeurLisible(val)}${texte(o.currency) ? ` ${texte(o.currency)}` : ""}`;
  return Object.entries(o)
    .slice(0, 3)
    .map(([k, x]) => `${k} : ${valeurLisible(x)}`)
    .join(" · ");
}

export const jourFr = (iso: string) => (iso ? new Date(iso).toLocaleDateString("fr-FR") : "–");
