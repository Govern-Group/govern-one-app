/*
 * Lecture tolérante des réponses non typées de l’API (`response: unknown` dans le contrat généré) :
 * chaque champ est lu avec des noms de repli, sans jamais lever d’erreur.
 */

export type Brut = Record<string, unknown>;

export const texte = (v: unknown): string => (typeof v === "string" ? v : typeof v === "number" ? String(v) : "");
export const nombre = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);
export const booleen = (v: unknown): boolean => v === true;
export const objet = (v: unknown): Brut => (v && typeof v === "object" && !Array.isArray(v) ? (v as Brut) : {});
/** Liste : tableau nu, ou `{ items }` / `{ data }` / `{ results }`. */
export const liste = (v: unknown): Brut[] => {
  if (Array.isArray(v)) return v as Brut[];
  const o = objet(v);
  const l = o.items ?? o.data ?? o.results;
  return (Array.isArray(l) ? l : []) as Brut[];
};
export const id = (o: Brut): string => texte(o.id ?? o._id);
export const jour = (v: unknown): string => (texte(v) ? new Date(texte(v)).toLocaleDateString("fr-FR") : "");
export const dateHeure = (v: unknown): string => (texte(v) ? new Date(texte(v)).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" }) : "");
export const iso = (v: unknown): string => texte(v).slice(0, 10);
/** Premier champ non vide parmi plusieurs noms. */
export const premier = (o: Brut, ...cles: string[]): unknown => {
  for (const c of cles) if (o[c] !== undefined && o[c] !== null && o[c] !== "") return o[c];
  return undefined;
};
export const champ = (form: FormData, nom: string): string => String(form.get(nom) ?? "").trim();
