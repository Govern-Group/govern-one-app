import type { Dictionnaire } from "../langues";
import { CADRE } from "./cadre";
import { RECHERCHE } from "./recherche";
import { COMMUN } from "./commun";
import { SUIVI } from "./suivi";
import { TEXTES } from "./textes";

/** Dictionnaire anglais de l’application (texte français → traduction). */
export const EN: Dictionnaire = { ...RECHERCHE, ...SUIVI, ...TEXTES, ...COMMUN, ...CADRE };
