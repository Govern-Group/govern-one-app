import "server-only";
import {
  ACTIONS_RAPIDES,
  PAGES_INDEXEES,
  correspond,
  termesDe,
} from "@/features/recherche/index-pages";
import { modeApi } from "@/lib/server/backend";
import { rechercherDemo } from "./recherche-demo";
import { rechercherReel } from "./recherche-reelle";
import type { ResultatsRecherche } from "./recherche-types";
import { getIdentiteConnectee } from "./session";

export type { ResultatObjet, ResultatsRecherche } from "./recherche-types";

/**
 * Recherche globale : pages et onglets, actions rapides et objets métier correspondant à tous les termes.
 * Avec l’API, seuls les modules de l’offre de l’utilisateur sont proposés ; en démonstration, tous.
 */
export async function rechercherTout(q: string): Promise<ResultatsRecherche> {
  const termes = termesDe(q);
  if (!q.trim() || termes.join("").length < 2)
    return { pages: [], actions: [], objets: [] };
  const modules = modeApi() ? (await getIdentiteConnectee()).modules : null;
  const autorise = (cle?: string) => !cle || !modules || modules.includes(cle);
  const pages = PAGES_INDEXEES.filter(
    (p) => autorise(p.cle) && correspond(termes, p.libelle, p.module, p.mots),
  );
  const actions = ACTIONS_RAPIDES.filter(
    (a) => autorise(a.cle) && correspond(termes, a.libelle, a.module),
  );
  const objets = modules
    ? await rechercherReel(termes, modules)
    : await rechercherDemo(termes);
  return { pages, actions, objets };
}
