/** Taux de conversion fixe XOF → EUR (parité CFA). */
export const XOF_PAR_EUR = 655.957;

/** Montant à la française avec espaces insécables (« 4 500 000 »). */
export function montant(n: number) {
  return n.toLocaleString("fr-FR", { maximumFractionDigits: 0 }).replace(/\s/g, " ");
}

/** Contre-valeur en euros, arrondie à l'unité (ou à la dizaine pour les gros montants). */
export function enEuros(xof: number, pas = 1) {
  return montant(Math.round(xof / XOF_PAR_EUR / pas) * pas);
}

/** Pourcentage avec une décimale (58.3). */
export function pourcent(part: number, total: number) {
  return ((part / total) * 100).toFixed(1);
}
