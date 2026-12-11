import type { Dictionnaire } from "../langues";
import { CADRE } from "./cadre";
import { COMMUN } from "./commun";
import { TEXTES } from "./textes";

/** Dictionnaire anglais de l’application (texte français → traduction). */
export const EN: Dictionnaire = { ...TEXTES, ...COMMUN, ...CADRE };
