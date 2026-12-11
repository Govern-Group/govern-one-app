import "server-only";
import { api, ErreurApi } from "@/lib/server/backend";

/** Version en vigueur d’un jeu : numéro et date d’effet, absente (`PARAMSET_NOT_ACTIVE`) ou non consultable avec vos droits. */
export type EnVigueur = { etat: "active"; version: number; depuis?: string } | { etat: "aucune" } | { etat: "restreint" };

export type JeuParametres = { cle: string; libelle: string; lot: string; approbations: number; enVigueur: EnVigueur };

/**
 * Jeux de paramètres déclarés pour le client (`GET /parameter-sets`) : méthode d’évaluation des risques, seuils des KRI…
 * Chacun est versionné et approuvé à plusieurs (nombre d’approbations exigées) ; la version en vigueur est lue par jeu.
 * `null` si la liste n’est pas consultable.
 */
export async function getJeuxParametres(): Promise<JeuParametres[] | null> {
  const definitions = await api("GET /parameter-sets").catch(() => null);
  if (!Array.isArray(definitions)) return null;
  return Promise.all(
    definitions.map(async (d) => {
      let enVigueur: EnVigueur;
      try {
        const v = await api("GET /parameter-sets/{key}/active", { params: { key: d.key } });
        enVigueur = { etat: "active", version: v.version, depuis: v.effectiveFrom ?? undefined };
      } catch (e) {
        enVigueur = e instanceof ErreurApi && (e.statut === 403 || e.code === "PERMISSION_DENIED") ? { etat: "restreint" } : { etat: "aucune" };
      }
      return { cle: d.key, libelle: d.label, lot: d.epic, approbations: d.requiredApprovals, enVigueur };
    }),
  );
}
