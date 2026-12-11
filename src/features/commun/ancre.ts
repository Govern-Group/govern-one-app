"use client";

import { useEffect, useRef } from "react";

/** Ancre d’un bouton tirée de son libellé français : « Verser une preuve » → `verser-une-preuve`. */
export const ancreDe = (libelle: string) =>
  libelle
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/**
 * Ouvre la fenêtre d’un bouton quand l’adresse porte son ancre (`/preuves#verser-une-preuve`),
 * comme le font les actions rapides de la recherche globale ; l’ancre est retirée ensuite.
 */
export function useOuvrirSurAncre(
  ancre: string | undefined,
  ouvrir: () => void,
) {
  const rappel = useRef(ouvrir);
  useEffect(() => {
    rappel.current = ouvrir;
  });
  useEffect(() => {
    if (!ancre) return;
    const verifier = () => {
      if (decodeURIComponent(window.location.hash.slice(1)) !== ancre) return;
      window.history.replaceState(
        window.history.state,
        "",
        window.location.pathname + window.location.search,
      );
      rappel.current();
    };
    verifier();
    window.addEventListener("hashchange", verifier);
    return () => window.removeEventListener("hashchange", verifier);
  }, [ancre]);
}
