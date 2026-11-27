import "server-only";
import { api } from "./backend";

/** Taille maximale d’un fichier de preuve accepté par l’API. */
export const TAILLE_MAX_PREUVE = 25 * 1024 * 1024;

/**
 * Dépose un fichier comme preuve de l’entité (`POST /evidence`, corps binaire) et rend son identifiant.
 * Un doublon (même empreinte) renvoie la preuve existante (`duplicateOf`).
 */
export async function deposerFichierPreuve(fichier: File, entityId: string) {
  const nom = /^[\x20-\x7e]*$/.test(fichier.name) ? fichier.name : encodeURIComponent(fichier.name);
  const preuve = (await api("POST /evidence", {
    query: { entityId },
    headers: { "Content-Type": fichier.type || "application/octet-stream", "X-File-Name": nom },
    corpsBrut: await fichier.arrayBuffer(),
  })) as { id?: string; _id?: string; duplicateOf?: string } | null;
  const id = preuve?.id ?? preuve?._id ?? preuve?.duplicateOf;
  if (!id) throw new Error("Dépôt de preuve sans identifiant");
  return { id, doublon: !!preuve?.duplicateOf && !preuve?.id };
}
