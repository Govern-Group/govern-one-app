"use client";

import { useTransition } from "react";
import Image from "next/image";
import { cn } from "@/lib/cn";
import { useLangue, useT } from "@/i18n/client";
import { LANGUES, NOMS_LANGUES, type Langue } from "@/i18n/langues";
import { basculerLangue } from "./actions-langue";

/** Drapeau affiché pour chaque langue (l’anglais suit le drapeau des États-Unis). */
const DRAPEAUX: Record<Langue, string> = { fr: "/images/drapeaux/fr.svg", en: "/images/drapeaux/us.svg" };

/** Sélecteur de langue de la barre du haut : FR | EN, effet immédiat (rechargement complet). */
export function SelecteurLangue() {
  const t = useT();
  const actuelle = useLangue();
  const [enCours, demarrer] = useTransition();

  function choisir(langue: Langue) {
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
    <div
      role="radiogroup"
      aria-label={t("Langue de l’interface")}
      aria-busy={enCours || undefined}
      className={cn("flex h-9 items-center gap-0.5 rounded-lg border border-outline-variant/60 bg-surface-container-low p-0.5", enCours && "opacity-70")}
    >
      {LANGUES.map((l) => {
        const choisie = l === actuelle;
        return (
          <button
            key={l}
            type="button"
            role="radio"
            aria-checked={choisie}
            title={NOMS_LANGUES[l]}
            aria-label={NOMS_LANGUES[l]}
            disabled={enCours}
            onClick={() => choisir(l)}
            className={cn(
              "flex h-full items-center justify-center rounded px-2 transition-all",
              choisie ? "bg-surface-container-lowest shadow-popover ring-2 ring-primary-container" : "opacity-55 grayscale-[60%] hover:bg-surface-container hover:opacity-100 hover:grayscale-0",
            )}
          >
            <Image src={DRAPEAUX[l]} alt="" width={27} height={18} className="h-4.5 w-6.75 rounded object-cover shadow-hairline" unoptimized />
          </button>
        );
      })}
    </div>
  );
}
