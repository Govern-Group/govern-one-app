"use client";

import Link from "next/link";
import { useId, useMemo, useState, useSyncExternalStore } from "react";
import { Icon } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { Notification, TonNotification } from "@/types/notifications";
import { useMenuDeroulant } from "./use-menu-deroulant";
import { useT } from "@/i18n/client";
import { CADRE } from "@/i18n/en/cadre";

const TONS: Record<TonNotification, string> = {
  critique: "bg-danger-tint text-danger",
  alerte: "bg-warning-tint text-warning",
  info: "bg-info-tint text-info",
  succes: "bg-success-tint text-success",
};

/** Présentation de la cloche selon le cadre (reprend le dessin de chaque maquette). */
const VARIANTES = {
  organisation: {
    bouton: "h-9 w-9 rounded-lg text-on-surface-variant hover:bg-surface-container-high",
    icone: "lg",
    pastille: "top-1 right-1 ring-2 ring-surface-container-lowest",
  },
  startup: {
    bouton: "rounded-lg p-space-xs text-on-surface-variant hover:bg-surface-container hover:text-on-surface",
    icone: "xl",
    pastille: "top-1 right-1",
  },
  partenaire: {
    bouton: "h-9 w-9 rounded-lg text-on-surface-variant hover:bg-surface-container-high",
    icone: "lg",
    pastille: "top-1.5 right-1.5 leading-none",
  },
} as const;

type Props = {
  notifications: Notification[];
  variante: keyof typeof VARIANTES;
  /** Lien vers le réglage des notifications, s'il existe dans l'espace. */
  parametresHref?: string;
};

/*
 * État « lu » mémorisé dans ce navigateur (aucune API de notifications).
 * Stockage indisponible (navigation privée, données bloquées) : l'état reste en mémoire le temps de la page.
 */
const CLE_LUES = "govern-one:notifications-lues";
const abonnes = new Set<() => void>();
const abonner = (f: () => void) => {
  abonnes.add(f);
  return () => {
    abonnes.delete(f);
  };
};
const instantane = () => {
  try {
    return localStorage.getItem(CLE_LUES) ?? "[]";
  } catch {
    return "[]";
  }
};

/** Ajoute ou retire des notifications lues (200 mémorisées au plus). */
function memoriserLues(ids: string[], lue: boolean) {
  try {
    const actuelles = new Set(JSON.parse(instantane()) as string[]);
    for (const id of ids)
      if (lue) actuelles.add(id);
      else actuelles.delete(id);
    localStorage.setItem(CLE_LUES, JSON.stringify([...actuelles].slice(-200)));
    abonnes.forEach((f) => f());
  } catch {
    // Stockage indisponible : l'état en mémoire suffit.
  }
}

