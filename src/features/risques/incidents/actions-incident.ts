"use server";

import { createHash } from "node:crypto";
import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, ErreurApi, libelleErreur } from "@/lib/server/backend";

export type EtatIncident = { erreur?: string; ok?: string; envoi?: number };

const champ = (form: FormData, nom: string) => String(form.get(nom) ?? "").trim();

const MESSAGES: Record<string, string> = {
  INCIDENT_INVALIDE: "Incident invalide : vérifiez les champs signalés.",
  ECHELLE_GRAVITE_ABSENTE: "La méthode de l’entité n’a pas d’échelle de gravité : approuvez d’abord une méthode qui en contient une.",
  TRANSITION_INTERDITE: "Ce changement de statut n’est pas permis depuis le statut actuel.",
  SOD_VIOLATION: "Séparation des tâches : une autre personne doit effectuer cette validation.",
};

/** Détails par champ renvoyés par l'API (422 `INCIDENT_INVALIDE` nomme chaque champ). */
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

function echec(e: unknown, envoi?: number): EtatIncident {
  unstable_rethrow(e);
  const code = e instanceof ErreurApi ? e.code : undefined;
  return { erreur: ((code && MESSAGES[code]) || libelleErreur(e)) + details(e), envoi };
}

/** Date et heure saisies (AAAA-MM-JJTHH:MM, heure locale du navigateur) → ISO 8601, ou `undefined`. */
const iso = (v: string) => (v ? new Date(v).toISOString() : undefined);

/** Contrôle et corps d’une déclaration (saisie directe ou depuis un avis de Govern One) ; message d’erreur sinon. */
function corpsDeclaration(form: FormData) {
  const description = champ(form, "description");
  const occurredAt = champ(form, "occurredAt");
  if (!occurredAt) return "Indiquez la date de survenue.";
  if (description.length < 20) return `Description : 20 caractères au moins (${description.length} saisis).`;
  for (const [nom, libelle] of [
    ["entityId", "l’entité"],
    ["processId", "le processus"],
    ["categoryCode", "la catégorie"],
  ] as const) {
    if (!champ(form, nom)) return `Choisissez ${libelle}.`;
  }
  const gravite = champ(form, "severity");
  return {
    occurredAt: iso(occurredAt)!,
    detectedAt: iso(champ(form, "detectedAt")),
    knownAt: iso(champ(form, "knownAt")),
    description,
    entityId: champ(form, "entityId"),
    processId: champ(form, "processId"),
    categoryCode: champ(form, "categoryCode"),
    // Rang dans l'échelle de la méthode ; l'OpenAPI le type en objet, l'API attend un nombre.
    severity: (gravite ? Number(gravite) : null) as unknown as null,
    personalData: form.get("personalData") === "on",
    sensitive: form.get("sensitive") === "on",
    clientId: crypto.randomUUID(),
  };
}

