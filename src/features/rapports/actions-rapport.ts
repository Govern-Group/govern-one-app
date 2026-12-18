"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, ErreurApi, libelleErreur } from "@/lib/server/backend";
import { SECTIONS_RAPPORT } from "./libelles";

export type EtatRapport = { erreur?: string; ok?: string; envoi?: number };

const champ = (form: FormData, nom: string) => String(form.get(nom) ?? "").trim();

const MESSAGES: Record<string, string> = {
  GABARIT_INVALIDE: "Modèle incomplet : vérifiez les paramètres de chaque section.",
  NOT_IN_EDITION: "Une section relève d’un module absent de votre Édition.",
  SELF_REVIEW: "La validation revient à une autre personne que l’auteur.",
};

function echec(e: unknown, envoi?: number): EtatRapport {
  unstable_rethrow(e);
  const code = e instanceof ErreurApi ? e.code : undefined;
  return { erreur: (code && MESSAGES[code]) || libelleErreur(e), envoi };
}

const reussite = (etat: EtatRapport, ok: string): EtatRapport => {
  revalidatePath("/rapports");
  return { ok, envoi: (etat.envoi ?? 0) + 1 };
};

const refus = (etat: EtatRapport, erreur: string): EtatRapport => ({ erreur, envoi: etat.envoi });

