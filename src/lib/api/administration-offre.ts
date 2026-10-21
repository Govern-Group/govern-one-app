import { cacheLife } from "next/cache";
import {
  consommationDetails,
  coordonneesFacturation,
  factures,
  lignesComparaison,
  modulesOffre,
  moyensPaiement,
  offresCatalogue,
  offreSouscrite,
  quotas,
  situationPacks,
} from "@/mocks/data/administration-offre";
import { getAnnuaireUtilisateurs } from "@/lib/api/administration";
import { getEspaceGovernAI } from "@/lib/api/govern-ai";
import { getFiliales } from "@/lib/api/organisation";
import { getCataloguePacks } from "@/lib/api/packs";
import type { Consommation, FactureCalculee, OffreFactures, PackOffre } from "@/types/administration-offre";

const ORDRE_ETAT: Record<PackOffre["etat"], number> = { inclus: 0, option: 1, essai: 2, disponible: 3 };

/**
 * Offre & factures du tenant : contrat, modules et packs, consommation des quotas (sièges de l'annuaire,
 * entités du groupe, requêtes Govern AI), comparaison des offres et historique de facturation.
 */
export async function getOffreFactures(): Promise<OffreFactures> {
  "use cache";
  cacheLife("hours");
  const [annuaire, filiales, governAi, catalogue] = await Promise.all([getAnnuaireUtilisateurs(), getFiliales(), getEspaceGovernAI(), getCataloguePacks()]);

  const montantAnnuelHt = offreSouscrite.lignes.reduce((s, l) => s + l.montantHt, 0);

  const packs: PackOffre[] = catalogue.packs
    .map((p) => {
      const situation = situationPacks[p.id] ?? { etat: "disponible" as const, detail: "Disponible en option" };
      return { id: p.id, titre: p.titreCourt, autorite: p.autoriteCourte, ...situation };
    })
    .sort((a, b) => ORDRE_ETAT[a.etat] - ORDRE_ETAT[b.etat]);

  const consommation: Consommation[] = [
    { id: "sieges", libelle: "Sièges utilisateurs", icone: "group", utilise: annuaire.totalMembres, quota: quotas.sieges, unite: "sièges", detail: consommationDetails.sieges },
    { id: "entites", libelle: "Entités juridiques", icone: "account_balance", utilise: filiales.length, quota: quotas.entites, unite: "entités", detail: consommationDetails.entites },
    {
      id: "stockage",
      libelle: "Stockage de preuves",
      icone: "inventory_2",
      utilise: quotas.stockage.utilise,
      quota: quotas.stockage.quota,
      unite: "Go",
      detail: consommationDetails.stockage,
      decimales: 1,
    },
    {
      id: "govern-ai",
      libelle: "Requêtes Govern AI",
      icone: "auto_awesome",
      utilise: governAi.usage.utilisees,
      quota: governAi.usage.quota,
      unite: "requêtes",
      detail: consommationDetails["govern-ai"],
    },
  ];

  const facturesCalculees: FactureCalculee[] = factures.map((f) => {
    const montantHt = f.lignes.reduce((s, l) => s + l.quantite * l.prixUnitaireHt, 0);
    const tva = Math.round(montantHt * offreSouscrite.tauxTva);
    return { ...f, montantHt, tva, montantTtc: montantHt + tva };
  });

  return {
    offre: { ...offreSouscrite, montantAnnuelHt, montantAnnuelEur: Math.round(montantAnnuelHt / offreSouscrite.pariteEur) },
    modules: modulesOffre,
    packs,
    consommation,
    catalogue: { offres: offresCatalogue, lignes: lignesComparaison },
    factures: facturesCalculees,
    moyensPaiement,
    coordonnees: coordonneesFacturation,
  };
}
