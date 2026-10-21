import type { Devise } from "@/types/anti-corruption";

/** Libellé court d'une devise tel qu'affiché après un montant. */
export const DEVISE_LIBELLES: Record<Devise, string> = { XOF: "FCFA", EUR: "EUR", USD: "USD" };

/** Groupe les milliers avec une espace (« 75 000 »), comme dans les maquettes. */
export function formatNombre(valeur: number): string {
  return String(Math.round(valeur)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

/** Montant suivi de sa devise (« 35 000 FCFA »). */
export function formatMontant(valeur: number, devise: Devise): string {
  return `${formatNombre(valeur)} ${DEVISE_LIBELLES[devise]}`;
}

/** Lit un montant saisi librement (« 75 000 », « 75000,50 »). */
export function lireMontant(saisie: string): number {
  const nettoye = saisie.replace(/[\s  ]/g, "").replace(",", ".");
  const valeur = Number.parseFloat(nettoye);
  return Number.isFinite(valeur) ? valeur : 0;
}