/** Déclare un incident : survenue, description, entité, processus, catégorie et gravité (ou non estimée). */
export async function declarerIncident(etat: EtatIncident, form: FormData): Promise<EtatIncident> {
  const body = corpsDeclaration(form);
  if (typeof body === "string") return { erreur: body, envoi: etat.envoi };
  try {
    await api("POST /incidents", { body });
    revalidatePath("/risques/incidents");
    return { ok: "Incident déclaré : il attend sa qualification (gravité, causes, pertes, risques liés).", envoi: (etat.envoi ?? 0) + 1 };
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/**
 * Déclare un incident à partir d’un avis de Govern One (incident chez le prestataire) : une seule fois par avis,
 * le texte publié de l’avis est rattaché à l’incident.
 */
export async function declarerDepuisAvis(etat: EtatIncident, form: FormData): Promise<EtatIncident> {
  const noticeId = champ(form, "noticeId");
  if (!noticeId) return { erreur: "Indiquez la référence de l’avis reçu de Govern One.", envoi: etat.envoi };
  const body = corpsDeclaration(form);
  if (typeof body === "string") return { erreur: body, envoi: etat.envoi };
  try {
    await api("POST /incidents/from-notice/{noticeId}", { params: { noticeId }, body });
    revalidatePath("/risques/incidents");
    return { ok: "Incident déclaré depuis l’avis de Govern One : il attend sa qualification.", envoi: (etat.envoi ?? 0) + 1 };
  } catch (e) {
    const code = e instanceof ErreurApi ? e.code : undefined;
    if (code === "AVIS_DEJA_RATTACHE") return { erreur: "Cet avis a déjà donné lieu à un incident : retrouvez-le dans le registre.", envoi: etat.envoi };
    if (e instanceof ErreurApi && e.statut === 404) return { erreur: "Avis introuvable : vérifiez la référence reçue de Govern One.", envoi: etat.envoi };
    return echec(e, etat.envoi);
  }
}

/** Qualifie un incident déclaré (gravité, causes de 20 caractères, risque lié). */
export async function qualifierIncident(etat: EtatIncident, form: FormData): Promise<EtatIncident> {
  const id = champ(form, "incidentId");
  const causes = champ(form, "causes")
    .split("\n")
    .map((c) => c.trim())
    .filter(Boolean);
  const severity = Number(champ(form, "severity"));
  if (!severity) return { erreur: "Choisissez la gravité.", envoi: etat.envoi };
  if (!causes.length || causes.some((c) => c.length < 20)) return { erreur: "Causes : une par ligne, 20 caractères au moins chacune.", envoi: etat.envoi };
  const riskId = champ(form, "riskId");
  try {
    await api("POST /incidents/{id}/qualify", { params: { id }, body: { severity, causes, riskIds: riskId ? [riskId] : undefined } });
    revalidatePath("/risques/incidents");
    return { ok: "Incident qualifié." + (riskId ? " Le risque lié reçoit un signal de réévaluation." : ""), envoi: (etat.envoi ?? 0) + 1 };
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Qualifié → En traitement (aucun retour en arrière). */
export async function traiterIncident(etat: EtatIncident, form: FormData): Promise<EtatIncident> {
  const id = champ(form, "incidentId");
  try {
    await api("POST /incidents/{id}/status", { params: { id }, body: { status: "treating" } });
    revalidatePath("/risques/incidents");
    return { ok: "Incident passé En traitement.", envoi: (etat.envoi ?? 0) + 1 };
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

const reussite = (ok: string, etat: EtatIncident): EtatIncident => {
  revalidatePath("/risques", "layout");
  return { ok, envoi: (etat.envoi ?? 0) + 1 };
};

/** Rattache une action corrective (Mes actions) à l’incident. */
export async function lierActionIncident(etat: EtatIncident, form: FormData): Promise<EtatIncident> {
  const id = champ(form, "incidentId");
  const actionId = champ(form, "actionId");
  if (!actionId) return { erreur: "Choisissez l’action à rattacher.", envoi: etat.envoi };
  try {
    await api("POST /incidents/{id}/actions", { params: { id }, body: { actionId } });
    return reussite("Action rattachée à l’incident.", etat);
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Propose la clôture : cause racine (100 caractères) et retour d’expérience. */
export async function proposerCloture(etat: EtatIncident, form: FormData): Promise<EtatIncident> {
  const id = champ(form, "incidentId");
  const rootCause = champ(form, "rootCause");
  const lessons = champ(form, "lessons");
  if (rootCause.length < 100) return { erreur: `Cause racine : 100 caractères au moins (${rootCause.length} saisis).`, envoi: etat.envoi };
  try {
    await api("POST /incidents/{id}/closure", { params: { id }, body: { rootCause, ...(lessons ? { lessons } : {}) } });
    return reussite("Clôture proposée : elle attend la validation d’une autre personne.", etat);
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Valide la clôture proposée (autre personne que le proposant). */
export async function validerCloture(etat: EtatIncident, form: FormData): Promise<EtatIncident> {
  const id = champ(form, "incidentId");
  try {
    await api("POST /incidents/{id}/closure/validate", { params: { id } });
    return reussite("Incident clos.", etat);
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Rouvre un incident clos (motif de 20 caractères). */
export async function rouvrirIncident(etat: EtatIncident, form: FormData): Promise<EtatIncident> {
  const id = champ(form, "incidentId");
  const reason = champ(form, "reason");
  if (reason.length < 20) return { erreur: "Motif : 20 caractères au moins.", envoi: etat.envoi };
  try {
    await api("POST /incidents/{id}/reopen", { params: { id }, body: { reason } });
    return reussite("Incident rouvert.", etat);
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Fait avancer une déclaration aux autorités : à déclarer, non requise (motif), contre-signée, déclarée (date, canal, accusé). */
export async function avancerDeclaration(etat: EtatIncident, form: FormData): Promise<EtatIncident> {
  const id = champ(form, "incidentId");
  const declarationId = champ(form, "declarationId");
  const params = { id, declarationId };
  try {
    switch (champ(form, "etape")) {
      case "a-declarer":
        await api("POST /incidents/{id}/declarations/{declarationId}/to-declare", { params });
        return reussite("Déclaration marquée À déclarer.", etat);
      case "non-requise": {
        const reason = champ(form, "reason");
        if (reason.length < 20) return { erreur: "Motif : 20 caractères au moins.", envoi: etat.envoi };
        await api("POST /incidents/{id}/declarations/{declarationId}/not-required", { params, body: { reason } });
        return reussite("Déclaration marquée Non requise.", etat);
      }
      case "contresigner":
        await api("POST /incidents/{id}/declarations/{declarationId}/countersign", { params });
        return reussite("Déclaration contre-signée.", etat);
      case "declaree": {
        const declaredAt = champ(form, "declaredAt");
        const channel = champ(form, "channel");
        if (!declaredAt || !channel) return { erreur: "Indiquez la date de déclaration et le canal utilisé.", envoi: etat.envoi };
        const reference = champ(form, "reference");
        await api("POST /incidents/{id}/declarations/{declarationId}/declared", { params, body: { declaredAt: iso(declaredAt)!, channel, ...(reference ? { reference } : {}) } });
        return reussite("Déclaration consignée.", etat);
      }
      default:
        return { erreur: "Étape inconnue.", envoi: etat.envoi };
    }
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

const TYPES_PIECE = ["image/jpeg", "image/png", "application/pdf"] as const;
const MESSAGES_PIECE: Record<number, string> = {
  413: "Pièce trop volumineuse : 10 Mo au plus.",
  415: "Format refusé : JPEG, PNG ou PDF seulement.",
  422: "5 pièces au plus par incident.",
};

/** Joindre une pièce (JPEG, PNG ou PDF, 10 Mo) : envoi par fragments de 512 Ko, empreinte vérifiée par l’API. */
export async function joindrePieceIncident(etat: EtatIncident, form: FormData): Promise<EtatIncident> {
  const id = champ(form, "incidentId");
  const fichier = form.get("fichier");
  if (!(fichier instanceof File) || fichier.size === 0) return { erreur: "Choisissez un fichier.", envoi: etat.envoi };
  const type = TYPES_PIECE.find((t) => t === fichier.type);
  if (!type) return { erreur: MESSAGES_PIECE[415], envoi: etat.envoi };
  if (fichier.size > 10 * 1024 * 1024) return { erreur: MESSAGES_PIECE[413], envoi: etat.envoi };
  const octets = Buffer.from(await fichier.arrayBuffer());
  const sha256 = createHash("sha256").update(octets).digest("hex");
  try {
    const debut = ((await api("POST /incidents/{id}/uploads", { params: { id }, body: { name: fichier.name, type, size: fichier.size, sha256 } })) ?? {}) as Record<string, unknown>;
    const uploadId = String(debut.id ?? debut._id ?? debut.uploadId ?? "");
    const taille = Number(debut.chunkSize) || 512 * 1024;
    const envoyer = (n: number) =>
      api("PUT /incidents/{id}/uploads/{uploadId}/chunks/{index}", {
        params: { id, uploadId, index: n },
        headers: { "Content-Type": "application/octet-stream" },
        corpsBrut: octets.subarray(n * taille, (n + 1) * taille),
      });
    const nombre = Math.ceil(octets.length / taille);
    try {
      for (let n = 0; n < nombre; n++) await envoyer(n);
    } catch (e) {
      // Reprise : l’état de l’envoi indique les fragments reçus ; on renvoie une fois ceux qui manquent.
      unstable_rethrow(e);
      const etatEnvoi = ((await api("GET /incidents/{id}/uploads/{uploadId}", { params: { id, uploadId } })) ?? {}) as Record<string, unknown>;
      const recus = new Set((Array.isArray(etatEnvoi.received) ? etatEnvoi.received : Array.isArray(etatEnvoi.chunks) ? etatEnvoi.chunks : []).map(Number));
      for (let n = 0; n < nombre; n++) if (!recus.has(n)) await envoyer(n);
    }
    await api("POST /incidents/{id}/uploads/{uploadId}/complete", { params: { id, uploadId } });
    return reussite(`« ${fichier.name} » jointe à l’incident (métadonnées de position retirées).`, etat);
  } catch (e) {
    unstable_rethrow(e);
    const statut = e instanceof ErreurApi ? e.statut : 0;
    return MESSAGES_PIECE[statut] ? { erreur: MESSAGES_PIECE[statut], envoi: etat.envoi } : echec(e, etat.envoi);
  }
}
