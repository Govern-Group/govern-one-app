"use server";

import { rechercherTout, type ResultatObjet } from "@/lib/api/recherche";
import { modeApi } from "@/lib/server/backend";
import { getIdentiteConnectee } from "@/lib/api/session";
import {
  ACTIONS_RAPIDES,
  PAGES_INDEXEES,
  correspond,
  termesDe,
  type ActionRapide,
  type PageIndexee,
} from "./index-pages";

export type GroupeInstantane = {
  type: string;
  total: number;
  objets: ResultatObjet[];
};
export type ResultatsInstantanes = {
  pages: PageIndexee[];
  totalPages: number;
  groupes: GroupeInstantane[];
  actions: ActionRapide[];
  total: number;
};

const FREQUENTES = ["/actions", "/preuves", "/risques", "/rapports"];
const PAR_TYPE = 3;

async function autorisations() {
  const modules = modeApi() ? (await getIdentiteConnectee()).modules : null;
  return (cle?: string) => !cle || !modules || modules.includes(cle);
}

/**
 * Résultats de la fenêtre de recherche (Ctrl K), pendant la frappe : 5 pages, 3 objets par famille, actions rapides.
 * Sans requête : pages fréquentes ; « > » seul ou suivi de mots : actions rapides uniquement.
 */
export async function rechercheInstantanee(
  brut: string,
): Promise<ResultatsInstantanes> {
  const q = brut.trim();
  if (q.startsWith(">")) {
    const autorise = await autorisations();
    const termes = termesDe(q.slice(1));
    const actions = ACTIONS_RAPIDES.filter(
      (a) =>
        autorise(a.cle) &&
        (!termes.length || correspond(termes, a.libelle, a.module)),
    );
    return { pages: [], totalPages: 0, groupes: [], actions, total: 0 };
  }
  if (q.length < 2) {
    const autorise = await autorisations();
    const pages = FREQUENTES.map((h) =>
      PAGES_INDEXEES.find((p) => p.href === h),
    ).filter((p): p is PageIndexee => !!p && autorise(p.cle));
    return { pages, totalPages: 0, groupes: [], actions: [], total: 0 };
  }
  const { pages, actions, objets } = await rechercherTout(q);
  const groupes: GroupeInstantane[] = [];
  for (const o of objets) {
    const g =
      groupes.find((x) => x.type === o.type) ??
      groupes[groupes.push({ type: o.type, total: 0, objets: [] }) - 1];
    g.total += 1;
    if (g.objets.length < PAR_TYPE) g.objets.push(o);
  }
  return {
    pages: pages.slice(0, 5),
    totalPages: pages.length,
    groupes,
    actions: actions.slice(0, 3),
    total: pages.length + objets.length,
  };
}
