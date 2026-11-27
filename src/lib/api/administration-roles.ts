import { cacheLife } from "next/cache";
import { campagneRevue, derogationsSod, journalDroits, modulesRbac, reglesSod, rolesRbac } from "@/mocks/data/administration-roles";
import { getAnnuaireUtilisateurs } from "@/lib/api/administration";
import { getFiliales, getUtilisateurs } from "@/lib/api/organisation";
import { getProfilCourant } from "@/lib/api/profil";
import { modeApi } from "@/lib/server/backend";
import { getRolesPermissionsReels } from "./administration-roles-reels";
import type { RolesPermissions, TitulaireRole } from "@/types/administration-roles";

/**
 * Catalogue RBAC du tenant : rôles, matrice rôle × module, règles SoD et journal des droits.
 * Titulaires et auteurs sont résolus depuis l'annuaire (`cpt-…`) et les fiches collaborateurs (`u-…`).
 */
export async function getRolesPermissions(): Promise<RolesPermissions> {
  return modeApi() ? getRolesPermissionsReels() : getRolesPermissionsMock();
}

async function getRolesPermissionsMock(): Promise<RolesPermissions> {
  "use cache";
  cacheLife("hours");
  const [annuaire, collaborateurs, profil, filiales] = await Promise.all([getAnnuaireUtilisateurs(), getUtilisateurs(), getProfilCourant(), getFiliales()]);

  const personne = (ref: string): TitulaireRole => {
    const compte = annuaire.comptes.find((c) => c.id === ref);
    if (compte) return { prenom: compte.prenom, nom: compte.nom, initiales: compte.initiales, suspendu: compte.statut.code === "suspendu" || undefined };
    const fiche = collaborateurs.find((u) => u.id === ref);
    if (fiche) return { prenom: fiche.prenom, nom: fiche.nom, initiales: fiche.initiales };
    throw new Error(`Personne inconnue : ${ref}`);
  };

  const roles = rolesRbac.map((r) => ({ ...r, titulaires: r.titulaires.map(personne) }));
  const affectes = roles.reduce((s, r) => s + r.membres, 0);
  if (affectes !== annuaire.totalMembres) throw new Error(`Rôles : ${affectes} membres affectés pour ${annuaire.totalMembres} comptes`);

  const journal = journalDroits.map((m) => {
    const p = personne(m.auteur);
    return { ...m, auteur: { nom: `${p.prenom} ${p.nom}`, initiales: p.initiales } };
  });

  const { prenom, nom, initiales } = profil.utilisateur;
  return {
    totalMembres: annuaire.totalMembres,
    utilisateurCourant: { nom: `${prenom} ${nom}`, initiales },
    entites: ["Holding", ...filiales.map((f) => f.nomCourt.replace(/^(Filiale|Bureau) /, ""))],
    modules: modulesRbac,
    roles,
    reglesSod,
    derogations: derogationsSod,
    journal,
    campagne: campagneRevue,
  };
}
