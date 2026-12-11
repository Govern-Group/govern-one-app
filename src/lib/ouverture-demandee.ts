"use client";

import { useEffect, useRef } from "react";

const EVENEMENT = "govern:ouvrir";

/** Demande l’ouverture d’une fenêtre de la page (même clé que `?ouvrir=`), sans recharger. */
export function demanderOuverture(cle: string) {
  window.dispatchEvent(new CustomEvent(EVENEMENT, { detail: cle }));
}

/**
 * Ouvre une fenêtre demandée par l'adresse (`?ouvrir=coter`, `?ouvrir=modifier`…), par exemple depuis le menu
 * « ⋯ » du registre. Le paramètre est retiré de l'adresse aussitôt lu : un rechargement ne rouvre pas la fenêtre.
 * Répond aussi à `demanderOuverture(cle)` depuis la page. Sans effet si `cle` est absente (action non permise).
 */
export function useOuvertureDemandee(cle: string | undefined, ouvrir: () => void) {
  const rappel = useRef(ouvrir);
  useEffect(() => {
    rappel.current = ouvrir;
  });
  useEffect(() => {
    if (!cle) return;
    const url = new URL(window.location.href);
    if (url.searchParams.get("ouvrir") === cle) {
      url.searchParams.delete("ouvrir");
      window.history.replaceState(window.history.state, "", url);
      rappel.current();
    }
    const ecouter = (e: Event) => {
      if ((e as CustomEvent<string>).detail === cle) rappel.current();
    };
    window.addEventListener(EVENEMENT, ecouter);
    return () => window.removeEventListener(EVENEMENT, ecouter);
  }, [cle]);
}
