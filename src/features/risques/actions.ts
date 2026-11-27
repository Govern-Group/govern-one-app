"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, ErreurApi, libelleErreur } from "@/lib/server/backend";

export type EtatNouveauRisque = {
  erreur?: string;
  /** L'API a détecté un risque identique : une justification de 20 caractères est demandée. */
  doublon?: boolean;
  cree?: { id: string; reference: string; titre: string };
  /** Incrémenté à chaque création réussie (le formulaire se vide et le tiroir se ferme). */
  envoi?: number;
};

const champ = (form: FormData, nom: string) => String(form.get(nom) ?? "").trim();

/** Champs refusés tels que l'API les nomme (`RISK_INVALID` : un message par champ). */
function detailsChamps(e: unknown): string[] {
  if (!(e instanceof ErreurApi)) return [];
  const d = e.details as Record<string, unknown> | null;
  const listes = [d?.fields, d?.errors, d?.details, d?.invalid].filter((x) => x && typeof x === "object");
  return listes.flatMap((l) =>
    Array.isArray(l)
      ? l.map((x) => (typeof x === "string" ? x : [x?.field, x?.message ?? x?.reason].filter(Boolean).join(" : ")))
      : Object.entries(l as Record<string, unknown>).map(([k, v]) => `${k} : ${String(v)}`),
  );
}

/** Identifie un risque (statut Identifié) ; crée d'abord le processus s'il est nouveau. */
export async function creerRisque(etat: EtatNouveauRisque, form: FormData): Promise<EtatNouveauRisque> {
  const entityId = champ(form, "entityId");
  const title = champ(form, "title");
  const cause = champ(form, "cause");
  const event = champ(form, "event");
  const consequence = champ(form, "consequence");
  const justification = champ(form, "duplicateJustification");

  const categoryCode = champ(form, "categoryCode");
  const ownerId = champ(form, "ownerId");
  let processId = champ(form, "processId");
  const nouveauProcessus = champ(form, "processNew");

  if (!entityId) return { erreur: "Choisissez l’entité porteuse du risque." };
  if (title.length < 5) return { erreur: "Intitulé : 5 caractères au moins." };
  for (const [libelle, valeur] of [
    ["Cause", cause],
    ["Événement", event],
    ["Conséquence", consequence],
  ] as const) {
    if (valeur.length < 10) return { erreur: `${libelle} : 10 caractères au moins.` };
  }
  if (!categoryCode) return { erreur: "Choisissez une catégorie." };
  if (!processId && nouveauProcessus.length < 2) return { erreur: "Choisissez un processus ou nommez-en un nouveau." };
  if (!ownerId) return { erreur: "Désignez un propriétaire du risque." };
  if (etat.doublon && justification.length < 20) return { ...etat, erreur: "Justification du doublon : 20 caractères au moins." };

  try {
    if (!processId) {
      const cree = (await api("POST /risks/processes", { body: { name: nouveauProcessus } })) as { _id?: string; id?: string };
      processId = String(cree._id ?? cree.id ?? "");
    }
    const r = await api("POST /risks", {
      body: {
        entityId,
        title,
        cause,
        event,
        consequence,
        categoryCode,
        processId,
        ownerId,
        ...(etat.doublon && justification ? { duplicateJustification: justification } : {}),
      },
    });
    revalidatePath("/risques");
    return { cree: { id: r._id, reference: r.reference, titre: r.title }, envoi: (etat.envoi ?? 0) + 1 };
  } catch (e) {
    unstable_rethrow(e);
    if (e instanceof ErreurApi && e.code === "RISK_DUPLICATE") {
      return { doublon: true, envoi: etat.envoi, erreur: "Un risque identique existe déjà. Justifiez la création d’un doublon (20 caractères)." };
    }
    return { erreur: [libelleErreur(e), ...detailsChamps(e)].join(" "), envoi: etat.envoi };
  }
}

export type EtatCotation = { erreur?: string; ok?: string; enAttente?: boolean; envoi?: number };

const MESSAGES_COTATION: Record<string, string> = {
  METHODE_NON_ACTIVE: "Aucune méthode d’évaluation n’est en vigueur pour l’entité du risque.",
  RISK_STATUS_INVALID: "Le statut actuel du risque ne permet pas de le coter.",
  COTATION_COURANTE_CHANGEE: "La cotation officielle a changé depuis l’ouverture du formulaire : rechargez la page.",
  COTATION_INVALIDE: "Cotation invalide : vérifiez les échelons choisis.",
  RESIDUEL_SUPERIEUR_A_INHERENT: "Le résiduel ne peut pas dépasser l’inhérent.",
  JUSTIFICATION_REQUISE: "Justification requise (20 caractères) : le résiduel est inférieur de plus d’un niveau à l’inhérent.",
  CURRENCY_MISSING: "Indiquez la devise du montant estimé.",
  NOT_RISK_OWNER: "Seul le propriétaire du risque ou un valideur de son périmètre peut le coter.",
};

/** Cote un risque (`POST /risks/{id}/assessments`) : instantané immuable inhérent / résiduel. */
export async function coterRisque(etat: EtatCotation, form: FormData): Promise<EtatCotation> {
  const id = champ(form, "riskId");
  const entier = (nom: string) => Number.parseInt(champ(form, nom), 10);
  const montant = champ(form, "amount");
  const justification = champ(form, "justification");
  const base = champ(form, "basedOnAssessmentId");
  const body = {
    inherentLikelihood: entier("inherentLikelihood"),
    inherentImpact: entier("inherentImpact"),
    dimension: champ(form, "dimension"),
    residualLikelihood: entier("residualLikelihood"),
    residualImpact: entier("residualImpact"),
    ...(justification ? { justification } : {}),
    ...(montant ? { amount: montant, currency: champ(form, "currency") } : {}),
    // L'OpenAPI type ce champ en objet ; l'API attend l'identifiant (chaîne) ou null.
    basedOnAssessmentId: (base || null) as unknown as { [cle: string]: unknown } | null,
  };
  if ([body.inherentLikelihood, body.inherentImpact, body.residualLikelihood, body.residualImpact].some((n) => !Number.isInteger(n))) {
    return { erreur: "Choisissez la probabilité et l’impact, inhérents et résiduels.", envoi: etat.envoi };
  }
  if (!body.dimension) return { erreur: "Choisissez la dimension déterminante de l’impact.", envoi: etat.envoi };
  try {
    const r = (await api("POST /risks/{id}/assessments", { params: { id }, body })) as { status?: string } | null;
    revalidatePath("/risques", "layout");
    const enAttente = r?.status === "pending";
    return {
      ok: enAttente ? "Niveau critique : la cotation attend la validation d’une autre personne." : "Cotation enregistrée : le risque passe à Évalué.",
      enAttente,
      envoi: (etat.envoi ?? 0) + 1,
    };
  } catch (e) {
    unstable_rethrow(e);
    const code = e instanceof ErreurApi ? e.code : undefined;
    const message = (code && MESSAGES_COTATION[code]) || libelleErreur(e);
    return { erreur: [message, ...detailsChamps(e)].join(" "), envoi: etat.envoi };
  }
}
