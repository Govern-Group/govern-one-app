import { cacheLife } from "next/cache";
import { entitesFiltre, proprietairesRisques, risques, syntheseRegistre } from "@/mocks/data/risques";
import { campagneEnCours, commentairesRevue, echeanceCampagne, historiqueCampagnes, phasesCampagne } from "@/mocks/data/risques-campagnes";
import type { CampagneEnCours, RevueRisque } from "@/types/risques-campagnes";

/** Campagne de revue en cours (situation au 17/03/2025) : les revues soumises en mars restent à valider par la 2nde ligne. */
export async function getCampagneEnCours(): Promise<CampagneEnCours> {
  "use cache";
  cacheLife("hours");
  const aValider = new Set(
    risques
      .filter((r) => r.derniereRevue.endsWith("/03/2025") && Number(r.derniereRevue.slice(0, 2)) <= 17)
      .sort((a, b) => b.residuel.score - a.residuel.score || a.id.localeCompare(b.id))
      .slice(0, syntheseRegistre.campagne.revuesEnCours)
      .map((r) => r.id),
  );
  const revues: RevueRisque[] = risques.map((r) => ({
    risqueId: r.id,
    libelle: r.libelle,
    proprietaire: proprietairesRisques.find((p) => p.utilisateurId === r.proprietaireId) ?? proprietairesRisques[0],
    entites: r.entites,
    niveau: r.residuel.niveau,
    score: r.residuel.score,
    tendance: r.tendance,
    dateRevue: r.derniereRevue,
    statut: aValider.has(r.id) ? "soumise" : "validee",
    commentaire: commentairesRevue[r.tendance],
  }));
  revues.sort((a, b) => (a.statut === b.statut ? b.score - a.score || a.risqueId.localeCompare(b.risqueId) : a.statut === "soumise" ? -1 : 1));
  const validees = revues.filter((r) => r.statut === "validee").length;
  const aggraves = revues.filter((r) => r.tendance === "hausse").length;
  const ameliores = revues.filter((r) => r.tendance === "baisse").length;
  return {
    campagne: { ...campagneEnCours, risques: revues.length, taux: Math.round((validees / revues.length) * 100), reevaluations: aggraves + ameliores },
    historique: historiqueCampagnes,
    phases: phasesCampagne,
    revues,
    echeance: echeanceCampagne.date,
    joursRestants: echeanceCampagne.joursRestants,
    parProprietaire: proprietairesRisques.map((p) => {
      const liste = revues.filter((r) => r.proprietaire.utilisateurId === p.utilisateurId);
      return { proprietaire: p, total: liste.length, validees: liste.filter((r) => r.statut === "validee").length };
    }),
    parEntite: entitesFiltre
      .filter((e) => e.id !== "groupe")
      .map((e) => {
        const liste = revues.filter((r) => r.entites.includes(e.id));
        return { id: e.id, libelle: e.libelle, total: liste.length, validees: liste.filter((r) => r.statut === "validee").length };
      }),
    synthese: { total: revues.length, validees, soumises: revues.length - validees, aggraves, ameliores },
  };
}
