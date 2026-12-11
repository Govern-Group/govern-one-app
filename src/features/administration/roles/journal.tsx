"use client";

import { useState } from "react";
import { Badge, useToast, type BadgeTone } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { StatutModification } from "@/types/administration-roles";
import { useRoles } from "./contexte";
import { useT } from "@/i18n/client";

const STATUT: Record<StatutModification, { libelle: string; ton: BadgeTone }> = {
  approuve: { libelle: "Approuvé", ton: "success" },
  attente: { libelle: "En attente (4 yeux)", ton: "warning" },
  rejete: { libelle: "Rejeté", ton: "danger" },
};
const TH = "px-3 py-3 font-semibold";

/** Journal des dernières modifications de droits, filtrable sur le rôle sélectionné. */
export function JournalDroits() {
  const t = useT();
  const toast = useToast();
  const { journal, roles, selection, selectionner } = useRoles();
  const [roleSeul, setRoleSeul] = useState(false);
  const lignes = roleSeul ? journal.filter((m) => m.roleId === selection.id) : journal;
  const libelleRole = (id: string) => roles.find((r) => r.id === id)?.libelle ?? id;

  return (
    <section aria-labelledby="titre-journal" className="flex flex-col gap-space-md rounded-xl border border-line bg-surface-container-lowest p-space-xl shadow-hairline">
      <div className="flex flex-col justify-between gap-space-md md:flex-row md:items-center">
        <div>
          <h2 id="titre-journal" className="flex items-center gap-2 font-headline-sm text-headline-sm text-on-surface">
            <span className="material-symbols-outlined text-icon-xl text-primary-container">history</span>
            {t("Journal des modifications de droits")}
          </h2>
          <p className="mt-0.5 font-body-sm text-body-sm text-on-surface-variant">{t("Traçabilité WORM horodatée : chaque changement est soumis à double validation avant prise d'effet.")}</p>
        </div>
        <div className="flex flex-wrap items-center gap-space-sm">
          <label className="flex cursor-pointer items-center gap-2 font-label-md text-label-sm text-on-surface">
            <input type="checkbox" checked={roleSeul} onChange={(e) => setRoleSeul(e.target.checked)} className="h-4 w-4 cursor-pointer rounded accent-primary-container" />
            <span>
              {t("Rôle sélectionné uniquement")} <span className="text-on-surface-variant">({t(selection.libelle)})</span>
            </span>
          </label>
          <button
            type="button"
            onClick={() => toast({ title: "Journal exporté", description: "Historique des droits sur 12 mois (CSV scellé RFC 3161).", tone: "info" })}
            className="flex h-control-sm items-center gap-1.5 rounded border border-outline-variant/70 bg-surface-container-lowest px-space-md font-label-md text-label-sm font-medium text-on-surface shadow-xs transition-colors hover:bg-surface-container-low"
          >
            <span className="material-symbols-outlined text-icon-md text-on-surface-variant">download</span>
            {t("Exporter")}
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-outline-variant/60">
        <div className="overflow-x-auto">
          <table className="w-full text-left font-body-sm text-body-sm">
            <thead className="bg-surface-container-low font-caption text-caption tracking-wider text-on-surface-variant uppercase">
              <tr>
                <th className={TH} scope="col">
                  {t("Date")}
                </th>
                <th className={TH} scope="col">
                  {t("Auteur")}
                </th>
                <th className={TH} scope="col">
                  {t("Action & détail")}
                </th>
                <th className={TH} scope="col">
                  {t("Rôle")}
                </th>
                <th className={TH} scope="col">
                  {t("Référence")}
                </th>
                <th className={TH} scope="col">
                  {t("Statut")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/40 text-on-surface">
              {lignes.map((m) => (
                <tr key={m.id} className={cn("transition-colors hover:bg-surface-container-low/40", m.id.startsWith("local-") && "bg-tertiary-fixed/20")}>
                  <td className="px-3 py-3 font-mono text-small whitespace-nowrap text-on-surface-variant tabular">{m.horodatage}</td>
                  <td className="px-3 py-3">
                    <span className="flex items-center gap-2 whitespace-nowrap">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface-container-high text-tiny font-bold text-on-surface">{m.auteur.initiales}</span>
                      <span className="font-medium">{m.auteur.nom}</span>
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-start gap-2">
                      <span className="material-symbols-outlined mt-0.5 text-icon-sm text-primary-container">{m.icone}</span>
                      <div className="min-w-0">
                        <span className="font-label-md text-label-sm font-semibold text-on-surface">{m.action}</span>
                        <p className="font-caption text-caption text-on-surface-variant">{m.detail}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <button
                      type="button"
                      onClick={() => selectionner(m.roleId)}
                      className={cn("text-left font-medium hover:underline", m.roleId === selection.id ? "text-primary" : "text-on-surface")}
                    >
                      {libelleRole(m.roleId)}
                    </button>
                  </td>
                  <td className="px-3 py-3 font-mono text-small whitespace-nowrap text-on-surface-variant">{m.ticket}</td>
                  <td className="px-3 py-3">
                    <div className="flex flex-col items-start gap-0.5">
                      <Badge tone={STATUT[m.statut].ton}>{t(STATUT[m.statut].libelle)}</Badge>
                      {m.validation && <span className="font-caption text-tiny text-on-surface-variant">par {m.validation}</span>}
                    </div>
                  </td>
                </tr>
              ))}
              {lignes.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-3 py-space-xl text-center text-on-surface-variant">
                    {t("Aucune modification récente pour ce rôle.")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
