"use client";

import Link from "next/link";
import { useState } from "react";
import { ToastButton } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { ExecutionTest } from "@/types/controle-interne";

/** Section 3 : table d'échantillonnage paginée et résultats des tests. */
export function TableEchantillon({ echantillon }: { echantillon: ExecutionTest["echantillon"] }) {
  const [page, setPage] = useState(1);
  const { elements, parPage, taille } = echantillon;
  const pages = Math.max(1, Math.ceil(elements.length / parPage));
  const debut = (page - 1) * parPage;
  const lignes = elements.slice(debut, debut + parPage);
  const exceptions = lignes.filter((l) => l.constat === "exception").length;

  return (
    <div className="flex flex-col overflow-hidden rounded-xl bg-surface-container-lowest shadow-xs">
      <div className="flex flex-col justify-between gap-space-md p-space-xl sm:flex-row sm:items-center">
        <div className="flex items-center gap-space-sm">
          <span className="flex h-6 w-6 items-center justify-center rounded bg-primary font-caption text-small font-bold text-on-primary">3</span>
          <div>
            <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">Table d&apos;échantillonnage &amp; Résultats des tests</h3>
            <p className="font-caption text-caption text-on-surface-variant">{echantillon.sousTitre}</p>
          </div>
        </div>
        <div className="flex items-center gap-space-sm">
          <span className="rounded-full bg-secondary-fixed px-2.5 py-1 font-caption text-caption font-semibold text-on-secondary-fixed tabular">
            {lignes.length - exceptions}/{lignes.length} Conformes • {exceptions}/{lignes.length} Exceptions
          </span>
          <ToastButton
            toast="Nouvelle écriture ajoutée à l'échantillon"
            toastDescription="Saisissez la référence comptable dans la ligne créée."
            className="flex h-8 items-center gap-1.5 rounded bg-surface-container px-space-md font-label-sm text-label-sm font-medium text-on-surface transition-colors hover:bg-surface-container-high"
          >
            <span className="material-symbols-outlined text-icon-sm">add</span>
            <span>Ajouter une écriture</span>
          </ToastButton>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left font-body-sm text-body-sm">
          <thead className="bg-surface-container font-label-sm text-mini tracking-wider text-on-surface-variant uppercase select-none">
            <tr>
              <th className="px-space-lg py-3">Réf. Écriture</th>
              <th className="px-space-md py-3">Date Valeur</th>
              <th className="px-space-md py-3 text-right">Montant (FCFA)</th>
              <th className="px-space-md py-3">Libellé de l&apos;opération &amp; Compte</th>
              <th className="px-space-md py-3">Constat</th>
              <th className="px-space-md py-3">Observation Auditeur</th>
              <th className="px-space-md py-3">Preuve Rattachée</th>
              <th className="px-space-lg py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y-0">
            {lignes.map((l, i) => {
              const exception = l.constat === "exception";
              // Alternance de fond entre les seules lignes conformes (les exceptions ont leur propre teinte).
              const rang = lignes.slice(0, i).filter((x) => x.constat !== "exception").length;
              return (
                <tr
                  key={l.reference}
                  className={cn(
                    "transition-colors",
                    exception
                      ? "bg-danger-tint/30 hover:bg-danger-tint/50"
                      : cn("hover:bg-surface-container-low", rang % 2 === 0 ? "bg-surface-container-lowest" : "bg-surface-container-low/40"),
                  )}
                >
                  <td className={cn("px-space-lg py-3 font-mono text-small", exception ? "font-bold text-error" : "font-semibold text-primary")}>{l.reference}</td>
                  <td className="px-space-md py-3 font-mono text-on-surface-variant">{l.dateValeur}</td>
                  <td className={cn("px-space-md py-3 text-right font-mono text-on-surface", exception ? "font-bold" : "font-medium")}>{l.montant}</td>
                  <td className="px-space-md py-3 font-medium text-on-surface">{l.libelle}</td>
                  <td className="px-space-md py-3">
                    <span
                      className={cn(
                        "rounded px-2 py-0.5 text-mini font-bold whitespace-nowrap",
                        exception ? "bg-danger-tint text-danger" : "bg-success-tint text-success",
                      )}
                    >
                      {exception ? "Exception (Déficience)" : "OK (Conforme)"}
                    </span>
                  </td>
                  <td
                    className={cn("max-w-xs truncate px-space-md py-3", exception ? "font-medium text-error" : "text-on-surface-variant")}
                    title={l.observationComplete}
                  >
                    {l.observation}
                  </td>
                  <td className="px-space-md py-3">
                    <Link
                      href="/preuves"
                      className="inline-flex items-center gap-1 rounded bg-surface-container-high px-2 py-1 font-caption text-mini font-medium text-on-surface transition-colors hover:bg-surface-container-highest"
                    >
                      <span className={cn("material-symbols-outlined text-icon-xs", exception ? "text-error" : "text-secondary")}>
                        {exception ? "attach_file" : "description"}
                      </span>
                      <span>{l.preuve}</span>
                    </Link>
                  </td>
                  <td className="px-space-lg py-3 text-right">
                    <ToastButton
                      toast={`Écriture ${l.reference}`}
                      toastDescription={l.observationComplete}
                      toastTone={exception ? "warning" : "info"}
                      title="Détail"
                      aria-label={`Détail de l'écriture ${l.reference}`}
                      className={cn(
                        "rounded p-1 transition-colors hover:bg-surface-container hover:text-primary",
                        exception ? "text-error" : "text-on-surface-variant",
                      )}
                    >
                      <span className="material-symbols-outlined text-icon-md">visibility</span>
                    </ToastButton>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="flex flex-col justify-between gap-space-sm bg-surface-container p-space-md text-caption text-on-surface-variant sm:flex-row sm:items-center">
        <div className="flex items-center gap-2">
          <span className="tabular">
            Affichage {debut + 1} à {debut + lignes.length} sur {taille} éléments audités
          </span>
          <span className="text-outline-variant">•</span>
          <span className="font-medium text-on-surface">{echantillon.tauxAnomalie}</span>
        </div>
        <nav className="flex items-center gap-1" aria-label="Pagination de l'échantillon">
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setPage(n)}
              aria-current={n === page ? "page" : undefined}
              className={cn(
                "rounded px-2 py-1 text-mini",
                n === page ? "bg-surface-container-lowest font-semibold text-on-surface shadow-xs" : "font-medium transition-colors hover:bg-surface-container-highest",
              )}
            >
              {n}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}
