"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";
import Image from "next/image";
import { Icon } from "@/components/ui";
import { cn } from "@/lib/cn";
import { useLangue, useT } from "@/i18n/client";
import { LANGUES, NOMS_LANGUES, type Langue } from "@/i18n/langues";
import { basculerLangue } from "./actions-langue";

/** Drapeau de chaque langue (l’anglais suit le drapeau des États-Unis, cadré sur le canton étoilé). */
const DRAPEAUX: Record<Langue, { src: string; cadrage: string }> = {
  fr: { src: "/images/drapeaux/fr.svg", cadrage: "object-center" },
  en: { src: "/images/drapeaux/us.svg", cadrage: "object-left" },
};

/** Drapeau rond d’une langue. */
export function DrapeauRond({ langue, className }: { langue: Langue; className?: string }) {
  const d = DRAPEAUX[langue];
  return <Image src={d.src} alt="" width={20} height={20} unoptimized className={cn("h-5 w-5 shrink-0 rounded-cercle object-cover ring-1 ring-line", d.cadrage, className)} />;
}

/** Choix de langue « FR ▾ » : un menu liste les langues, drapeau rond devant chacune ; effet immédiat (rechargement complet). */
export function SelecteurLangue({ className }: { className?: string }) {
  const t = useT();
  const actuelle = useLangue();
  const menuId = useId();
  const conteneur = useRef<HTMLDivElement>(null);
  const bouton = useRef<HTMLButtonElement>(null);
  const [ouvert, setOuvert] = useState(false);
  const [enCours, demarrer] = useTransition();

  // Fermeture au clic extérieur et sur Échap (le focus revient au bouton).
  useEffect(() => {
    if (!ouvert) return;
    const dehors = (e: PointerEvent) => {
      if (!conteneur.current?.contains(e.target as Node)) setOuvert(false);
    };
    const echap = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOuvert(false);
      bouton.current?.focus();
    };
    document.addEventListener("pointerdown", dehors);
    document.addEventListener("keydown", echap);
    return () => {
      document.removeEventListener("pointerdown", dehors);
      document.removeEventListener("keydown", echap);
    };
  }, [ouvert]);

  function choisir(langue: Langue) {
    setOuvert(false);
    if (langue === actuelle || enCours) return;
    demarrer(async () => {
      const { ok } = await basculerLangue(langue);
      if (!ok) return;
      // L’adresse reste sans préfixe de langue : le proxy sert la page dans la langue mémorisée.
      const { pathname, search, hash } = window.location;
      const sansLangue = pathname.replace(new RegExp(`^/(${LANGUES.join("|")})(?=/|$)`), "") || "/";
      window.location.assign(sansLangue + search + hash);
    });
  }

  return (
    <div ref={conteneur} className={cn("relative", className)}>
      <button
        ref={bouton}
        type="button"
        aria-haspopup="menu"
        aria-expanded={ouvert}
        aria-controls={ouvert ? menuId : undefined}
        aria-label={t("Langue de l’interface")}
        title={NOMS_LANGUES[actuelle]}
        aria-busy={enCours || undefined}
        disabled={enCours}
        onClick={() => setOuvert((o) => !o)}
        className="flex h-9 items-center gap-1.5 rounded-lg px-2 text-label-sm font-semibold text-ink transition-colors hover:bg-surface-container-low disabled:opacity-70"
      >
        <Icon name="translate" size="sm" />
        <DrapeauRond langue={actuelle} />
        <Icon name="expand_more" size="sm" className={cn("transition-transform", ouvert && "rotate-180")} />
      </button>
      {ouvert && (
        <ul
          id={menuId}
          role="menu"
          aria-label={t("Langue de l’interface")}
          className="absolute end-0 top-full z-50 mt-1 min-w-40 rounded-xl border border-line bg-surface-container-lowest p-1 shadow-popover"
        >
          {LANGUES.map((l) => (
            <li key={l} role="none">
              <button
                type="button"
                role="menuitemradio"
                aria-checked={l === actuelle}
                lang={l}
                onClick={() => choisir(l)}
                className="flex w-full items-center gap-space-sm rounded-lg px-space-sm py-1.5 text-body-sm text-ink transition-colors hover:bg-surface-container-low"
              >
                <DrapeauRond langue={l} />
                <span className="flex-1 text-start">{NOMS_LANGUES[l]}</span>
                {l === actuelle && <Icon name="check" size="sm" className="text-primary-container" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
