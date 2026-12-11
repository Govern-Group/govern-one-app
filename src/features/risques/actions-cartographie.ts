"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, ErreurApi, libelleErreur } from "@/lib/server/backend";
import type { EtatOperation } from "./operation";

/*
 * Cartographie : risques d’une case ou d’un compteur (`/risks/heatmap/risks`)
 * et traitement d’un dépassement d’appétit par un plan Actif ou une acceptation Approuvée.
 */

type Brut = Record<string, unknown>;
const texte = (v: unknown) => (typeof v === "string" ? v : "");
const liste = (v: unknown) => (Array.isArray(v) ? v : ((v as { items?: unknown[] } | null)?.items ?? [])) as Brut[];
const champ = (form: FormData, nom: string) => String(form.get(nom) ?? "").trim();

const NIVEAU: Record<string, string> = { low: "Faible", moderate: "Modéré", high: "Élevé", critical: "Critique" };
const STATUT: Record<string, string> = {
  draft: "Brouillon",
  identified: "Identifié",
  assessed: "Évalué",
  treating: "En traitement",
  accepted: "Accepté",
  review: "En revue",
  closed: "Clos",
};

export type Compartiment = "inherent" | "residual" | "unassessed" | "to-migrate" | "drafts";
export type RisqueCase = { id: string; reference: string; titre: string; statut: string; inherent: string; residuel: string };
export type RisquesCase = { erreur?: string; total: number; page: number; pages: number; risques: RisqueCase[] };

const couple = (v: unknown) => {
  const c = (v ?? null) as Brut | null;
  return c ? `P${c.likelihood ?? "–"} × I${c.impact ?? "–"}${c.level ? ` • ${NIVEAU[texte(c.level)] ?? texte(c.level)}` : ""}` : "–";
};

/** Risques d’une case (inhérent ou résiduel, méthode donnée) ou d’un compteur ; mêmes droits que la carte, 50 par page. */
export async function lireRisquesCase(bucket: Compartiment, options: { likelihood?: number; impact?: number; methodKey?: string; methodVersion?: number; page?: number } = {}): Promise<RisquesCase> {
  const page = options.page ?? 1;
  const query: Record<string, string | number> = { bucket, page };
  if (bucket === "inherent" || bucket === "residual") {
    Object.assign(query, { likelihood: options.likelihood ?? 0, impact: options.impact ?? 0 });
    if (options.methodKey) Object.assign(query, { methodKey: options.methodKey, methodVersion: options.methodVersion ?? 1 });
  }
  try {
    const r = ((await api("GET /risks/heatmap/risks", { query: query as never })) ?? {}) as Brut;
    const total = Number(r.total) || 0;
    const taille = Number(r.pageSize) || 50;
    return {
      total,
      page: Number(r.page) || page,
      pages: Math.max(1, Math.ceil(total / taille)),
      risques: liste(r.items).map((x) => ({
        id: texte(x.id ?? x._id),
        reference: texte(x.reference),
        titre: texte(x.title),
        statut: STATUT[texte(x.status)] ?? texte(x.status),
        inherent: couple(x.inherent),
        residuel: couple(x.residual),
      })),
    };
  } catch (e) {
    unstable_rethrow(e);
    return { erreur: libelleErreur(e), total: 0, page, pages: 1, risques: [] };
  }
}

export type OptionsTraitement = { erreur?: string; plans: { id: string; libelle: string }[]; acceptations: { id: string; libelle: string }[] };

/** Plans Actifs et acceptations Approuvées du risque : seuls admissibles pour traiter un dépassement. */
export async function optionsTraitementDepassement(riskId: string): Promise<OptionsTraitement> {
  try {
    const [plans, acceptations] = await Promise.all([
      (api("GET /risks/{id}/plans", { params: { id: riskId } }) as Promise<unknown>).then(liste).catch(() => [] as Brut[]),
      (api("GET /risks/{id}/acceptances", { params: { id: riskId } }) as Promise<unknown>).then(liste).catch(() => [] as Brut[]),
    ]);
    const date = (v: unknown) => (texte(v) ? new Date(texte(v)).toLocaleDateString("fr-FR") : "");
    return {
      plans: plans
        .filter((p) => texte(p.status) === "active")
        .map((p) => ({ id: texte(p.id ?? p._id), libelle: [texte(p.reference), texte(p.title ?? p.name)].filter(Boolean).join(" · ") || texte(p.id ?? p._id) })),
      acceptations: acceptations
        .filter((a) => texte(a.status) === "approved")
        .map((a) => ({ id: texte(a.id ?? a._id), libelle: `Acceptation approuvée${date(a.endDate) ? ` jusqu’au ${date(a.endDate)}` : ""}` })),
    };
  } catch (e) {
    unstable_rethrow(e);
    return { erreur: libelleErreur(e), plans: [], acceptations: [] };
  }
}

/** Rattacher un plan Actif ou une acceptation Approuvée au dépassement (`type:id` dans le champ `traitement`). */
export async function traiterDepassement(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const riskId = champ(form, "riskId");
  const breachId = champ(form, "breachId");
  const [type, id] = champ(form, "traitement").split(":");
  if (!id || (type !== "plan" && type !== "acceptance")) return { erreur: "Choisissez un plan actif ou une acceptation approuvée.", envoi: etat.envoi };
  try {
    await api("POST /risks/{id}/breaches/{breachId}/link", { params: { id: riskId, breachId }, body: { type, id } });
    revalidatePath("/risques/cartographie");
    return { ok: type === "plan" ? "Dépassement traité par le plan de traitement." : "Dépassement traité par l’acceptation du risque.", envoi: (etat.envoi ?? 0) + 1 };
  } catch (e) {
    unstable_rethrow(e);
    const code = e instanceof ErreurApi ? e.code : undefined;
    return { erreur: code === "LIEN_NON_ADMISSIBLE" ? "Seul un plan Actif ou une acceptation Approuvée peut traiter un dépassement." : libelleErreur(e), envoi: etat.envoi };
  }
}
