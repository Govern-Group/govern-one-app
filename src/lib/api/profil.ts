import { cacheLife } from "next/cache";
import { complementsProfil, sessionsEspaces, utilisateurConnecteId } from "@/mocks/data/profil";
import { getAnnuaireUtilisateurs } from "@/lib/api/administration";
import { getFiliale, getUtilisateur } from "@/lib/api/organisation";
import type { EspaceSession, ProfilUtilisateur } from "@/types/profil";

/** Profil de l'utilisateur connecté : fiche collaborateur, compte d'administration et préférences. */
export async function getProfilCourant(): Promise<ProfilUtilisateur> {
  "use cache";
  cacheLife("hours");
  const [utilisateur, annuaire] = await Promise.all([getUtilisateur(utilisateurConnecteId), getAnnuaireUtilisateurs()]);
  const compte = annuaire.comptes.find((c) => c.email === utilisateur?.email);
  const complement = complementsProfil.find((c) => c.utilisateurId === utilisateurConnecteId);
  if (!utilisateur || !compte || !complement) throw new Error("Profil de l'utilisateur connecté introuvable");
  const filiale = await getFiliale(utilisateur.filiale);
  return { utilisateur, filiale, compte, complement };
}

/** Compte connecté d'un espace Startup Edition ou partenaire. */
export async function getSessionEspace(espace: EspaceSession) {
  "use cache";
  cacheLife("hours");
  return sessionsEspaces[espace];
}
