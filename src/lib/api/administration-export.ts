import { cacheLife } from "next/cache";
import {
  aujourdhui,
  campagneReversibilite,
  chiffrementsExport,
  clesApi,
  connecteurs,
  conservationJours,
  debitMoParMinute,
  exportsPlanifies,
  formatsExport,
  historiqueExports,
  motifsExport,
  perimetresExport,
  planReversibilite,
} from "@/mocks/data/administration-export";
import { getFiliales, getUtilisateurs } from "@/lib/api/organisation";
import type { CentreExport, EntiteExportId, ExportHistorique } from "@/types/administration-export";

/** Utilisateur connecté (même compte que la barre du haut). */
const UTILISATEUR_COURANT = "u-okonkwo";

/** Export & réversibilité : plan de sortie, catalogue exportable, historique, planifications, API et test annuel. */
export async function getCentreExport(): Promise<CentreExport> {
  "use cache";
  cacheLife("hours");
  const [collaborateurs, filiales] = await Promise.all([getUtilisateurs(), getFiliales()]);

  const historique: ExportHistorique[] = historiqueExports.map(({ demandeurId, ...e }) => {
    if (demandeurId === null) return { ...e, demandeur: "Planificateur", demandeurFonction: `Export planifié ${e.planification ?? ""}`.trim() };
    const fiche = collaborateurs.find((u) => u.id === demandeurId);
    if (!fiche) throw new Error(`Export ${e.id} : demandeur ${demandeurId} inconnu`);
    return { ...e, demandeur: `${fiche.prenom} ${fiche.nom}`, demandeurFonction: fiche.fonction };
  });

  const courant = collaborateurs.find((u) => u.id === UTILISATEUR_COURANT);
  if (!courant) throw new Error("Utilisateur courant introuvable");

  const entites = filiales
    .filter((f): f is typeof f & { id: EntiteExportId } => f.id !== "groupe")
    .map((f) => ({ id: f.id, libelle: f.nomCourt, regulateur: f.regulateur }));

  return {
    plan: planReversibilite,
    perimetres: perimetresExport,
    entites,
    formats: formatsExport,
    chiffrements: chiffrementsExport,
    motifs: motifsExport,
    debitMoParMinute,
    conservationJours,
    historique,
    demandeurCourant: { nom: `${courant.prenom} ${courant.nom}`, fonction: courant.fonction },
    aujourdhui,
    planifies: exportsPlanifies,
    clesApi,
    connecteurs,
    campagne: campagneReversibilite,
  };
}
