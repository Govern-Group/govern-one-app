"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, ErreurApi, libelleErreur } from "@/lib/server/backend";

export type EtatKri = {
  erreur?: string;
  ok?: string;
  envoi?: number;
  ton?: "success" | "warning" | "danger";
  horsPlage?: boolean;
  /** Code (ou identifiant) de l’indicateur tout juste créé, pour l’ouvrir. */ cree?: string;
};

const champ = (form: FormData, nom: string) => String(form.get(nom) ?? "").trim();
const nombre = (texte: string) => Number(texte.replace(/\s/g, "").replace(",", "."));

const MESSAGES: Record<string, string> = {
  KRI_INVALIDE: "Indicateur invalide : vérifiez les champs signalés.",
  SEUILS_INCOHERENTS: "Seuils incohérents : selon le sens choisi, le seuil Rouge doit être au-delà du seuil Orange.",
  RISQUE_LIE_INVALIDE: "Risque lié invalide : il doit appartenir à l’entité de l’indicateur.",
  MESURE_EXISTANTE: "Une mesure existe déjà pour cette période : corrigez-la plutôt que d’en saisir une nouvelle.",
  KRI_NON_ACTIF: "Indicateur non actif : ses seuils doivent d’abord être approuvés par une autre personne.",
  HORS_PLAGE: "Valeur hors de la plage attendue : confirmez-la et justifiez-la (20 caractères).",
  COMMENTAIRE_REQUIS: "Mesure Rouge : un commentaire de 20 caractères au moins est obligatoire.",
  PERIODE_INVALIDE: "Période invalide : choisissez la fin d’une période échue de l’indicateur.",
  HORODATAGE_INVALIDE: "Horodatage invalide.",
  SOD_VIOLATION: "Vous avez défini ces seuils : une autre personne doit les approuver.",
  VERSION_CHANGED: "Les seuils ont changé depuis l’ouverture de la page : rechargez-la.",
  ALREADY_APPROVED: "Vous avez déjà approuvé cette version des seuils.",
};

/** Détails par champ renvoyés par l'API (422). */
function details(e: unknown): string {
  if (!(e instanceof ErreurApi)) return "";
  const d = e.details as Record<string, unknown> | null;
  const liste = [d?.fields, d?.errors, d?.details].find((x) => x && typeof x === "object");
  if (!liste) return "";
  const lignes = Array.isArray(liste)
    ? liste.map((x) => (typeof x === "string" ? x : [x?.field, x?.message ?? x?.reason].filter(Boolean).join(" : ")))
    : Object.entries(liste as Record<string, unknown>).map(([k, v]) => `${k} : ${typeof v === "string" ? v : JSON.stringify(v)}`);
  return lignes.length ? ` (${lignes.join(" ; ")})` : "";
}

function echec(e: unknown, envoi?: number): EtatKri {
  unstable_rethrow(e);
  const code = e instanceof ErreurApi ? e.code : undefined;
  return { erreur: ((code && MESSAGES[code]) || libelleErreur(e)) + details(e), envoi, horsPlage: code === "HORS_PLAGE" };
}

const rafraichir = () => revalidatePath("/risques", "layout");

