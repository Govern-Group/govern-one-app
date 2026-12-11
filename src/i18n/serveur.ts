import "server-only";
import { cookies, headers } from "next/headers";
import { lang } from "next/root-params";
import { EN } from "./en";
import { COOKIE_LANGUE, type Dictionnaire, estLangue, type Langue, LANGUE_DEFAUT, langueNavigateur, type Traducteur, traducteur } from "./langues";

/** Langue de la page (segment racine `[lang]`, posé par le proxy), lisible dans tout composant serveur. */
export async function getLangue(): Promise<Langue> {
  const l = await lang();
  return estLangue(l) ? l : LANGUE_DEFAUT;
}

/** Traducteur de la page : dictionnaires du module, puis textes communs. */
export async function getT(...dicos: Dictionnaire[]): Promise<Traducteur> {
  return traducteur(await getLangue(), ...dicos, EN);
}

/**
 * Langue de la requête, pour les actions serveur et les routes (où `next/root-params` n’est pas disponible) :
 * cookie de langue du compte, sinon celle du navigateur.
 */
export async function getLangueRequete(): Promise<Langue> {
  const c = (await cookies()).get(COOKIE_LANGUE)?.value;
  return estLangue(c) ? c : langueNavigateur((await headers()).get("accept-language"));
}

/** Traducteur d’une action serveur ou d’une route. */
export async function getTRequete(...dicos: Dictionnaire[]): Promise<Traducteur> {
  return traducteur(await getLangueRequete(), ...dicos, EN);
}
