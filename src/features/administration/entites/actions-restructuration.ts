"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, ErreurApi, libelleErreur } from "@/lib/server/backend";
import type { EtatOperation } from "@/features/risques/operation";

/*
 * Restructurations d’entités (US-E09-14) : fusion, scission ou sortie, proposées avec un aperçu par compteurs,
 * approuvées par une autre personne (MFA récente, sous 14 jours), exécutées à 00:00 de la date d’effet.
 */

type Brut = Record<string, unknown>;
const texte = (v: unknown) => (typeof v === "string" ? v : typeof v === "number" ? String(v) : "");
const liste = (v: unknown) => (Array.isArray(v) ? v : ((v as { items?: unknown[] } | null)?.items ?? [])) as Brut[];
const champ = (form: FormData, nom: string) => String(form.get(nom) ?? "").trim();

const MESSAGES: Record<string, string> = {
  EFFECTIVE_DATE_REJECTED: "Date d’effet refusée : elle ne peut précéder le dernier arrêté figé ni dépasser 366 jours.",
  CROSS_ORGANISATION: "Les entités doivent appartenir à la même organisation.",
  TARGET_NOT_ACTIVE: "L’entité cible n’est pas active.",
  RESTRUCT_PENDING: "Une restructuration est déjà en attente sur ces entités.",
  MAPPING_INCOMPLETE: "Scission : chaque objet ouvert doit recevoir une entité cible.",
  RESTRUCT_ALREADY_EXECUTED: "La restructuration est déjà exécutée : elle ne peut plus être annulée.",
  SOD_VIOLATION: "L’approbation revient à une autre personne que le demandeur.",
};
function echec(e: unknown, etat: EtatOperation): EtatOperation {
  unstable_rethrow(e);
  const code = e instanceof ErreurApi ? e.code : undefined;
  return { erreur: (code && MESSAGES[code]) || libelleErreur(e), envoi: etat.envoi };
}
const reussite = (etat: EtatOperation, ok: string): EtatOperation => {
  revalidatePath("/administration/entites");
  return { ok, envoi: (etat.envoi ?? 0) + 1 };
};

export async function proposerRestructuration(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const type = champ(form, "type") as "merge" | "split" | "exit";
  const sourceIds = form.getAll("sourceIds").map(String).filter(Boolean);
  const reason = champ(form, "reason");
  const effectiveDate = champ(form, "effectiveDate");
  if (!sourceIds.length) return { erreur: "Choisissez au moins une entité source.", envoi: etat.envoi };
  if (!effectiveDate) return { erreur: "Choisissez la date d’effet.", envoi: etat.envoi };
  if (reason.length < 20) return { erreur: "Motif : 20 caractères au moins.", envoi: etat.envoi };
  const body: Record<string, unknown> = { type, sourceIds, effectiveDate, reason };
  if (type === "merge") {
    const nouveau = champ(form, "nouveauNom");
    if (nouveau) body.newTarget = { name: nouveau, parentId: champ(form, "nouveauParent") };
    else body.targetId = champ(form, "targetId");
    if (!body.targetId && !body.newTarget) return { erreur: "Fusion : choisissez l’entité cible, ou nommez la nouvelle entité.", envoi: etat.envoi };
    body.transferOpen = form.get("transferOpen") === "on";
  }
  if (type === "split") {
    const targetIds = form.getAll("targetIds").map(String).filter(Boolean);
    if (targetIds.length < 2 || targetIds.length > 10) return { erreur: "Scission : 2 à 10 entités cibles.", envoi: etat.envoi };
    body.targetIds = targetIds;
  }
  try {
    await api("POST /restructurings", { body: body as never });
    return reussite(etat, "Restructuration proposée : aucune donnée n’est modifiée avant l’approbation par une autre personne.");
  } catch (e) {
    return echec(e, etat);
  }
}

export async function piloterRestructuration(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const id = champ(form, "id");
  const operation = champ(form, "operation");
  try {
    if (operation === "approve") {
      await api("POST /restructurings/{id}/approve", { params: { id } });
      return reussite(etat, "Restructuration approuvée : exécution planifiée à 00:00 de la date d’effet.");
    }
    if (operation === "cancel") {
      const reason = champ(form, "reason");
      if (reason.length < 20) return { erreur: "Motif : 20 caractères au moins.", envoi: etat.envoi };
      await api("POST /restructurings/{id}/cancel", { params: { id }, body: { reason } });
      return reussite(etat, "Restructuration annulée.");
    }
    await api("POST /restructurings/{id}/resume", { params: { id } });
    return reussite(etat, "Exécution reprise.");
  } catch (e) {
    return echec(e, etat);
  }
}

export type DetailRestructuration = { erreur?: string; compteurs: { libelle: string; valeur: string }[]; lots: { libelle: string; detail: string }[]; resultat: string };

const LIBELLES: Record<string, string> = {
  risks: "Risques",
  actions: "Actions",
  evidence: "Preuves",
  users: "Affectations d’utilisateurs",
  incidents: "Incidents",
  kris: "KRI",
  open: "Objets ouverts",
  closed: "Objets clos",
};

/** Demande, aperçu par compteurs, lots de transfert et résultat. */
export async function lireRestructuration(id: string): Promise<DetailRestructuration> {
  try {
    const r = ((await api("GET /restructurings/{id}", { params: { id } })) ?? {}) as Brut;
    const apercu = (r.preview ?? r.counters ?? r.counts ?? {}) as Brut;
    const compteurs = Object.entries(apercu)
      .filter(([, v]) => typeof v === "number" || typeof v === "string")
      .map(([k, v]) => ({ libelle: LIBELLES[k] ?? k, valeur: texte(v) }));
    const lots = liste(r.batches ?? r.transfers ?? r.lots).map((l) => ({
      libelle: texte(l.type ?? l.kind ?? l.name) || "Lot",
      detail: [texte(l.status), texte(l.count) && `${texte(l.count)} objet(s)`, texte(l.error)].filter(Boolean).join(" • "),
    }));
    const res = (r.result ?? null) as Brut | null;
    return { compteurs, lots, resultat: res ? texte(res.message ?? res.status) || JSON.stringify(res) : "" };
  } catch (e) {
    unstable_rethrow(e);
    return { erreur: libelleErreur(e), compteurs: [], lots: [], resultat: "" };
  }
}
