import "server-only";
import { unstable_rethrow } from "next/navigation";
import { cache } from "react";
import { api, modeApi } from "@/lib/server/backend";
import { getProfilCourant } from "./profil";

/** Identité de l'utilisateur connecté, telle que l'affichent les cadres (barre du haut, menu de compte). */
export type IdentiteConnectee = {
  prenom: string;
  nom: string;
  initiales: string;
  email: string;
  fonction: string;
  /** Libellé du rôle principal (ex. « Responsable conformité »). */
  role: string;
  /** Entité de rattachement principale (ou nom de l'organisation). */
  entite: string;
  edition: string | null;
  /** Nom de l’organisation (entité racine). */
  organisation: string;
  /** Périmètre affiché dans la barre du haut (ex. « Organisation › Filiale »). */
  perimetre: string;
  /** Zone réglementaire de l’entité de rattachement (UEMOA, CEMAC ou code ISO). */
  zone: string;
  /** Permissions effectives (`GET /users/me`) ; vide en mode données mockées = tout est visible. */
  permissions: string[];
  modules: string[];
  verifie: boolean;
  /** `true` si l'identité vient de l'API réelle (déconnexion réelle possible). */
  reelle: boolean;
};

const UEMOA = ["BJ", "BF", "CI", "GW", "ML", "NE", "SN", "TG"];
const CEMAC = ["CM", "CF", "CG", "GA", "GQ", "TD"];

/** Zone réglementaire d’un pays : UEMOA, CEMAC, sinon le code ISO lui-même. */
function zoneReglementaire(iso: string | null) {
  const code = (iso ?? "").toUpperCase();
  return UEMOA.includes(code) ? "UEMOA" : CEMAC.includes(code) ? "CEMAC" : code;
}

function decouperNom(nomComplet: string) {
  const mots = nomComplet.trim().split(/\s+/);
  const prenom = mots.length > 1 ? mots.slice(0, -1).join(" ") : nomComplet;
  const nom = mots.length > 1 ? mots[mots.length - 1] : "";
  const initiales = mots
    .slice(0, 2)
    .map((m) => m[0]?.toUpperCase() ?? "")
    .join("");
  return { prenom, nom, initiales };
}

/** Lecture unique par requête (dédoublonnée entre la barre du haut et les pages). */
export const getIdentiteConnectee = cache(async (): Promise<IdentiteConnectee> => {
  if (!modeApi()) {
    const { utilisateur, compte, complement, filiale } = await getProfilCourant();
    return {
      prenom: utilisateur.prenom,
      nom: utilisateur.nom,
      initiales: utilisateur.initiales,
      email: utilisateur.email,
      fonction: complement.fonctionEntete,
      role: compte.profil.badge,
      entite: filiale?.nomCourt ?? "",
      edition: null,
      organisation: "Groupe Atlantique",
      perimetre: "Groupe Atlantique › Filiale Sénégal",
      zone: "UEMOA",
      permissions: [],
      modules: [],
      verifie: Boolean(compte.eidas),
      reelle: false,
    };
  }

  let moi: Awaited<ReturnType<typeof api<"GET /users/me">>>;
  let roles: Awaited<ReturnType<typeof api<"GET /roles">>> = [];
  let entites: Awaited<ReturnType<typeof api<"GET /entities">>> = [];
  try {
    [moi, roles, entites] = await Promise.all([api("GET /users/me"), api("GET /roles").catch(() => []), api("GET /entities").catch(() => [])]);
  } catch (e) {
    // Session expirée : la redirection vers la connexion doit passer.
    unstable_rethrow(e);
    // API indisponible (502…) : le cadre reste affiché ; la page montre sa propre erreur.
    return {
      prenom: "Compte",
      nom: "",
      initiales: "?",
      email: "",
      fonction: "",
      role: "Service momentanément indisponible",
      entite: "",
      edition: null,
      organisation: "",
      perimetre: "",
      zone: "",
      permissions: [],
      modules: [],
      verifie: false,
      reelle: true,
    };
  }
  const affectation = moi.assignments[0];
  const role = roles.find((r) => r._id === affectation?.roleId);
  const racine = entites.find((e) => e.parentId === null);
  const entite = affectation?.entityId ? entites.find((e) => e._id === affectation.entityId) : racine;
  return {
    ...decouperNom(moi.name),
    email: moi.email,
    fonction: role?.name ?? "",
    role: role?.name ?? (moi.assignments.length ? "Rôle personnalisé" : "Aucun rôle"),
    entite: entite?.name ?? "",
    edition: moi.edition?.name ?? null,
    organisation: racine?.name ?? "",
    perimetre: [racine?.name, entite && entite._id !== racine?._id ? entite.name : null].filter(Boolean).join(" › "),
    zone: zoneReglementaire(entite?.jurisdiction ?? racine?.jurisdiction ?? null),
    permissions: moi.permissions,
    modules: moi.modules,
    verifie: false,
    reelle: true,
  };
});

/** Vrai si l'utilisateur a la permission (toujours vrai en mode données mockées). */
export function peut(identite: IdentiteConnectee, permission: string) {
  return !identite.reelle || identite.permissions.includes(permission);
}
