import "server-only";
import { api } from "@/lib/server/backend";
import type { UserView } from "@/types/api.gen";
import type { PrioriteAction } from "@/types/risques";
import type { ActionPlanReelle, OptionPlan, PlanRisqueReel, PlansRisqueReels, PlanTraitement, PortefeuillePlans, StatutPlan, StrategieTraitement } from "@/types/risques-plans";
import { getRisquesReels } from "./risques-reels";

/*
 * Plans de traitement d'un risque (`GET /risks/{id}/plans`) ; leurs actions et retards viennent du module Actions (E08).
 * Lecture tolérante : les réponses de ces routes ne sont pas typées dans l'OpenAPI.
 */

type Brut = Record<string, unknown>;
const texte = (v: unknown) => (typeof v === "string" ? v : "");
const nombre = (v: unknown) => (typeof v === "number" ? v : 0);
const dateFr = (v: unknown) => (typeof v === "string" && v ? new Date(v).toLocaleDateString("fr-FR") : "");

const STATUT_ACTION: Record<string, string> = {
  draft: "Brouillon",
  open: "Ouverte",
  "in-progress": "En cours",
  blocked: "Bloquée",
  "pending-validation": "Clôture à valider",
  closed: "Terminée",
  cancelled: "Annulée",
};

function versAction(a: Brut, nom: (id: string) => string): ActionPlanReelle {
  return {
    id: texte(a._id ?? a.id),
    titre: [texte(a.reference), texte(a.title) || "Action"].filter(Boolean).join(" · "),
    responsable: nom(texte(a.ownerId)),
    echeance: dateFr(a.dueDate),
    statut: STATUT_ACTION[texte(a.status)] ?? texte(a.status),
    avancement: nombre(a.progress ?? a.avancement),
    retardJours: nombre(a.overdueDays ?? a.daysLate ?? a.delayDays),
  };
}

export function versPlan(p: Brut, nom: (id: string) => string, detail: Map<string, Brut> = new Map()): PlanRisqueReel {
  const cible = p.target as { likelihood?: number; impact?: number } | null | undefined;
  const actions = Array.isArray(p.actions) ? (p.actions as Brut[]) : [];
  const ids = Array.isArray(p.actionIds) ? (p.actionIds as string[]) : actions.map((a) => texte(a._id ?? a.id));
  return {
    id: texte(p._id ?? p.id),
    statut: texte(p.status),
    option: (texte(p.option) || "reduce") as OptionPlan,
    description: texte(p.description),
    cible: cible?.likelihood && cible?.impact ? { probabilite: cible.likelihood, impact: cible.impact } : null,
    actionIds: ids,
    // Le plan ne résume que titre, statut et échéance : responsable, avancement et retard viennent de `/actions`.
    actions: actions.map((a) => versAction({ ...a, ...(detail.get(texte(a._id ?? a.id)) ?? {}) }, nom)),
    creeLe: dateFr(p.createdAt),
    motifAnnulation: texte(p.cancelReason ?? p.reason) || null,
  };
}

export const planEnCours = (p: PlanRisqueReel) => p.statut === "draft" || p.statut === "active";

export async function getPlansRisqueReels(riskId: string): Promise<PlansRisqueReels> {
  const [brut, risque, utilisateurs, actionsRisque] = await Promise.all([
    api("GET /risks/{id}/plans", { params: { id: riskId } }) as Promise<unknown>,
    api("GET /risks/{id}", { params: { id: riskId } }),
    api("GET /users").catch(() => [] as UserView[]),
    (api("GET /actions", { query: { originType: "risk", originId: riskId } }) as Promise<unknown>).catch(() => []),
  ]);
  const detail = new Map(((Array.isArray(actionsRisque) ? actionsRisque : []) as Brut[]).map((a) => [texte(a._id ?? a.id), a]));
  const nom = (id: string) => utilisateurs.find((u) => u._id === id)?.name ?? "–";
  const liste = (Array.isArray(brut) ? brut : ((brut as { items?: unknown[] })?.items ?? [])) as Brut[];
  const plans = liste.map((p) => versPlan(p, nom, detail));
  const residuel = (risque as typeof risque & { assessment?: { residual: { likelihood: number; impact: number } } | null }).assessment?.residual;
  return {
    riskId,
    entityId: risque.entityId,
    courant: plans.find(planEnCours) ?? null,
    historique: plans.filter((p) => !planEnCours(p)),
    residuel: residuel ? { probabilite: residuel.likelihood, impact: residuel.impact } : null,
    statutRisque: risque.status,
    responsables: utilisateurs.filter((u) => u.status === "active").map((u) => ({ id: u._id, nom: u.name })),
  };
}

