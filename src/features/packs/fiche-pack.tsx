"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { Icon, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { PackReglementaire } from "@/types/packs";
import { useT } from "@/i18n/client";

/**
 * Tiroir « Fiche réglementaire & transposition » d'un pack (variante locale du Drawer :
 * en-tête et pied sur fond `surface-container-low`, comme la maquette).
 */
export function FichePack({ pack, onClose }: { pack: PackReglementaire | null; onClose: () => void }) {
  const t = useT();
  const toast = useToast();
  const titreId = useId();
  const ouvert = pack !== null;
  // Conserve le dernier pack affiché pendant l'animation de fermeture.
  const [affiche, setAffiche] = useState(pack);
  if (pack && pack !== affiche) setAffiche(pack);

  useEffect(() => {
    if (!ouvert) return;
    const surTouche = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", surTouche);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", surTouche);
      document.body.style.overflow = overflow;
    };
  }, [ouvert, onClose]);

  const p = affiche;
  const active = p?.statut === "active";

  return (
    <>
      <div onClick={onClose} className={cn("fixed inset-0 z-50 bg-inverse-surface/40 transition-opacity duration-300", ouvert ? "opacity-100" : "pointer-events-none opacity-0")} />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby={titreId}
        aria-hidden={!ouvert}
        inert={!ouvert}
        className={cn(
          "fixed top-0 right-0 z-50 flex h-screen w-full max-w-xl flex-col justify-between border-l border-outline-variant bg-surface-container-lowest shadow-modal transition-transform duration-300",
          ouvert ? "translate-x-0" : "translate-x-full",
        )}
      >
        {p && (
          <>
            <div className="flex items-center justify-between bg-surface-container-low p-space-lg shadow-divider-inset">
              <div className="flex items-center gap-space-sm">
                <div className="flex h-8 w-8 items-center justify-center rounded bg-primary-container text-on-primary">
                  <Icon name="account_balance" />
                </div>
                <div>
                  <span className="text-caption font-semibold tracking-wider text-primary uppercase">{t("Fiche Réglementaire & Transposition")}</span>
                  <h3 id={titreId} className="text-headline-sm font-semibold text-on-surface">
                    {p.titreFiche}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={t("Fermer le tiroir")}
                className="flex h-8 w-8 items-center justify-center rounded text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-surface"
              >
                <Icon name="close" size="lg" />
              </button>
            </div>
            <div className="flex-1 space-y-space-xl overflow-y-auto p-space-xl">
              <div className="space-y-2 rounded bg-surface-container-low p-space-md">
                <div className="flex items-center justify-between gap-space-md text-body-sm">
                  <span className="font-medium text-on-surface-variant">{t("Autorité émettrice :")}</span>
                  <span className="text-right font-semibold text-on-surface">{p.fiche.autoriteEmettrice}</span>
                </div>
                <div className="flex items-center justify-between gap-space-md text-body-sm">
                  <span className="font-medium text-on-surface-variant">{t("Statut d'applicabilité :")}</span>
                  <span className="rounded bg-secondary-container/50 px-2 py-0.5 text-caption font-semibold text-on-secondary-container">{p.fiche.applicabilite}</span>
                </div>
                <div className="flex items-center justify-between gap-space-md text-body-sm">
                  <span className="font-medium text-on-surface-variant">{t("Entités cibles :")}</span>
                  <span className="text-right text-on-surface">{p.fiche.entitesCibles}</span>
                </div>
              </div>
              <div className="space-y-space-md">
                <h4 className="text-mini font-semibold tracking-wider text-on-surface uppercase">{t("Décomposition des {obligations} Obligations Prudentielles", { obligations: p.obligations })}</h4>
                <div className="space-y-space-sm">
                  {p.fiche.sections.map((s) => (
                    <div key={s.titre} className="rounded bg-surface-container-lowest p-3 shadow-outline">
                      <div className="flex items-center justify-between gap-space-sm text-label-sm font-semibold text-on-surface">
                        <span>{t(s.titre)}</span>
                        <span className="shrink-0 font-semibold text-primary tabular-nums">{s.obligations} obl.</span>
                      </div>
                      <p className="mt-1 text-body-sm text-on-surface-variant">{t(s.description)}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-space-sm rounded bg-surface-container-lowest p-space-md shadow-outline">
                <span className="flex items-center gap-1.5 text-label-sm font-semibold text-on-surface">
                  <Icon name="tune" className="text-primary-container" />
                  <span>{t("Assistant de paramétrage d'applicabilité")}</span>
                </span>
                <p className="text-body-sm text-on-surface-variant">
                  {t("Sélectionnez la filiale à rattacher pour générer automatiquement les {controlesTypes} contrôles types :", { controlesTypes: p.fiche.controlesTypes })}
                </p>
                <select key={p.id} aria-label={t("Filiale à rattacher")} className="h-9 w-full rounded bg-surface-container-low px-space-sm text-body-sm text-on-surface shadow-outline">
                  {p.fiche.filiales.map((f) => (
                    <option key={f}>{f}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex items-center gap-space-md bg-surface-container-low p-space-lg shadow-divider-top">
              <button
                type="button"
                onClick={onClose}
                className="h-10 rounded bg-surface-container-lowest px-space-md text-label-sm font-medium text-on-surface shadow-outline transition-colors hover:bg-surface-container"
              >
                {t("Annuler")}
              </button>
              {active ? (
                <Link
                  href="/plan-conformite"
                  className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded bg-primary-container px-space-md text-label-sm font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary"
                >
                  <Icon name="checklist" />
                  <span>{t("Ouvrir le plan de conformité")}</span>
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    toast({
                      title: `Pack ${p.titreFiche} activé`,
                      description: `Plan de conformité initialisé : ${p.obligations} obligations et ${p.fiche.controlesTypes} contrôles types générés.`,
                    });
                    onClose();
                  }}
                  className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded bg-primary-container px-space-md text-label-sm font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary"
                >
                  <Icon name="verified" />
                  <span>{t("Activer et initialiser le plan de conformité")}</span>
                </button>
              )}
            </div>
          </>
        )}
      </aside>
    </>
  );
}
