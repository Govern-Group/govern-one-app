import { cacheLife } from "next/cache";
import { entitesAdministration } from "@/mocks/data/administration-entites";
import { getFiliales, getUtilisateurs } from "@/lib/api/organisation";
import { getCataloguePacks } from "@/lib/api/packs";
import { modeApi } from "@/lib/server/backend";
import type { Entite, EntitesGroupe } from "@/types/administration-entites";
import { getEntitesReelles } from "./administration-entites-reels";

/** Entités de l'organisation : API réelle si `API_URL` est définie, sinon mocks. */
export async function getEntitesGroupe(): Promise<EntitesGroupe> {
  return modeApi() ? getEntitesReelles() : getEntitesMock();
}

/** Entités du Groupe Atlantique (mocks) : fiches filiales, responsables conformité et packs réglementaires résolus. */
async function getEntitesMock(): Promise<EntitesGroupe> {
  "use cache";
  cacheLife("hours");
  const [filiales, collaborateurs, { packs: catalogue }] = await Promise.all([getFiliales(), getUtilisateurs(), getCataloguePacks()]);

  const entites: Entite[] = entitesAdministration.map(({ fiche, responsableId, responsable, packs, ...entite }) => {
    const filiale = fiche ?? filiales.find((f) => f.id === entite.id);
    if (!filiale) throw new Error(`Entité ${entite.id} absente du référentiel des filiales`);
    const collaborateur = collaborateurs.find((u) => u.id === responsableId);
    const resp = collaborateur
      ? { prenom: collaborateur.prenom, nom: collaborateur.nom, initiales: collaborateur.initiales, fonction: collaborateur.fonction, email: collaborateur.email }
      : responsable;
    if (!resp) throw new Error(`Entité ${entite.id} sans responsable conformité`);
    return {
      ...entite,
      nom: filiale.nom,
      nomCourt: filiale.nomCourt,
      site: filiale.site,
      juridiction: filiale.juridiction,
      regulateur: filiale.regulateur,
      responsable: resp,
      packs: packs.map((p) => {
        const pack = catalogue.find((c) => c.id === p.id);
        if (!pack) throw new Error(`Pack ${p.id} absent du catalogue`);
        return { id: p.id, titre: pack.titreCourt, autorite: pack.autoriteCourte, etat: p.etat };
      }),
    };
  });

  const idsPacks = [...new Set(entitesAdministration.flatMap((e) => e.packs.map((p) => p.id)))];
  const actifs = new Set(entitesAdministration.flatMap((e) => e.packs.filter((p) => p.etat !== "en-cours").map((p) => p.id)));

  return {
    entites,
    totalUtilisateurs: entites.reduce((s, e) => s + e.utilisateurs, 0),
    packsActifs: actifs.size,
    packsEnCours: entitesAdministration.reduce((s, e) => s + e.packs.filter((p) => p.etat === "en-cours").length, 0),
    packs: catalogue.filter((c) => idsPacks.includes(c.id)).map((c) => ({ id: c.id, titre: c.titreCourt, autorite: c.autoriteCourte })),
  };
}