/** Cloche de la barre du haut ouvrant la liste des notifications (lecture, filtre, marquage). */
export function MenuNotifications({ notifications, variante, parametresHref }: Props) {
  const { ouvert, setOuvert, conteneur, surToucheMenu } = useMenuDeroulant();
  const menuId = useId();
  const [memoire, setListe] = useState(notifications);
  const brut = useSyncExternalStore(abonner, instantane, () => "[]");
  const liste = useMemo(() => {
    let lues: Set<string>;
    try {
      lues = new Set(JSON.parse(brut) as string[]);
    } catch {
      lues = new Set();
    }
    return memoire.map((n) => (lues.has(n.id) ? { ...n, lue: true } : n));
  }, [memoire, brut]);
  const [filtre, setFiltre] = useState<"toutes" | "non-lues">("toutes");
  const nonLues = liste.filter((n) => !n.lue).length;
  const affichees = filtre === "non-lues" ? liste.filter((n) => !n.lue) : liste;
  const v = VARIANTES[variante];
  const t = useT(CADRE);

  const marquer = (id: string, lue: boolean) => {
    setListe((l) => l.map((n) => (n.id === id ? { ...n, lue } : n)));
    memoriserLues([id], lue);
  };

  return (
    <div ref={conteneur} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={ouvert}
        aria-controls={menuId}
        aria-label={nonLues > 0 ? t("Notifications ({n} non lues)", { n: nonLues }) : t("Notifications")}
        onClick={() => setOuvert((o) => !o)}
        className={cn("relative flex items-center justify-center transition-colors", v.bouton, ouvert && "bg-surface-container-high")}
      >
        <Icon name="notifications" size={v.icone} />
        {nonLues > 0 && <span className={cn("absolute flex h-4 w-4 items-center justify-center rounded-full bg-error text-tiny font-bold text-on-error tabular", v.pastille)}>{nonLues}</span>}
      </button>

      {ouvert && (
        <div
          id={menuId}
          role="menu"
          aria-label={t("Notifications")}
          onKeyDown={surToucheMenu}
          className="absolute top-full right-0 z-50 mt-space-sm flex w-96 flex-col rounded-xl border border-line bg-surface-container-lowest shadow-popover"
        >
          <div className="flex items-center justify-between gap-space-sm border-b border-line px-space-lg py-space-md">
            <div className="flex items-center gap-space-sm">
              <p className="text-label-md text-on-surface">{t("Notifications")}</p>
              {nonLues > 0 && <span className="rounded bg-error-container px-1.5 py-0.5 text-tiny font-bold text-on-error-container tabular">{t("{n} non lues", { n: nonLues })}</span>}
            </div>
            <button
              type="button"
              disabled={nonLues === 0}
              onClick={() => {
                setListe((l) => l.map((n) => ({ ...n, lue: true })));
                memoriserLues(
                  liste.map((n) => n.id),
                  true,
                );
              }}
              className="text-body-sm font-semibold text-secondary hover:text-primary disabled:pointer-events-none disabled:text-outline"
            >
              {t("Tout marquer comme lu")}
            </button>
          </div>

          <div role="tablist" aria-label={t("Filtrer les notifications")} className="flex gap-1 border-b border-line px-space-lg py-space-sm">
            {(
              [
                ["toutes", t("Toutes ({n})", { n: liste.length })],
                ["non-lues", t("Non lues ({n})", { n: nonLues })],
              ] as const
            ).map(([id, libelle]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={filtre === id}
                onClick={() => setFiltre(id)}
                className={cn(
                  "rounded-lg px-space-md py-1 text-body-sm font-medium transition-colors",
                  filtre === id ? "bg-primary-container text-on-primary" : "text-on-surface-variant hover:bg-surface-container-low",
                )}
              >
                {libelle}
              </button>
            ))}
          </div>

          <ul className="max-h-105 overflow-y-auto">
            {affichees.length === 0 ? (
              <li className="flex flex-col items-center gap-space-xs px-space-lg py-space-3xl text-center">
                <Icon name="notifications_off" size="2xl" className="text-outline" />
                <p className="text-body-sm text-on-surface-variant">{t("Aucune notification non lue.")}</p>
              </li>
            ) : (
              affichees.map((n) => (
                <li key={n.id} className={cn("group relative border-b border-line last:border-b-0", !n.lue && "bg-forest-tint/40")}>
                  <Link
                    href={n.href}
                    role="menuitem"
                    onClick={() => {
                      marquer(n.id, true);
                      setOuvert(false);
                    }}
                    className="flex gap-space-md px-space-lg py-space-md pr-space-3xl transition-colors hover:bg-surface-container-low focus:bg-surface-container-low focus:outline-hidden"
                  >
                    <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-full", TONS[n.ton])}>
                      <Icon name={n.icone} size="sm" />
                    </span>
                    <span className="min-w-0">
                      <span className={cn("block text-body-sm text-on-surface", !n.lue && "font-semibold")}>{n.titre}</span>
                      <span className="line-clamp-2 block text-mini text-on-surface-variant">{n.description}</span>
                      <span className="mt-1 block text-mini text-outline">
                        {n.categorie} • {n.date}
                      </span>
                    </span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => marquer(n.id, !n.lue)}
                    aria-label={n.lue ? t("Marquer « {titre} » comme non lue", { titre: n.titre }) : t("Marquer « {titre} » comme lue", { titre: n.titre })}
                    title={n.lue ? t("Marquer comme non lue") : t("Marquer comme lue")}
                    className="absolute top-space-md right-space-lg flex h-5 w-5 items-center justify-center rounded-full hover:bg-surface-container-high"
                  >
                    <span className={cn("h-2 w-2 rounded-full", n.lue ? "border border-outline-variant" : "bg-secondary")} />
                  </button>
                </li>
              ))
            )}
          </ul>

          {parametresHref && (
            <div className="border-t border-line px-space-lg py-space-sm">
              <Link href={parametresHref} role="menuitem" onClick={() => setOuvert(false)} className="flex items-center gap-1 text-body-sm font-semibold text-secondary hover:text-primary">
                <Icon name="tune" size="sm" />
                {t("Paramètres de notification")}
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
