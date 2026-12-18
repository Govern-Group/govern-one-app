"use client";

import { cn } from "@/lib/cn";
import { useT } from "@/i18n/client";

/** Types d’objets de la carte : libellé, icône, couleurs (pastille, trait et fond du nœud). */
export const TYPES: Record<string, { libelle: string; icone: string; puce: string; noeud: string }> = {
  entity: { libelle: "Entité", icone: "domain", puce: "bg-forest-tint text-forest", noeud: "fill-forest" },
  obligation: { libelle: "Obligation", icone: "gavel", puce: "bg-info-tint text-info", noeud: "fill-info" },
  risk: { libelle: "Risque", icone: "warning", puce: "bg-danger-tint text-danger", noeud: "fill-danger" },
  control: { libelle: "Contrôle", icone: "verified_user", puce: "bg-success-tint text-success", noeud: "fill-success" },
  evidence: { libelle: "Preuve", icone: "description", puce: "bg-surface-container-high text-on-surface-variant", noeud: "fill-outline" },
  incident: { libelle: "Incident", icone: "emergency", puce: "bg-warning-tint text-warning", noeud: "fill-warning" },
  action: { libelle: "Action", icone: "task_alt", puce: "bg-primary-container text-primary", noeud: "fill-primary" },
  policy: { libelle: "Politique", icone: "policy", puce: "bg-forest-tint text-forest-secondary", noeud: "fill-forest-secondary" },
  audit: { libelle: "Audit", icone: "fact_check", puce: "bg-info-tint text-info", noeud: "fill-info" },
};
export const typeDe = (t: string) => TYPES[t] ?? { libelle: t, icone: "circle", puce: "bg-surface-container-high text-on-surface-variant", noeud: "fill-outline" };

export function PuceType({ type, className }: { type: string; className?: string }) {
  const t = useT();
  const d = typeDe(type);
  return (
    <span className={cn("inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-label-sm font-semibold", d.puce, className)}>
      <span className="material-symbols-outlined text-regular">{d.icone}</span>
      {t(d.libelle)}
    </span>
  );
}

/** Chaîne de types : maillons présents en plein, maillon manquant en pointillés. */
export function Chaine({ types, present, manquant }: { types: string[]; present?: string; manquant?: string }) {
  const t = useT();
  return (
    <ol className="flex flex-wrap items-center gap-1">
      {types.map((ty, i) => {
        const d = typeDe(ty);
        const absent = ty === manquant;
        return (
          <li key={`${ty}-${i}`} className="flex items-center gap-1">
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-lg px-2 py-1 text-label-sm font-semibold",
                absent ? "border border-dashed border-danger bg-danger-tint/40 text-danger" : d.puce,
                ty === present && "ring-2 ring-ink/20",
              )}
            >
              <span className="material-symbols-outlined text-regular">{absent ? "link_off" : d.icone}</span>
              {t(d.libelle)}
            </span>
            {i < types.length - 1 && (
              <span className={cn("h-0.5 w-4 rounded-full", types[i + 1] === manquant || absent ? "border-t-2 border-dashed border-danger bg-transparent" : "bg-outline-variant")} />
            )}
          </li>
        );
      })}
    </ol>
  );
}

export const RELATIONS: Record<string, string> = {
  mitigates: "atténue",
  covers: "couvre",
  evidences: "prouve",
  proves: "prouve",
  "belongs-to": "appartient à",
  owns: "porte",
  remediates: "corrige",
  triggers: "déclenche",
  addresses: "traite",
  "linked-to": "lié à",
};
export const jourFr = (iso: string) => (iso ? new Date(iso).toLocaleDateString("fr-FR") : "–");

/** Sélecteur segmenté (profondeur, affichage). */
export function Bascule<T extends string>({ valeur, changer, options, label }: { valeur: T; changer: (v: T) => void; options: { id: T; libelle: string }[]; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex h-10 rounded-lg border border-line bg-surface-container-low p-0.5">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={valeur === o.id}
          onClick={() => changer(o.id)}
          className={cn(
            "min-w-10 rounded-md px-space-sm text-body-sm font-semibold",
            valeur === o.id ? "bg-surface-container-lowest text-ink shadow-popover" : "text-on-surface-variant hover:text-ink",
          )}
        >
          {o.libelle}
        </button>
      ))}
    </div>
  );
}