/** Définit un KRI (Brouillon, seuils version 1 à approuver par une autre personne). */
export async function creerKri(etat: EtatKri, form: FormData): Promise<EtatKri> {
  const name = champ(form, "name");
  const orange = nombre(champ(form, "orange"));
  const red = nombre(champ(form, "red"));
  if (name.length < 3) return { erreur: "Libellé : 3 caractères au moins.", envoi: etat.envoi };
  if (!champ(form, "riskId")) return { erreur: "Choisissez le risque suivi par l’indicateur.", envoi: etat.envoi };
  if (!champ(form, "ownerId")) return { erreur: "Choisissez le responsable de la mesure.", envoi: etat.envoi };
  if (Number.isNaN(orange) || Number.isNaN(red)) return { erreur: "Saisissez les seuils Orange et Rouge.", envoi: etat.envoi };
  const formule = champ(form, "formula");
  const min = champ(form, "min");
  const max = champ(form, "max");
  try {
    const cree = (await api("POST /kris", {
      body: {
        entityId: champ(form, "entityId"),
        name,
        formula: formule || undefined,
        unit: { kind: champ(form, "unit") || "number" },
        source: champ(form, "source") || undefined,
        frequency: (champ(form, "frequency") || "monthly") as "monthly",
        entryDelayDays: Number(champ(form, "entryDelayDays") || 5),
        ownerId: champ(form, "ownerId"),
        riskIds: [champ(form, "riskId")],
        direction: (champ(form, "direction") || "higher-worse") as "higher-worse" | "lower-worse",
        range: min !== "" || max !== "" ? { min: min === "" ? undefined : nombre(min), max: max === "" ? undefined : nombre(max) } : undefined,
        thresholds: { orange, red },
      },
    })) as { _id?: string; id?: string; code?: string } | null;
    rafraichir();
    return { ok: `Indicateur « ${name} » créé en Brouillon : ses seuils attendent l’approbation d’une autre personne.`, cree: cree?.code ?? cree?._id ?? cree?.id, envoi: (etat.envoi ?? 0) + 1 };
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Saisit la mesure d'une période (Rouge ou hors plage : commentaire de 20 caractères). */
export async function saisirMesure(etat: EtatKri, form: FormData): Promise<EtatKri> {
  const id = champ(form, "kriId");
  const period = champ(form, "period");
  const brut = champ(form, "value");
  const value = nombre(brut);
  const comment = champ(form, "comment");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(period)) return { erreur: "Choisissez la fin de la période mesurée.", envoi: etat.envoi };
  if (!brut || Number.isNaN(value)) return { erreur: "Saisissez une valeur numérique.", envoi: etat.envoi };
  try {
    const mesure = (await api("POST /kris/{id}/measures", {
      params: { id },
      body: { period, value, comment: comment || undefined, confirmOutOfRange: form.get("confirmOutOfRange") === "on" || undefined, channel: "manual" },
    })) as { status?: string } | undefined;
    rafraichir();
    const statut = mesure?.status;
    const ton = statut === "red" ? "danger" : statut === "orange" ? "warning" : "success";
    const libelle = statut === "red" ? "Rouge : limite franchie, le propriétaire est alerté." : statut === "orange" ? "Orange : zone de vigilance." : "Vert : dans la tolérance.";
    return { ok: `Mesure enregistrée. ${libelle}`, ton, envoi: (etat.envoi ?? 0) + 1 };
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Approuve la version de seuils en attente (`kri-thresholds.<id>`), par une autre personne que son auteur. */
export async function approuverSeuilsKri(etat: EtatKri, form: FormData): Promise<EtatKri> {
  const key = `kri-thresholds.${champ(form, "kriId")}`;
  try {
    const versions = await api("GET /parameter-sets/{key}/versions", { params: { key } });
    const attente = versions.find((v) => v.status === "draft" || v.status === "awaiting-approval");
    if (!attente) return { erreur: "Aucune version de seuils n’attend d’approbation.", envoi: etat.envoi };
    const v = await api("POST /parameter-sets/{key}/versions/{version}/approve", { params: { key, version: attente.version }, body: { expectedHash: attente.valuesHash } });
    rafraichir();
    return {
      ok: v.status === "active" ? "Seuils approuvés : l’indicateur est actif et peut être mesuré." : "Approbation enregistrée ; une seconde approbation est attendue.",
      envoi: (etat.envoi ?? 0) + 1,
    };
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Modifie la description d'un KRI (nom, formule, source, responsable) ; seuls les champs changés partent. */
export async function modifierKri(etat: EtatKri, form: FormData): Promise<EtatKri> {
  const id = champ(form, "kriId");
  const body: Record<string, string> = {};
  for (const c of ["name", "formula", "source", "ownerId"]) {
    const v = champ(form, c);
    if (v && v !== champ(form, `avant-${c}`)) body[c] = v;
  }
  if (!Object.keys(body).length) return { erreur: "Aucune modification à enregistrer.", envoi: etat.envoi };
  if (body.name !== undefined && body.name.length < 3) return { erreur: "Libellé : 3 caractères au moins.", envoi: etat.envoi };
  if (body.formula !== undefined && body.formula.length < 10) return { erreur: "Formule : 10 caractères au moins.", envoi: etat.envoi };
  try {
    await api("PATCH /kris/{id}", { params: { id }, body });
    rafraichir();
    return { ok: "Indicateur modifié.", envoi: (etat.envoi ?? 0) + 1 };
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Propose une nouvelle version de seuils (motif de 20 caractères), à approuver par une autre personne. */
export async function proposerSeuils(etat: EtatKri, form: FormData): Promise<EtatKri> {
  const id = champ(form, "kriId");
  const orange = nombre(champ(form, "orange"));
  const red = nombre(champ(form, "red"));
  const reason = champ(form, "reason");
  const effectiveFrom = champ(form, "effectiveFrom");
  if (Number.isNaN(orange) || Number.isNaN(red) || !champ(form, "orange") || !champ(form, "red")) return { erreur: "Saisissez les seuils Orange et Rouge.", envoi: etat.envoi };
  if (reason.length < 20) return { erreur: "Motif : 20 caractères au moins.", envoi: etat.envoi };
  try {
    await api("POST /kris/{id}/thresholds", { params: { id }, body: { orange, red, reason, ...(effectiveFrom ? { effectiveFrom } : {}) } });
    rafraichir();
    return { ok: "Nouveaux seuils proposés : ils s’appliqueront une fois approuvés par une autre personne.", envoi: (etat.envoi ?? 0) + 1 };
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Corrige une mesure (nouvelle version, motif de 20 caractères). */
export async function corrigerMesure(etat: EtatKri, form: FormData): Promise<EtatKri> {
  const id = champ(form, "kriId");
  const measureId = champ(form, "measureId");
  const period = champ(form, "period");
  const brut = champ(form, "value");
  const value = nombre(brut);
  const comment = champ(form, "comment");
  const reason = champ(form, "reason");
  if (!measureId) return { erreur: "Choisissez la mesure à corriger.", envoi: etat.envoi };
  if (!brut || Number.isNaN(value)) return { erreur: "Saisissez une valeur numérique.", envoi: etat.envoi };
  if (reason.length < 20) return { erreur: "Motif de correction : 20 caractères au moins.", envoi: etat.envoi };
  try {
    await api("POST /kris/{id}/measures/{measureId}/correct", {
      params: { id, measureId },
      body: { period, value, reason, comment: comment || undefined, confirmOutOfRange: form.get("confirmOutOfRange") === "on" || undefined, channel: "manual" },
    });
    rafraichir();
    return { ok: "Mesure corrigée : la version précédente reste consultable.", envoi: (etat.envoi ?? 0) + 1 };
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Archive un KRI (motif de 20 caractères) : ses mesures sont conservées. */
export async function archiverKri(etat: EtatKri, form: FormData): Promise<EtatKri> {
  const id = champ(form, "kriId");
  const reason = champ(form, "reason");
  if (reason.length < 20) return { erreur: "Motif : 20 caractères au moins.", envoi: etat.envoi };
  try {
    await api("POST /kris/{id}/archive", { params: { id }, body: { reason } });
    rafraichir();
    return { ok: "Indicateur archivé : il n’est plus mesuré, son historique est conservé.", envoi: (etat.envoi ?? 0) + 1 };
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Supprime un KRI Brouillon (jamais mesuré). */
export async function supprimerKri(etat: EtatKri, form: FormData): Promise<EtatKri> {
  const id = champ(form, "kriId");
  try {
    await api("DELETE /kris/{id}", { params: { id } });
    rafraichir();
    return { ok: "Indicateur Brouillon supprimé.", envoi: (etat.envoi ?? 0) + 1 };
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Refuse la version de seuils en attente (`kri-thresholds.<id>`), avec un motif de 10 à 500 caractères. */
export async function refuserSeuilsKri(etat: EtatKri, form: FormData): Promise<EtatKri> {
  const key = `kri-thresholds.${champ(form, "kriId")}`;
  const reason = champ(form, "motif");
  if (reason.length < 10) return { erreur: "Indiquez le motif du refus (10 caractères au moins).", envoi: etat.envoi };
  try {
    const versions = await api("GET /parameter-sets/{key}/versions", { params: { key } });
    const attente = versions.find((v) => v.status === "draft" || v.status === "awaiting-approval");
    if (!attente) return { erreur: "Aucune version de seuils n’attend d’approbation.", envoi: etat.envoi };
    await api("POST /parameter-sets/{key}/versions/{version}/reject", { params: { key, version: attente.version }, body: { reason } });
    rafraichir();
    return { ok: "Seuils refusés : leur auteur peut proposer une nouvelle version.", envoi: (etat.envoi ?? 0) + 1 };
  } catch (e) {
    return echec(e, etat.envoi);
  }
}
