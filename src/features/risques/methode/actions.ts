"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, ErreurApi, libelleErreur } from "@/lib/server/backend";

export type EtatApprobation = { erreur?: string; ok?: string };

const champ = (form: FormData, nom: string) => String(form.get(nom) ?? "").trim();

/** Approuve une version de la méthode d'évaluation (`POST /parameter-sets/{key}/versions/{version}/approve`). */
export async function approuverMethode(_: EtatApprobation, form: FormData): Promise<EtatApprobation> {
  const key = champ(form, "key");
  const version = champ(form, "version");
  const expectedHash = champ(form, "hash");
  if (!key.startsWith("risk-method.") || !/^\d+$/.test(version)) return { erreur: "Version de méthode invalide." };
  try {
    const v = await api("POST /parameter-sets/{key}/versions/{version}/approve", { params: { key, version }, body: { expectedHash } });
    revalidatePath("/risques", "layout");
    return {
      ok:
        v.status === "active"
          ? "Méthode en vigueur : les risques peuvent être cotés."
          : v.status === "scheduled"
            ? "Méthode approuvée ; elle prendra effet à sa date."
            : "Approbation enregistrée ; une seconde approbation est attendue.",
    };
  } catch (e) {
    unstable_rethrow(e);
    if (e instanceof ErreurApi && e.code === "SOD_VIOLATION") return { erreur: "Vous avez rédigé ou modifié cette version : une autre personne doit l’approuver." };
    if (e instanceof ErreurApi && e.code === "VERSION_CHANGED") return { erreur: "La version a changé depuis l’ouverture de la page : rechargez-la avant d’approuver." };
    if (e instanceof ErreurApi && e.code === "ALREADY_APPROVED") return { erreur: "Vous avez déjà approuvé cette version." };
    return { erreur: libelleErreur(e) };
  }
}
