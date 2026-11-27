import { cacheLife } from "next/cache";
import { comptes, onboarding, politiqueSecurite, totalMembres } from "@/mocks/data/administration";
import { getUtilisateurs } from "@/lib/api/organisation";
import { modeApi } from "@/lib/server/backend";
import type { AnnuaireUtilisateurs, CompteUtilisateur } from "@/types/administration";
import { getAnnuaireReel } from "./administration-reels";

/** Annuaire des comptes : API réelle si `API_URL` est définie, sinon mocks. */
export async function getAnnuaireUtilisateurs(): Promise<AnnuaireUtilisateurs> {
  return modeApi() ? getAnnuaireReel() : getAnnuaireMock();
}

/** Annuaire mocké : données d'administration complétées par les fiches collaborateurs. */
async function getAnnuaireMock(): Promise<AnnuaireUtilisateurs> {
  "use cache";
  cacheLife("hours");
  const collaborateurs = await getUtilisateurs();
  const liste: CompteUtilisateur[] = comptes.map(({ identite, utilisateurId, ...compte }) => {
    const fiche = collaborateurs.find((u) => u.id === utilisateurId);
    const id = fiche ?? identite;
    if (!id) throw new Error(`Compte ${compte.id} sans identité`);
    return { ...compte, prenom: id.prenom, nom: id.nom, initiales: id.initiales, email: id.email };
  });
  return { totalMembres, onboarding, comptes: liste, pagination: { lignesParPage: [25, 50, 100], pages: 25 } };
}

/** Politique de sécurité du tenant (MFA, SSO, sessions, réseau, IA). */
export async function getPolitiqueSecurite() {
  "use cache";
  cacheLife("hours");
  return politiqueSecurite;
}
