"use client";

import Link from "next/link";
import { useId, useMemo, useState, useSyncExternalStore } from "react";
import { Icon } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { Notification } from "@/types/notifications";
import { useMenuDeroulant } from "./use-menu-deroulant";
import { useLangue, useT } from "@/i18n/client";
import { LOCALES } from "@/i18n/langues";
import { CADRE } from "@/i18n/en/cadre";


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
  const nonLues = liste.filter((n) => !n.lue).length;
  // « Non lues » d’abord quand il y en a ; le choix de l’utilisateur l’emporte ensuite.
  const [choix, setFiltre] = useState<"toutes" | "non-lues" | null>(null);
  const filtre = choix ?? (nonLues > 0 ? "non-lues" : "toutes");
  const affichees = filtre === "non-lues" ? liste.filter((n) => !n.lue) : liste;
  const v = VARIANTES[variante];
  const t = useT(CADRE);
  const langue = useLangue();
  const groupes = useMemo(() => grouper(affichees), [affichees]);
  const jourCourt = useMemo(() => new Intl.DateTimeFormat(LOCALES[langue], { day: "numeric", month: "short" }), [langue]);
  // Titres et groupes viennent du serveur en français : traduits ici, dans la langue de l’interface.
  const intitule = (n: Notification) => n.objet ?? t(n.titre);

  const marquer = (id: string, lue: boolean) => {
    setListe((l) => l.map((n) => (n.id === id ? { ...n, lue } : n)));
    memoriserLues([id], lue);
  };
  const toutLire = () => {
    setListe((l) => l.map((n) => ({ ...n, lue: true })));
    memoriserLues(
      liste.map((n) => n.id),
      true,
    );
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
          className="absolute top-full right-0 z-50 mt-space-sm flex w-100 flex-col overflow-hidden rounded-xl border border-line bg-surface-container-lowest shadow-popover"
        >
          <div className="flex items-center justify-between gap-space-sm px-space-lg pt-space-md pb-space-sm">
            <p className="flex items-baseline gap-space-sm">
              <span className="text-medium font-bold text-on-surface">{t("Notifications")}</span>
              {nonLues > 0 && <span className="text-body-sm text-outline tabular">{t("{n} non lues", { n: nonLues })}</span>}
            </p>
            <div className="flex gap-0.5">
              <button
                type="button"
                disabled={nonLues === 0}
                onClick={toutLire}
                aria-label={t("Tout marquer comme lu")}
                title={t("Tout marquer comme lu")}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container-high disabled:pointer-events-none disabled:text-outline-variant"
              >
                <Icon name="done_all" size="md" />
              </button>
              {parametresHref && (
                <Link
                  href={parametresHref}
                  role="menuitem"
                  onClick={() => setOuvert(false)}
                  aria-label={t("Paramètres de notification")}
                  title={t("Paramètres de notification")}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container-high"
                >
                  <Icon name="settings" size="md" />
                </Link>
              )}
            </div>
          </div>

          <div role="tablist" aria-label={t("Filtrer les notifications")} className="flex gap-space-lg border-b border-line px-space-lg">
            {(
              [
                ["non-lues", t("Non lues"), nonLues],
                ["toutes", t("Toutes"), liste.length],
              ] as const
            ).map(([id, libelle, n]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={filtre === id}
                onClick={() => setFiltre(id)}
                className={cn(
                  "-mb-px border-b-2 py-space-sm text-body-sm transition-colors",
                  filtre === id ? "border-primary-container font-semibold text-primary" : "border-transparent font-medium text-on-surface-variant hover:text-on-surface",
                )}
              >
                {libelle} <span className="font-medium text-outline tabular">{n}</span>
              </button>
            ))}
          </div>

          <div className="max-h-130 overflow-y-auto">
            {groupes.length === 0 ? (
              <div className="flex flex-col items-center gap-space-xs px-space-lg py-space-3xl text-center">
                <Icon name="notifications_off" size="2xl" className="text-outline" />
                <p className="text-body-sm text-on-surface-variant">{filtre === "non-lues" ? t("Aucune notification non lue.") : t("Aucune notification.")}</p>
              </div>
            ) : (
              groupes.map((g, i) => (
                <section key={g.libelle} aria-label={t(g.libelle)} className={cn(i > 0 && "border-t border-surface-container")}>
                  <div className="flex items-center justify-between gap-space-sm px-space-lg pt-space-md pb-1">
                    <p className={cn("text-mini font-bold tracking-wider uppercase", g.critique ? "text-on-error-container" : "text-outline")}>
                      {t(g.libelle)} · <span className="tabular">{g.items.length}</span>
                    </p>
                    {g.href && (
                      <Link href={g.href} role="menuitem" onClick={() => setOuvert(false)} className="text-body-sm font-semibold text-secondary hover:text-primary">
                        {t("Tout voir ›")}
                      </Link>
                    )}
                  </div>
                  <ul className="flex flex-col gap-0.5 px-space-sm pb-space-sm">
                    {g.items.map((n) => (
                      <li key={n.id} className="relative">
                        <Link
                          href={n.href}
                          role="menuitem"
                          onClick={() => {
                            marquer(n.id, true);
                            setOuvert(false);
                          }}
                          className="flex items-start gap-2.5 rounded-lg py-2.5 pr-space-sm pl-7 transition-colors hover:bg-surface-container-low focus:bg-surface-container-low focus:outline-hidden"
                        >
                          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                            <span className={cn("text-body-sm leading-snug", n.lue ? "font-medium text-on-surface-variant" : "font-semibold text-on-surface")}>{intitule(n)}</span>
                            <span className="text-mini text-outline tabular">{meta(n, t, jourCourt)}</span>
                          </span>
                          {n.retardJours !== undefined && n.retardJours > 0 ? (
                            <span
                              className={cn(
                                "shrink-0 rounded-full px-2 py-0.5 text-mini font-bold whitespace-nowrap tabular",
                                n.lue ? "bg-surface-container text-on-surface-variant" : "bg-error-container text-on-error-container",
                              )}
                            >
                              {t("{n} j de retard", { n: n.retardJours })}
                            </span>
                          ) : (
                            n.date && <span className="shrink-0 text-mini whitespace-nowrap text-outline">{n.date}</span>
                          )}
                        </Link>
                        <button
                          type="button"
                          onClick={() => marquer(n.id, !n.lue)}
                          aria-label={n.lue ? t("Marquer « {titre} » comme non lue", { titre: intitule(n) }) : t("Marquer « {titre} » comme lue", { titre: intitule(n) })}
                          title={n.lue ? t("Marquer comme non lue") : t("Marquer comme lue")}
                          className="absolute top-2.5 left-1 flex h-5 w-5 items-center justify-center rounded-full hover:bg-surface-container-high"
                        >
                          <span className={cn("h-2 w-2 rounded-full", n.lue ? "border border-outline-variant" : n.ton === "critique" ? "bg-error" : "bg-secondary")} />
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/** Ligne secondaire : référence et échéance, sinon la description. */
function meta(n: Notification, t: ReturnType<typeof useT>, jourCourt: Intl.DateTimeFormat) {
  if (!n.objet) return n.description;
  const date = n.echeance ? new Date(n.echeance) : null;
  const morceaux = [n.reference, date && !Number.isNaN(date.getTime()) && t("échéance {date}", { date: jourCourt.format(date) }), n.lue && t("lue")].filter(Boolean);
  return morceaux.join(" · ");
}

type Groupe = { libelle: string; items: Notification[]; rang: number; critique: boolean; href?: string };

/** Regroupe par type, groupes les plus urgents en haut, plus gros retard en tête de groupe. */
function grouper(liste: Notification[]): Groupe[] {
  const parLibelle = new Map<string, Groupe>();
  for (const n of liste) {
    const libelle = n.groupe ?? n.titre;
    const g = parLibelle.get(libelle) ?? { libelle, items: [], rang: n.rang ?? 99, critique: false };
    g.items.push(n);
    g.critique ||= n.ton === "critique";
    parLibelle.set(libelle, g);
  }
  return [...parLibelle.values()]
    .map((g) => {
      const hrefs = new Set(g.items.map((n) => n.href));
      return {
        ...g,
        href: g.items.length > 1 && hrefs.size === 1 ? g.items[0].href : undefined,
        items: [...g.items].sort((a, b) => (b.retardJours ?? -1) - (a.retardJours ?? -1)),
      };
    })
    .sort((a, b) => a.rang - b.rang);
}