const STRATEGIE: Record<OptionPlan, StrategieTraitement> = { reduce: "reduire", transfer: "transferer", avoid: "eviter" };
const PRIORITE: Record<string, PrioriteAction> = { critical: "Urgente", high: "Haute", medium: "Normale", low: "Normale" };

/** Portefeuille des plans en cours (Brouillon ou actif) de tous les risques du périmètre. */
export async function getPortefeuillePlansReel(): Promise<PortefeuillePlans> {
  const [risques, utilisateurs, actionsBrutes] = await Promise.all([
    getRisquesReels(),
    api("GET /users").catch(() => [] as UserView[]),
    (api("GET /actions", { query: { originType: "risk" } }) as Promise<unknown>).catch(() => []),
  ]);
  const nom = (id: string) => utilisateurs.find((u) => u._id === id)?.name ?? "–";
  const detail = new Map(((Array.isArray(actionsBrutes) ? actionsBrutes : []) as Brut[]).map((a) => [texte(a._id ?? a.id), a]));
  // Seuls les risques évalués ou en traitement peuvent porter un plan.
  const candidats = risques.filter((r) => r.residuel.score > 0);
  const parRisque = await Promise.all(
    candidats.map(async (r) => {
      const brut = (await (api("GET /risks/{id}/plans", { params: { id: r.id } }) as Promise<unknown>).catch(() => [])) as Brut[];
      return (Array.isArray(brut) ? brut : []).filter((p) => p.status === "draft" || p.status === "active").map((p) => ({ r, p }));
    }),
  );

  const plans: PlanTraitement[] = parRisque.flat().map(({ r, p }) => {
    const plan = versPlan(p, nom, detail);
    const actionsBrut = (Array.isArray(p.actions) ? (p.actions as Brut[]) : []).map((a) => ({ ...a, ...(detail.get(texte(a._id ?? a.id)) ?? {}) }));
    const retard = Math.max(0, ...plan.actions.map((a) => a.retardJours));
    const avancement = plan.actions.length ? Math.round(plan.actions.reduce((s, a) => s + (a.statut === "Terminée" ? 100 : a.avancement), 0) / plan.actions.length) : 0;
    const echeances = actionsBrut
      .map((a) => texte(a.dueDate))
      .filter(Boolean)
      .sort();
    const statut: StatutPlan = plan.statut === "draft" ? "a-definir" : retard > 0 || nombre(p.overdueActions) > 0 ? "retard" : r.residuel.niveau === "critique" ? "urgence" : "en-cours";
    return {
      id: `PT-${r.reference ?? r.id}`,
      risqueId: r.id,
      risqueReference: r.reference,
      risqueLibelle: r.libelle,
      categorie: r.categorie,
      categorieLibelle: r.categorieLibelle,
      proprietaire: r.proprietaire,
      niveau: r.residuel.niveau,
      score: r.residuel.score,
      scoreCible: plan.cible ? plan.cible.probabilite * plan.cible.impact : r.residuel.score,
      strategie: STRATEGIE[plan.option] ?? "reduire",
      statut,
      avancement,
      echeance: echeances.length ? dateFr(echeances[echeances.length - 1]) : "",
      retardJours: retard > 0 ? retard : undefined,
      budget: 0,
      actions: plan.actions.map((a, k) => ({
        id: texte(actionsBrut[k]?.reference) || a.id,
        priorite: PRIORITE[texte(actionsBrut[k]?.priority)] ?? "Normale",
        titre: texte(actionsBrut[k]?.title) || a.titre,
        responsable: a.responsable,
        echeance: a.echeance,
        avancement: a.statut === "Terminée" ? 100 : a.avancement,
        statut: a.retardJours > 0 ? "En retard" : a.statut,
      })),
    };
  });
  const ordre: Record<StatutPlan, number> = { urgence: 0, "a-definir": 1, retard: 2, "en-cours": 3 };
  plans.sort((a, b) => ordre[a.statut] - ordre[b.statut] || b.score - a.score);
  return {
    reel: true,
    plans,
    sansPlan: parRisque
      .map((liste, k) => ({ r: candidats[k], vide: liste.length === 0 }))
      .filter(({ r, vide }) => vide && (r.residuel.niveau === "eleve" || r.residuel.niveau === "critique"))
      .map(({ r }) => ({ id: r.id, reference: r.reference ?? r.id })),
    synthese: {
      total: plans.length,
      urgences: plans.filter((p) => p.statut === "urgence").length,
      retards: plans.filter((p) => p.statut === "retard").length,
      aDefinir: plans.filter((p) => p.statut === "a-definir").length,
      avancementMoyen: plans.length ? Math.round(plans.reduce((t, p) => t + p.avancement, 0) / plans.length) : 0,
      budget: 0,
      actions: plans.reduce((t, p) => t + p.actions.length, 0),
    },
  };
}
