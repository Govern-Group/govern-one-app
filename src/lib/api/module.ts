import "server-only";
import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { ErreurApi, libelleErreur } from "@/lib/server/backend";

/** Lecture d’un module : ses données, ou la raison pour laquelle il n’est pas accessible. */
export type LectureModule<T> =
  { ok: true; donnees: T } | { ok: false; horsEdition: boolean; message: string; /** Fonction désactivée pour l’organisation (404 `FONCTION_DESACTIVEE`). */ desactive?: boolean };

/**
 * Lit un module métier ; un module absent de l’Édition (403 `NOT_IN_EDITION`), une fonction désactivée
 * (404 `FONCTION_DESACTIVEE`) ou un droit manquant donnent un état explicite au lieu d’une erreur de page.
 */
export async function lireModule<T>(lecture: () => Promise<T>): Promise<LectureModule<T>> {
  await connection();
  try {
    return { ok: true, donnees: await lecture() };
  } catch (e) {
    unstable_rethrow(e);
    if (e instanceof ErreurApi && e.code === "NOT_IN_EDITION") return { ok: false, horsEdition: true, message: e.message };
    if (e instanceof ErreurApi && e.code === "FONCTION_DESACTIVEE")
      return { ok: false, horsEdition: false, desactive: true, message: `${e.message} Un administrateur peut l’activer dans les réglages de l’organisation.` };
    if (e instanceof ErreurApi && e.code === "PERMISSION_DENIED") return { ok: false, horsEdition: false, message: "Vous n’avez pas les droits de consultation de ce module." };
    return { ok: false, horsEdition: false, message: libelleErreur(e) };
  }
}
