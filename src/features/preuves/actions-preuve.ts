"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, ErreurApi, libelleErreur } from "@/lib/server/backend";
import { deposerFichierPreuve, TAILLE_MAX_PREUVE } from "@/lib/server/depot-preuve";
import type { QualifyDto, ValidityDto } from "@/types/api.gen";

export type EtatPreuve = { erreur?: string; ok?: string; envoi?: number };

const champ = (form: FormData, nom: string) => String(form.get(nom) ?? "").trim();

const TYPES_LIEN = ["control", "obligation", "action", "requirement", "risk", "decision", "policy"] as const;
type TypeLien = (typeof TYPES_LIEN)[number];

const MESSAGES: Record<string, string> = {
  PREUVE_IMMUABLE: "Une preuve déposée ne se modifie ni ne se supprime.",
  NOT_IN_EDITION: "Cet objet relève d’un module absent de votre Édition.",
  FORMAT_REFUSE: "Format refusé : PDF, PNG, JPEG, HEIC, DOCX, XLSX, CSV ou TXT uniquement.",
};

function echec(e: unknown, envoi?: number): EtatPreuve {
  unstable_rethrow(e);
  const code = e instanceof ErreurApi ? e.code : undefined;
  return { erreur: (code && MESSAGES[code]) || libelleErreur(e), envoi };
}

const reussite = (etat: EtatPreuve, ok: string): EtatPreuve => {
  revalidatePath("/preuves");
  return { ok, envoi: (etat.envoi ?? 0) + 1 };
};

const refus = (etat: EtatPreuve, erreur: string): EtatPreuve => ({ erreur, envoi: etat.envoi });

/** « type:id » → lien typé, ou null. */
function cible(valeur: string): { type: TypeLien; id: string } | null {
  const [type, id] = valeur.split(":");
  return id && (TYPES_LIEN as readonly string[]).includes(type) ? { type: type as TypeLien, id } : null;
}

