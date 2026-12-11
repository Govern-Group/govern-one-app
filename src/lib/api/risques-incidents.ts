import { cacheLife } from "next/cache";
import { modeApi } from "@/lib/server/backend";
import { getActionsIncident, getRegistreIncidentsReel } from "./risques-incidents-reels";
import { entitesFiltre, proprietairesRisques, risques } from "@/mocks/data/risques";
import { appetencePertesAnnuelle, categoriesBale, incidents } from "@/mocks/data/risques-incidents";
import type { IncidentDetaille, RegistreIncidents } from "@/types/risques-incidents";

/** Date au format JJ/MM/AAAA → nombre de jours depuis l'époque. */
function jours(date: string) {
  const [j, m, a] = date.split("/").map(Number);
  return Date.UTC(a, m - 1, j) / 86_400_000;
}

const arrondi = (n: number) => Math.round(n * 10) / 10;
const MOIS = ["Janvier 2025", "Février 2025", "Mars 2025"];

/** Base des incidents : API réelle si configurée, sinon maquettes. */
export async function getRegistreIncidents(): Promise<RegistreIncidents> {
  return modeApi() ? getRegistreIncidentsReel() : getRegistreIncidentsMock();
}

/** Maquettes : incidents et pertes de l'exercice, du plus récent au plus ancien. */
async function getRegistreIncidentsMock(): Promise<RegistreIncidents> {
  "use cache";
  cacheLife("hours");
  const liste: IncidentDetaille[] = incidents
    .map((i) => ({
      ...i,
      perteNette: arrondi(i.perteBrute - i.recuperation),
      categorieLibelle: categoriesBale.find((c) => c.id === i.categorie)?.libelle ?? "",
      entiteLibelle: entitesFiltre.find((e) => e.id === i.entite)?.libelle ?? "",
      risqueLibelle: risques.find((r) => r.id === i.risqueId)?.libelle ?? "",
      declarant: proprietairesRisques.find((p) => p.utilisateurId === i.declarantId) ?? proprietairesRisques[0],
    }))
    .sort((a, b) => jours(b.survenance) - jours(a.survenance));
  const somme = (f: (i: IncidentDetaille) => number) => arrondi(liste.reduce((t, i) => t + f(i), 0));
  return {
    incidents: liste,
    categories: categoriesBale,
    mois: MOIS.map((libelle, m) => {
      const duMois = liste.filter((i) => Number(i.survenance.split("/")[1]) === m + 1);
      return { libelle, nombre: duMois.length, perteNette: arrondi(duMois.reduce((t, i) => t + i.perteNette, 0)) };
    }),
    synthese: {
      total: liste.length,
      majeurs: liste.filter((i) => i.gravite === "majeur").length,
      ouverts: liste.filter((i) => i.statut !== "clos").length,
      perteBrute: somme((i) => i.perteBrute),
      recuperation: somme((i) => i.recuperation),
      perteNette: somme((i) => i.perteNette),
      appetenceAnnuelle: appetencePertesAnnuelle,
      declaresRegulateur: liste.filter((i) => i.declarationRegulateur).length,
      delaiDetectionMoyen: arrondi(liste.reduce((t, i) => t + jours(i.detection) - jours(i.survenance), 0) / liste.length),
    },
  };
}

/** Page d’un incident : l’incident (par référence ou identifiant), les listes de son suivi et ses actions rattachées. */
export async function getDetailIncident(id: string) {
  const registre = await getRegistreIncidents();
  const incident = registre.incidents.find((i) => i.id === id || i.api?.id === id);
  if (!incident) return null;
  const actions = incident.api ? await getActionsIncident(incident.api.actions) : [];
  return { incident, suivi: registre.suivi ?? null, actions };
}