type Brut = Record<string, unknown>;
const texteBrut = (v: unknown) => (typeof v === "string" ? v : "");
const listeBrute = (v: unknown) => (Array.isArray(v) ? v : ((v as { items?: unknown[] } | null)?.items ?? [])) as Brut[];
const dateHeure = (v: unknown) => (texteBrut(v) ? new Date(texteBrut(v)).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" }) : "");

export type DetailPlanification = {
  erreur?: string;
  occurrences: { date: string; statut: string; rapport: string; detail: string }[];
  historique: { date: string; action: string; motif: string }[];
};

/** Occurrences (passées et à venir) et historique d’une planification (`GET /report-schedules/{id}`). */
export async function lireDetailPlanification(id: string): Promise<DetailPlanification> {
  try {
    const p = ((await api("GET /report-schedules/{id}", { params: { id } })) ?? {}) as Brut;
    return {
      occurrences: listeBrute(p.occurrences ?? p.runs ?? p.upcoming).map((o) => ({
        date: dateHeure(o.at ?? o.date ?? o.scheduledAt ?? o.runAt),
        statut: texteBrut(o.status),
        rapport: texteBrut(o.reportReference ?? o.reportId),
        detail: texteBrut(o.error ?? o.reason ?? o.message),
      })),
      historique: listeBrute(p.history ?? p.events).map((h) => ({
        date: dateHeure(h.at ?? h.date),
        action: texteBrut(h.action ?? h.type ?? h.event),
        motif: texteBrut(h.reason),
      })),
    };
  } catch (e) {
    unstable_rethrow(e);
    return { erreur: libelleErreur(e), occurrences: [], historique: [] };
  }
}

type Type = "management" | "board" | "compliance" | "audit-synthesis";

/** Créer ou versionner un modèle de rapport (sections ordonnées). */
export async function enregistrerModele(etat: EtatRapport, form: FormData): Promise<EtatRapport> {
  const key = champ(form, "key")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const title = champ(form, "title");
  const kind = champ(form, "kind") as Type;
  const types = form.getAll("sections").map(String).filter(Boolean);
  if (!key || !title) return refus(etat, "Clé et intitulé sont requis.");
  if (!types.length) return refus(etat, "Choisissez au moins une section.");
  const texteLibre = champ(form, "texte");
  const kpiKeys = form.getAll("kpiKeys").map(String).filter(Boolean);
  const limit = Number(champ(form, "limit")) || 5;
  if (types.includes("text") && !texteLibre) return refus(etat, "Rédigez le texte de la section « Texte libre ».");
  if (types.includes("kpis") && !kpiKeys.length) return refus(etat, "Choisissez au moins un indicateur.");
  if (limit < 1 || limit > 50) return refus(etat, "Nombre de risques : de 1 à 50.");
  // Chaque section porte son type, son titre et ses paramètres (texte, indicateurs, nombre de risques).
  const sections = types.map((type) => ({
    type,
    title: SECTIONS_RAPPORT[type] ?? type,
    ...(type === "text" ? { text: texteLibre } : type === "kpis" ? { kpiKeys } : type === "risks-top" ? { limit } : {}),
  }));
  try {
    // L’OpenAPI type les sections en chaînes ; l’API attend des objets { type, title, … }.
    await api("PUT /report-templates", { body: { key, title: title as unknown as Record<string, unknown>, kind, sections: sections as unknown as string[] } });
    return reussite(etat, "Modèle enregistré (nouvelle version si la clé existait déjà).");
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Générer un rapport à partir d’un modèle, pour une entité et une période. */
export async function genererRapport(etat: EtatRapport, form: FormData): Promise<EtatRapport> {
  const templateKey = champ(form, "templateKey");
  const entityId = champ(form, "entityId");
  const from = champ(form, "from");
  const to = champ(form, "to");
  const title = champ(form, "title");
  const language = champ(form, "language") as "fr" | "en";
  if (!templateKey || !entityId) return refus(etat, "Choisissez le modèle et l’entité.");
  if (!from || !to || from > to) return refus(etat, "Période invalide.");
  try {
    await api("POST /reports", { body: { templateKey, entityId, from, to, ...(title ? { title } : {}), ...(language ? { language } : {}) } });
    return reussite(etat, "Rapport généré : instantané des données à la date du jour.");
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

const ETAPES = {
  refresh: { route: "POST /reports/{id}/refresh", ok: "Instantané rafraîchi." },
  submit: { route: "POST /reports/{id}/submit", ok: "Rapport soumis à validation." },
  freeze: { route: "POST /reports/{id}/freeze", ok: "Rapport figé : PDF scellé (SHA-256, signature Ed25519)." },
} as const;

/** Étape simple du circuit : rafraîchir, soumettre, figer. */
export async function etapeRapport(etat: EtatRapport, form: FormData): Promise<EtatRapport> {
  const id = champ(form, "id");
  const etape = ETAPES[champ(form, "etape") as keyof typeof ETAPES];
  if (!etape) return refus(etat, "Étape inconnue.");
  try {
    await api(etape.route, { params: { id } });
    return reussite(etat, etape.ok);
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Valider ou renvoyer un rapport soumis (par une autre personne que l’auteur). */
export async function revoirRapport(etat: EtatRapport, form: FormData): Promise<EtatRapport> {
  const id = champ(form, "id");
  const approve = champ(form, "decision") === "valider";
  const comment = champ(form, "comment");
  if (!approve && comment.length < 10) return refus(etat, "Motivez le renvoi (10 caractères au moins).");
  try {
    await api("POST /reports/{id}/review", { params: { id }, body: { approve, ...(comment ? { comment } : {}) } });
    return reussite(etat, approve ? "Rapport validé." : "Rapport renvoyé à son auteur.");
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Préparer un erratum d’un rapport figé (l’original reste intact). */
export async function erratumRapport(etat: EtatRapport, form: FormData): Promise<EtatRapport> {
  const id = champ(form, "id");
  const reason = champ(form, "reason");
  const correction = champ(form, "correction");
  if (reason.length < 20) return refus(etat, "Motif : 20 caractères au moins.");
  if (!correction) return refus(etat, "Décrivez la correction.");
  try {
    await api("POST /reports/{id}/erratum", { params: { id }, body: { reason, correction } });
    return reussite(etat, "Erratum préparé : il suit à son tour le circuit de validation.");
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Préparer la traduction d’un rapport. */
export async function traduireRapport(etat: EtatRapport, form: FormData): Promise<EtatRapport> {
  const id = champ(form, "id");
  const language = champ(form, "language") as "fr" | "en";
  try {
    await api("POST /reports/{id}/translation", { params: { id }, body: { language } });
    return reussite(etat, "Traduction préparée.");
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Planifier l’émission récurrente d’un modèle. */
export async function planifierRapport(etat: EtatRapport, form: FormData): Promise<EtatRapport> {
  const templateKey = champ(form, "templateKey");
  const entityId = champ(form, "entityId");
  const periodicity = champ(form, "periodicity") as "daily" | "weekly" | "monthly" | "quarterly";
  const time = champ(form, "time") || "08:00";
  const recipients = form.getAll("recipients").map(String).filter(Boolean);
  const jourSemaine = Number(champ(form, "dayOfWeek"));
  const jourMois = Number(champ(form, "dayOfMonth"));
  if (!templateKey || !entityId) return refus(etat, "Choisissez le modèle et l’entité.");
  if (!recipients.length) return refus(etat, "Choisissez au moins un destinataire.");
  try {
    await api("POST /report-schedules", {
      body: {
        templateKey,
        entityId,
        periodicity,
        time,
        recipients,
        ...(periodicity === "weekly" && jourSemaine ? { dayOfWeek: jourSemaine } : {}),
        ...((periodicity === "monthly" || periodicity === "quarterly") && jourMois ? { dayOfMonth: jourMois } : {}),
      },
    });
    return reussite(etat, "Émission planifiée.");
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Suspendre, reprendre ou supprimer une planification (motif de 20 caractères). */
export async function piloterPlanification(etat: EtatRapport, form: FormData): Promise<EtatRapport> {
  const id = champ(form, "id");
  const action = champ(form, "action");
  const reason = champ(form, "reason");
  if (!["pause", "resume", "delete"].includes(action)) return refus(etat, "Action inconnue.");
  if (reason.length < 20) return refus(etat, "Motif : 20 caractères au moins.");
  try {
    await api("POST /report-schedules/{id}/{action}", { params: { id, action }, body: { reason } });
    return reussite(etat, action === "pause" ? "Planification suspendue." : action === "resume" ? "Planification reprise." : "Planification supprimée.");
  } catch (e) {
    return echec(e, etat.envoi);
  }
}
