"use client";

import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { useT } from "@/i18n/client";
import { CADRE } from "@/i18n/en/cadre";
import { Icon } from "@/components/ui";
import { cn } from "@/lib/cn";

const CLE_STOCKAGE = "govern-one:barre-laterale-repliee";

const ContexteRepli = createContext<{ replie: boolean; basculer: () => void }>({ replie: false, basculer: () => {} });

/** Largeur de la barre latérale dépliée selon le cadre ; repliée, elle vaut toujours `sidebar-collapsed` (72 px). */
const LARGEURS = {
  standard: "[--largeur-barre:var(--spacing-sidebar)]",
  large: "[--largeur-barre:var(--spacing-sidebar-wide)]",
} as const;

/**
 * Cadre dont la barre latérale peut être repliée.
 * Expose `--largeur-barre` (utilisée par la barre latérale, la barre du haut et le décalage du contenu)
 * et l'attribut `data-replie` lu par les classes `group-data-[replie=true]/cadre:*` des descendants.
 * L'état est mémorisé dans le navigateur (préférence propre à l'utilisateur).
 */
export function CadreRepliable({ largeur = "standard", className, children }: { largeur?: keyof typeof LARGEURS; className?: string; children: ReactNode }) {
  const [replie, setReplie] = useState(false);

  useEffect(() => {
    try {
      // Restauration de la préférence après l'hydratation (le rendu serveur est toujours déplié).
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setReplie(localStorage.getItem(CLE_STOCKAGE) === "1");
    } catch {
      // Stockage indisponible (navigation privée) : la barre reste dépliée.
    }
  }, []);

  const basculer = () =>
    setReplie((r) => {
      try {
        localStorage.setItem(CLE_STOCKAGE, r ? "0" : "1");
      } catch {
        // Préférence non mémorisée : sans incidence sur l'affichage.
      }
      return !r;
    });

  return (
    <ContexteRepli.Provider value={{ replie, basculer }}>
      <div data-replie={replie} className={cn("group/cadre min-h-screen", LARGEURS[largeur], "data-[replie=true]:[--largeur-barre:var(--spacing-sidebar-collapsed)]", className)}>
        {children}
      </div>
    </ContexteRepli.Provider>
  );
}

const sansAbonnement = () => () => {};

/** Bouton de repli / dépli de la barre latérale. `icone` : bouton carré sans libellé (barre flottante). */
export function BoutonRepli({ className, variante = "ligne" }: { className?: string; variante?: "ligne" | "icone" }) {
  const contexte = useContext(ContexteRepli);
  // La barre latérale s’hydrate dans un Suspense, parfois après la restauration de la préférence par le cadre :
  // pendant sa propre hydratation, le bouton rend l’état serveur (déplié), puis l’état réel aussitôt après.
  const hydrate = useSyncExternalStore(
    sansAbonnement,
    () => true,
    () => false,
  );
  const replie = hydrate && contexte.replie;
  const { basculer } = contexte;
  const t = useT(CADRE);
  const libelle = replie ? t("Déplier le menu") : t("Replier le menu");
  if (variante === "icone")
    return (
      <button
        type="button"
        onClick={basculer}
        aria-expanded={!replie}
        aria-label={libelle}
        title={libelle}
        className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-surface-container-lowest text-ink-muted transition-colors hover:bg-surface-container-low hover:text-ink", className)}
      >
        <Icon name={replie ? "left_panel_open" : "left_panel_close"} size="md" />
      </button>
    );
  return (
    <button
      type="button"
      onClick={basculer}
      aria-expanded={!replie}
      aria-label={libelle}
      title={libelle}
      className={cn(
        "flex w-full items-center gap-space-md rounded-lg px-space-md py-1.5 text-body-sm text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-surface",
        "group-data-[replie=true]/cadre:justify-center group-data-[replie=true]/cadre:px-0",
        className,
      )}
    >
      <Icon name={replie ? "left_panel_open" : "left_panel_close"} />
      <span className="group-data-[replie=true]/cadre:hidden">{t("Replier le menu")}</span>
    </button>
  );
}
