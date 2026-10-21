import Link from "next/link";
import { ToastButton } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { OngletAudit } from "@/types/audits";

type Props = {
  onglets: OngletAudit[];
  actif: OngletAudit["id"];
  /** Les deux maquettes déclinent la barre d'onglets différemment. */
  variante: "mission" | "recommandations";
};

const STYLES = {
  mission: {
    barre: "flex items-center gap-space-sm bg-surface-container-low px-2 py-1.5 rounded-lg overflow-x-auto shadow-xs",
    onglet: "px-space-md py-1.5 rounded text-on-surface-variant hover:text-on-surface font-label-sm text-label-sm font-medium flex items-center gap-2 transition-colors",
    ongletActif: "px-space-md py-1.5 rounded bg-surface-container-lowest text-primary font-semibold font-label-sm text-label-sm shadow-xs flex items-center gap-2 relative",
    compteur: "px-1.5 rounded-full bg-surface-container-high text-on-surface-variant font-caption text-caption",
    compteurActif: "px-1.5 rounded-full bg-secondary-container text-on-secondary-fixed-variant font-caption text-caption font-bold",
  },
  recommandations: {
    barre: "flex items-center gap-space-xs bg-surface-container-low px-space-sm py-1 rounded overflow-x-auto",
    onglet: "px-space-md py-2 font-label-sm text-label-sm text-on-surface-variant hover:text-primary transition-colors flex items-center gap-1.5",
    ongletActif: "px-space-md py-2 font-label-sm text-label-sm text-primary font-bold bg-surface-container-lowest rounded shadow-xs flex items-center gap-1.5",
    compteur: "px-1.5 py-0.5 rounded bg-surface-container-high text-on-surface-variant font-caption text-mini",
    compteurActif: "px-1.5 py-0.5 rounded bg-secondary-container text-on-secondary-container font-caption text-mini font-bold",
  },
} as const;

/** Barre d'onglets du module Conformité & audits : les vues disponibles sont de vrais liens. */
export function OngletsAudit({ onglets, actif, variante }: Props) {
  const s = STYLES[variante];
  return (
    <nav aria-label="Vues du module Audits" className={s.barre}>
      {onglets.map((o) => {
        const estActif = o.id === actif;
        const compteurClasse =
          estActif
            ? s.compteurActif
            : variante === "recommandations" && o.id === "auditeurs"
              ? "px-1.5 py-0.5 rounded bg-primary-fixed text-on-primary-fixed font-caption text-mini font-bold"
              : s.compteur;
        const contenu = (
          <>
            {estActif &&
              (variante === "mission" ? (
                <span className="w-1.5 h-1.5 rounded-full bg-primary-container" />
              ) : (
                <span className="material-symbols-outlined text-icon-sm text-primary">task_alt</span>
              ))}
            <span>{o.libelle}</span>
            <span className={cn(compteurClasse, "tabular")}>{o.compteur}</span>
          </>
        );
        if (o.href) {
          return (
            <Link key={o.id} href={o.href} aria-current={estActif ? "page" : undefined} className={cn(estActif ? s.ongletActif : s.onglet, "shrink-0")}>
              {contenu}
            </Link>
          );
        }
        return (
          <ToastButton
            key={o.id}
            toast={`${o.libelle} : vue bientôt disponible`}
            toastDescription="Cette vue du module Audits sera livrée dans une prochaine version."
            toastTone="info"
            className={cn(s.onglet, "shrink-0")}
          >
            {contenu}
          </ToastButton>
        );
      })}
    </nav>
  );
}
