"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, ErreurApi, libelleErreur } from "@/lib/server/backend";

export type EtatApprobation = { erreur?: string; ok?: string };

const champ = (form: FormData, nom: string) => String(form.get(nom) ?? "").trim();

export type EtatRedaction = { erreur?: string; ok?: string; envoi?: number };
const NIVEAUX = ["low", "moderate", "high", "critical"];

/** Valeurs du jeu à partir du formulaire de l’éditeur ; les clés inconnues de la version de base sont conservées. */
function valeursMethode(form: FormData): Record<string, unknown> | string {
  let base: Record<string, unknown> = {};
  try {
    base = JSON.parse(champ(form, "base") || "{}") as Record<string, unknown>;
  } catch {
    /* base illisible : on repart de zéro */
  }
  const n = Number(champ(form, "taille")) || 5;
  const echelle = (prefixe: string) => Array.from({ length: n }, (_, i) => ({ label: champ(form, `${prefixe}-libelle-${i}`), definition: champ(form, `${prefixe}-definition-${i}`) }));
  const likelihood = echelle("p");
  const impact = echelle("i");
  if ([...likelihood, ...impact].some((e) => !e.label)) return "Chaque échelon de probabilité et d’impact doit avoir un libellé.";
  const matrix = Array.from({ length: n }, (_, p) => Array.from({ length: n }, (_, i) => champ(form, `m-${p}-${i}`)));
  if (matrix.flat().some((v) => !NIVEAUX.includes(v))) return "Chaque case de la matrice doit recevoir un niveau.";
  const dimensions = Object.keys((base.criteria ?? {}) as Record<string, unknown>);
  const criteria = Object.fromEntries(dimensions.map((d) => [d, Array.from({ length: n }, (_, i) => champ(form, `c-${d}-${i}`))]));
  return { ...base, likelihood, impact, matrix, ...(dimensions.length ? { criteria } : {}) };
}

const MESSAGES_REDACTION: Record<string, string> = {
  DRAFT_EXISTS: "Un brouillon existe déjà pour cette méthode : modifiez-le ou faites-le refuser.",
  VERSION_IMMUTABLE: "Cette version est figée : rédigez une nouvelle version.",
  PERMISSION_DENIED: "Vous n’avez pas le droit de rédiger la méthode d’évaluation.",
};

/** Rédiger une nouvelle version (`POST`) ou modifier le brouillon (`PATCH`, annule les approbations déjà recueillies). */
export async function redigerMethode(etat: EtatRedaction, form: FormData): Promise<EtatRedaction> {
  const key = champ(form, "key");
  const version = champ(form, "version");
  const values = valeursMethode(form);
  if (typeof values === "string") return { erreur: values, envoi: etat.envoi };
  const effectiveFrom = champ(form, "effectiveFrom");
  const reason = champ(form, "reason");
  const body = { values, ...(effectiveFrom ? { effectiveFrom } : {}), ...(reason ? { reason } : {}) } as never;
  try {
    if (version) await api("PATCH /parameter-sets/{key}/versions/{version}", { params: { key, version }, body });
    else await api("POST /parameter-sets/{key}/versions", { params: { key }, body });
    revalidatePath("/risques", "layout");
    return {
      ok: version ? "Brouillon modifié : les approbations déjà recueillies sont annulées." : "Nouvelle version rédigée : elle doit être approuvée par une autre personne.",
      envoi: (etat.envoi ?? 0) + 1,
    };
  } catch (e) {
    unstable_rethrow(e);
    const code = e instanceof ErreurApi ? e.code : undefined;
    return { erreur: (code && MESSAGES_REDACTION[code]) || libelleErreur(e), envoi: etat.envoi };
  }
}

/** Refuser une version (motif) : le brouillon est figé. */
export async function refuserMethode(etat: EtatRedaction, form: FormData): Promise<EtatRedaction> {
  const reason = champ(form, "reason");
  if (reason.length < 20) return { erreur: "Motif de 20 caractères au moins.", envoi: etat.envoi };
  try {
    await api("POST /parameter-sets/{key}/versions/{version}/reject", { params: { key: champ(form, "key"), version: champ(form, "version") }, body: { reason } });
    revalidatePath("/risques", "layout");
    return { ok: "Version refusée : elle est figée avec son motif.", envoi: (etat.envoi ?? 0) + 1 };
  } catch (e) {
    unstable_rethrow(e);
    return { erreur: libelleErreur(e), envoi: etat.envoi };
  }
}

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
