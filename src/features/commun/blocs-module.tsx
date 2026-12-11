import Link from "next/link";
import type { MouseEvent, ReactNode } from "react";
import { Badge, type BadgeTone } from "@/components/ui";
import { Tr } from "@/i18n/client";

/** Carte de section des écrans réels. */
export function Carte({ titre, sous, actions, children }: { titre: string; sous?: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-space-md rounded-xl bg-surface-container-lowest p-space-lg shadow-xs">
      <header className="flex flex-wrap items-start justify-between gap-space-md">
        <div>
          <h2 className="font-headline-sm text-headline-sm text-on-surface">{titre}</h2>
          {sous && <p className="text-body-sm text-on-surface-variant">{sous}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-space-sm">{actions}</div>}
      </header>
      {children}
    </section>
  );
}

export const Vide = ({ children }: { children: ReactNode }) => <p className="rounded-lg bg-surface-container-low p-space-md text-body-sm text-on-surface-variant">{children}</p>;

/** Tableau simple : en-têtes et cellules déjà rendues. */
/**
 * Un clic ouvre la ligne seulement s’il vient de la ligne elle-même : ni d’un bouton, lien ou champ de la ligne,
 * ni d’une fenêtre ouverte depuis elle (React remonte les clics des portails jusqu’à la ligne).
 */
const ligneCliquee = (e: MouseEvent<HTMLTableRowElement>) => {
  const cible = e.target as Element;
  return e.currentTarget.contains(cible) && !cible.closest("button, a, input, select, textarea, label, [role=dialog]");
};

export function Tableau({ colonnes, lignes, vide, onLigne }: { colonnes: string[]; lignes: { cle: string; cellules: ReactNode[] }[]; vide: string; onLigne?: (cle: string) => void }) {
  if (!lignes.length) return <Vide>{vide}</Vide>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr>
            {colonnes.map((c, i) => (
              <th key={i} className="px-space-sm py-space-xs text-left text-label-sm text-on-surface-variant">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {lignes.map((l) => (
            <tr
              key={l.cle}
              onClick={onLigne ? (e) => ligneCliquee(e) && onLigne(l.cle) : undefined}
              className={`border-t border-outline-variant/40 ${onLigne ? "cursor-pointer hover:bg-surface-container-low" : ""}`}
            >
              {l.cellules.map((c, i) => (
                <td key={i} className="px-space-sm py-space-sm align-top text-body-sm text-on-surface">
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const TONS: Record<string, BadgeTone> = {
  received: "warning",
  acknowledged: "info",
  qualified: "info",
  investigating: "info",
  "under-investigation": "info",
  admissible: "info",
  inadmissible: "muted",
  concluded: "success",
  destroyed: "muted",
  proposed: "warning",
  confirmed: "info",
  accepted: "success",
  revoked: "muted",
  expired: "muted",
  suspended: "muted",
  ended: "muted",
  active: "success",
  approved: "success",
  validated: "success",
  closed: "success",
  issued: "success",
  done: "success",
  effective: "success",
  resolved: "success",
  adopted: "success",
  executed: "success",
  published: "success",
  draft: "muted",
  planned: "muted",
  preparation: "muted",
  cancelled: "muted",
  archived: "muted",
  submitted: "info",
  "in-progress": "info",
  fieldwork: "info",
  reporting: "info",
  sent: "info",
  open: "warning",
  pending: "warning",
  returned: "warning",
  "to-verify": "warning",
  rejected: "danger",
  overdue: "danger",
  late: "danger",
  "no-response": "danger",
  ineffective: "danger",
};
export const LIBELLES_STATUT: Record<string, string> = {
  active: "Actif",
  approved: "Approuvé",
  validated: "Validé",
  closed: "Clos",
  issued: "Émis",
  done: "Terminé",
  effective: "Efficace",
  resolved: "Résolu",
  adopted: "Adopté",
  executed: "Exécuté",
  published: "Publié",
  draft: "Brouillon",
  planned: "Planifié",
  preparation: "Préparation",
  cancelled: "Annulé",
  archived: "Archivé",
  submitted: "Soumis",
  "in-progress": "En cours",
  fieldwork: "Terrain",
  reporting: "Rapport",
  sent: "Envoyé",
  open: "Ouvert",
  pending: "En attente",
  returned: "Renvoyé",
  "to-verify": "À vérifier",
  rejected: "Refusé",
  overdue: "En retard",
  late: "En retard",
  "no-response": "Sans réponse",
  ineffective: "Inefficace",
  closure: "Clôture",
  received: "Reçu",
  acknowledged: "Réception accusée",
  admissible: "Recevable",
  inadmissible: "Irrecevable",
  qualified: "Qualifié",
  investigating: "En enquête",
  "under-investigation": "En enquête",
  concluded: "Conclu",
  destroyed: "Détruit",
  proposed: "Proposé",
  confirmed: "Confirmé",
  accepted: "Accepté",
  revoked: "Révoqué",
  expired: "Expiré",
  suspended: "Suspendu",
  ended: "Terminé",
};

export function Statut({ v }: { v: string }) {
  if (!v) return null;
  return (
    <Badge tone={TONS[v] ?? "neutral"}>
      <Tr>{LIBELLES_STATUT[v] ?? v}</Tr>
    </Badge>
  );
}

export const GRAVITES = [
  { value: "low", label: "Faible" },
  { value: "medium", label: "Modérée" },
  { value: "high", label: "Élevée" },
  { value: "critical", label: "Critique" },
];
export function Gravite({ v }: { v: string }) {
  if (!v) return null;
  return <Badge tone={v === "critical" || v === "high" ? "danger" : v === "medium" ? "warning" : "muted"}>{GRAVITES.find((g) => g.value === v)?.label ?? v}</Badge>;
}

/** En-tête d’un écran réel avec ses onglets. */
export function EnTeteModule({ titre, sous, onglets, actif }: { titre: string; sous: string; onglets: { href: string; libelle: string }[]; actif: string }) {
  return (
    <header className="flex flex-col gap-space-xs">
      <h1 className="font-headline-md text-headline-md text-on-surface">{titre}</h1>
      <p className="text-body-md text-on-surface-variant">{sous}</p>
      {onglets.length > 1 && (
        <nav className="mt-space-sm flex flex-wrap gap-space-sm">
          {onglets.map((o) => (
            <Link
              key={o.href}
              href={o.href}
              aria-current={o.href === actif ? "page" : undefined}
              className={`rounded px-space-md py-space-xs font-label-md text-label-md ${o.href === actif ? "bg-primary-container text-on-primary" : "bg-surface-container text-on-surface"}`}
            >
              <Tr>{o.libelle}</Tr>
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