/** Verser une ou plusieurs pièces (empreinte SHA-256 et antivirus côté API), éventuellement liées à un objet. */
export async function verserPreuves(etat: EtatPreuve, form: FormData): Promise<EtatPreuve> {
  const entityId = champ(form, "entityId");
  const lien = cible(champ(form, "cible"));
  const fichiers = form.getAll("fichiers").filter((f): f is File => f instanceof File && f.size > 0);
  if (!entityId) return refus(etat, "Choisissez l’entité de rattachement.");
  if (!fichiers.length) return refus(etat, "Choisissez au moins un fichier.");
  const tropGros = fichiers.find((f) => f.size > TAILLE_MAX_PREUVE);
  if (tropGros) return refus(etat, `« ${tropGros.name} » dépasse 25 Mo.`);
  let doublons = 0;
  try {
    for (const fichier of fichiers) {
      const { id, doublon } = await deposerFichierPreuve(fichier, entityId);
      if (doublon) doublons++;
      if (lien)
        await api("POST /evidence/{id}/links", { params: { id }, body: lien }).catch((e: unknown) => {
          unstable_rethrow(e);
          if (!(e instanceof ErreurApi && e.statut === 409)) throw e;
        });
    }
    const n = fichiers.length;
    return reussite(
      etat,
      `${n > 1 ? `${n} pièces versées` : "Pièce versée"}${doublons ? ` (${doublons} déjà présente(s) : preuve existante réutilisée)` : ""}. Qualifiez-les pour retirer le marqueur « à qualifier ».`,
    );
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Qualifier une preuve : type, source, date de capture, période couverte, classe. */
export async function qualifierPreuve(etat: EtatPreuve, form: FormData): Promise<EtatPreuve> {
  const id = champ(form, "preuveId");
  const type = champ(form, "type");
  const source = champ(form, "source");
  const capturedAt = champ(form, "capturedAt");
  const periodFrom = champ(form, "periodFrom");
  const periodTo = champ(form, "periodTo");
  const description = champ(form, "description");
  const classification = champ(form, "classification") === "confidential" ? "confidential" : "internal";
  if (!type || !source || !capturedAt) return refus(etat, "Type, source et date de capture sont nécessaires pour qualifier la pièce.");
  if (periodFrom && periodTo && periodTo < periodFrom) return refus(etat, "La fin de la période couverte précède son début.");
  // L’OpenAPI type ces dates et textes comme objets : l’API attend des chaînes.
  const body = {
    type,
    source: source,
    capturedAt: capturedAt,
    periodFrom: periodFrom || undefined,
    periodTo: periodTo || undefined,
    description: description || undefined,
    classification,
  } as unknown as QualifyDto;
  try {
    await api("POST /evidence/{id}/qualify", { params: { id }, body });
    return reussite(etat, "Pièce qualifiée : la qualification précédente reste dans l’historique.");
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Fixer la validité : date de fin (alerte 30 jours avant) ou « sans échéance » explicite. */
export async function fixerValidite(etat: EtatPreuve, form: FormData): Promise<EtatPreuve> {
  const id = champ(form, "preuveId");
  const sansEcheance = champ(form, "mode") === "sans";
  const validUntil = champ(form, "validUntil");
  if (!sansEcheance && !validUntil) return refus(etat, "Indiquez la date de fin de validité, ou « sans échéance ».");
  const body = (sansEcheance ? { noExpiry: true } : { validUntil, noExpiry: false }) as ValidityDto;
  try {
    await api("POST /evidence/{id}/validity", { params: { id }, body });
    return reussite(etat, sansEcheance ? "Pièce sans échéance." : "Validité fixée : le déposant est alerté 30 jours avant le terme.");
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Lier la preuve à un objet, ou retirer un lien (motif de 20 caractères). */
export async function lierPreuve(etat: EtatPreuve, form: FormData): Promise<EtatPreuve> {
  const id = champ(form, "preuveId");
  const lien = cible(champ(form, "cible"));
  const retirer = champ(form, "operation") === "retirer";
  const reason = champ(form, "reason");
  if (!lien) return refus(etat, "Choisissez l’objet à lier.");
  if (retirer && reason.length < 20) return refus(etat, "Motif du retrait : 20 caractères au moins.");
  try {
    await api("POST /evidence/{id}/links", { params: { id }, body: retirer ? { ...lien, remove: true, reason } : lien });
    return reussite(etat, retirer ? "Lien retiré (motif tracé)." : "Preuve liée.");
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Poser un gel de conservation sur une preuve : aucune purge tant que le gel n’est pas levé (levée à deux). */
export async function poserGel(etat: EtatPreuve, form: FormData): Promise<EtatPreuve> {
  const id = champ(form, "preuveId");
  const reason = champ(form, "reason");
  const origine = champ(form, "origin");
  const origin = (["manual", "incident", "litigation", "person-request", "investigation"] as const).find((o) => o === origine) ?? "manual";
  if (reason.length < 20) return refus(etat, "Motif du gel : 20 caractères au moins.");
  try {
    await api("POST /legal-holds", { body: { reason, origin, objects: [{ type: "evidence", id }] } });
    return reussite(etat, "Gel de conservation posé : la pièce ne peut plus être purgée.");
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Demander ou confirmer la levée d’un gel (deux personnes distinctes). */
export async function leverGel(etat: EtatPreuve, form: FormData): Promise<EtatPreuve> {
  const id = champ(form, "gelId");
  const reason = champ(form, "reason");
  const confirmation = champ(form, "operation") === "confirmer";
  if (!confirmation && reason.length < 20) return refus(etat, "Motif de la levée : 20 caractères au moins.");
  try {
    // L’OpenAPI donne à cette route le corps homonyme du gel des avoirs LCB-FT ({ decisionRef }) ; l’API attend { reason } ou rien.
    await api("POST /legal-holds/{id}/lift", { params: { id }, body: (confirmation ? {} : { reason }) as never });
    return reussite(etat, confirmation ? "Levée confirmée : le gel est levé." : "Levée demandée : une autre personne doit la confirmer.");
  } catch (e) {
    return echec(e, etat.envoi);
  }
}
