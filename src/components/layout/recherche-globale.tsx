"use client";

import { useRouter } from "next/navigation";
import { useT } from "@/i18n/client";
import { CADRE } from "@/i18n/en/cadre";
import { useEffect, useRef } from "react";
import { Icon } from "@/components/ui";

/** Champ de recherche de la barre du haut : Ctrl+K (ou ⌘K) le sélectionne, Entrée ouvre les résultats. */
export function RechercheGlobale() {
  const t = useT(CADRE);
  const router = useRouter();
  const champ = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const surTouche = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        champ.current?.focus();
        champ.current?.select();
      }
    };
    window.addEventListener("keydown", surTouche);
    return () => window.removeEventListener("keydown", surTouche);
  }, []);

  return (
    <form
      role="search"
      action="/recherche"
      onSubmit={(e) => {
        e.preventDefault();
        const q = champ.current?.value.trim() ?? "";
        if (q.length >= 2) router.push(`/recherche?q=${encodeURIComponent(q)}`);
      }}
      className="relative flex items-center"
    >
      <Icon name="search" className="pointer-events-none absolute left-space-md text-on-surface-variant" />
      <input
        ref={champ}
        type="search"
        name="q"
        minLength={2}
        aria-label={t("Recherche globale")}
        placeholder={t("Rechercher obligation, risque, preuve...")}
        className="h-input w-80 rounded-lg border border-outline-variant/70 bg-surface-container-lowest pr-14 pl-9 text-body-sm text-on-surface transition-all placeholder:text-on-surface-variant focus:border-primary-container focus:ring-1 focus:ring-primary-container focus:outline-hidden"
      />
      <kbd className="pointer-events-none absolute right-space-md rounded border border-outline-variant/50 bg-surface-container px-1.5 py-0.5 text-mini text-on-surface-variant">Ctrl+K</kbd>
    </form>
  );
}
