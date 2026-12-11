/**
 * Langues de Govern One : français (langue source) et anglais.
 *
 * Les textes s’écrivent en français dans le code ; un dictionnaire anglais associe chaque texte français
 * à sa traduction. Un texte absent du dictionnaire s’affiche en français (jamais de clé brute à l’écran).
 * Variables : `t("{n} décision(s)", { n: 3 })`.
 */
export const LANGUES = ["fr", "en"] as const;
export type Langue = (typeof LANGUES)[number];
export const LANGUE_DEFAUT: Langue = "fr";
/** Cookie de langue (choix explicite). */
export const COOKIE_LANGUE = "g1-langue";
/** Locale de mise en forme des dates et nombres. */
export const LOCALES: Record<Langue, string> = { fr: "fr-FR", en: "en-GB" };
export const NOMS_LANGUES: Record<Langue, string> = { fr: "Français", en: "English" };

export type Dictionnaire = Readonly<Record<string, string>>;
export type Variables = Record<string, unknown>;
/** Traduit un texte français ; toute autre valeur (nombre, nœud, donnée de l’API) est rendue telle quelle. */
export type Traducteur = {
  (fr: string, vars?: Variables): string;
  <T>(valeur: T, vars?: Variables): T;
};

export const estLangue = (v: unknown): v is Langue => v === "fr" || v === "en";

/** Traducteur d’une langue, sur un ou plusieurs dictionnaires (le premier qui connaît le texte l’emporte). */
export function traducteur(langue: Langue, ...dicos: Dictionnaire[]): Traducteur {
  return ((fr: unknown, vars?: Variables) => {
    if (typeof fr !== "string") return fr;
    const s = langue === "fr" ? fr : (dicos.find((d) => Object.hasOwn(d, fr))?.[fr] ?? fr);
    return vars ? s.replace(/\{(\w+)\}/g, (m, k: string) => (Object.hasOwn(vars, k) ? String(vars[k] ?? "") : m)) : s;
  }) as Traducteur;
}

/** Langue préférée d’après l’en-tête `Accept-Language` (français par défaut). */
export function langueNavigateur(entete: string | null | undefined): Langue {
  const choix = (entete ?? "")
    .split(",")
    .map((x) => {
      const [code, q] = x.trim().split(";q=");
      return { code: code.slice(0, 2).toLowerCase(), q: q ? Number(q) : 1 };
    })
    .filter((x) => estLangue(x.code))
    .sort((a, b) => b.q - a.q);
  return (choix[0]?.code as Langue | undefined) ?? LANGUE_DEFAUT;
}
