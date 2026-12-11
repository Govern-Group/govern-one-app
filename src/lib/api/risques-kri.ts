import { cacheLife } from "next/cache";
import { modeApi } from "@/lib/server/backend";
import { getTableauKriReel, getVersionsSeuilsKri } from "./risques-kri-reels";
import { categoriesRisques, entitesFiltre, proprietairesRisques, risques } from "@/mocks/data/risques";
import { kris, periodesKri } from "@/mocks/data/risques-kri";
import { statutKri } from "@/lib/kri";
import type { Kri, KriDetaille, StatutKri, TableauKri } from "@/types/risques-kri";

const ORDRE_STATUT: Record<StatutKri, number> = { alerte: 0, "non-mesure": 1, vigilance: 2, normal: 3 };

function detailler(k: Kri): KriDetaille {
  const valeur = k.historique[k.historique.length - 1];
  const precedente = k.historique[k.historique.length - 2];
  const risque = risques.find((r) => r.id === k.risqueId);
  return {
    ...k,
    valeur,
    statut: statutKri(k, valeur),
    variation: precedente ? Math.round(((valeur - precedente) / precedente) * 1000) / 10 : 0,
    proprietaire: proprietairesRisques.find((p) => p.utilisateurId === k.proprietaireId) ?? proprietairesRisques[0],
    risqueLibelle: risque?.libelle ?? "",
    categorieLibelle: categoriesRisques.find((c) => c.id === k.categorie)?.libelle ?? "",
    entiteLibelle: entitesFiltre.find((e) => e.id === k.entite)?.libelle ?? "",
  };
}

/** Tableau de bord des indicateurs clés de risque (API réelle si configurée, sinon maquettes). */
export async function getTableauKri(): Promise<TableauKri> {
  return modeApi() ? getTableauKriReel() : getTableauKriMock();
}

/** Maquettes : alertes d'abord, puis vigilance, puis par code. */
async function getTableauKriMock(): Promise<TableauKri> {
  "use cache";
  cacheLife("hours");
  const liste = kris.map(detailler).sort((a, b) => ORDRE_STATUT[a.statut] - ORDRE_STATUT[b.statut] || a.code.localeCompare(b.code));
  const aTemps = liste.filter((k) => k.aTemps).length;
  return {
    kris: liste,
    periodes: periodesKri,
    synthese: {
      total: liste.length,
      automatiques: liste.filter((k) => k.collecte === "Automatique").length,
      alertes: liste.filter((k) => k.statut === "alerte").length,
      vigilances: liste.filter((k) => k.statut === "vigilance").length,
      aTemps,
      tauxCollecte: Math.round((aTemps / liste.length) * 100),
    },
  };
}

/** Page d’un indicateur : l’indicateur (par code ou identifiant), ses périodes, les responsables possibles et ses versions de seuils. */
export async function getDetailKri(code: string) {
  const tableau = await getTableauKri();
  const kri = tableau.kris.find((k) => k.code === code || k.api?.id === code);
  if (!kri) return null;
  const versions = kri.api ? await getVersionsSeuilsKri(kri.api.id) : [];
  return { kri, periodes: kri.api ? kri.api.periodes : tableau.periodes, responsables: tableau.responsables ?? [], versions };
}
