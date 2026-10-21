const NOMBRE = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 });

/** Nombre au format français (espace fine des milliers, virgule décimale). */
export function formatNombre(valeur: number, decimales?: number) {
  if (decimales === undefined) return NOMBRE.format(valeur);
  return new Intl.NumberFormat("fr-FR", { minimumFractionDigits: decimales, maximumFractionDigits: decimales }).format(valeur);
}

/** Montant exprimé en millions de FCFA (ex. « 42,5 M FCFA »). */
export function formatMillionsFcfa(millions: number) {
  return `${formatNombre(millions)} M FCFA`;
}

/** Pourcentage arrondi (ex. « 94 % »). */
export function formatPourcentage(valeur: number, decimales = 0) {
  return `${formatNombre(valeur, decimales)} %`;
}
