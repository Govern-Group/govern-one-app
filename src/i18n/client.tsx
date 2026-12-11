"use client";

import { createContext, type ReactNode, useContext } from "react";
import { EN } from "./en";
import { type Dictionnaire, type Langue, LANGUE_DEFAUT, type Traducteur, traducteur, type Variables } from "./langues";

const ContexteLangue = createContext<Langue>(LANGUE_DEFAUT);

/** Fournit la langue de la page aux composants client (posé par la mise en page racine). */
export function FournisseurLangue({ langue, children }: { langue: Langue; children: ReactNode }) {
  return <ContexteLangue value={langue}>{children}</ContexteLangue>;
}

export const useLangue = () => useContext(ContexteLangue);

/** Traducteur côté client (dictionnaire anglais global, plus d’éventuels dictionnaires propres). */
export function useT(...dicos: Dictionnaire[]): Traducteur {
  return traducteur(useLangue(), ...dicos, EN);
}

/** Texte traduit, utilisable aussi bien dans un composant serveur que client : `<Tr>Enregistrer</Tr>` ; toute autre valeur est rendue telle quelle. */
export function Tr({ children, vars }: { children?: ReactNode; vars?: Variables }) {
  return <>{useT()(children, vars)}</>;
}
