"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, libelleErreur } from "@/lib/server/backend";
import { lecture } from "@/lib/server/operations";
import { champ } from "@/lib/api/brut";
import { getControle } from "@/lib/api/controle-interne-reel";
import type { EtatOperation } from "@/features/risques/operation";

type Route = Parameters<typeof api>[0];

/** Appel commun : exécute la route, revalide le module et rend le message de réussite. */
async function executer(etat: EtatOperation, route: Route, options: object, ok: string): Promise<EtatOperation> {
  try {
    await api(route, options as never);
    revalidatePath("/controle-interne", "layout");
    return { ok, envoi: (etat.envoi ?? 0) + 1 };
  } catch (e) {
    unstable_rethrow(e);
    return { erreur: libelleErreur(e), envoi: etat.envoi };
  }
}

const motif = (form: FormData) => champ(form, "reason");
const tableau = (v: string) =>
  v
    .split(/[,;\n]/)
    .map((x) => x.trim())
    .filter(Boolean);
const facultatif = (o: Record<string, string>) => Object.fromEntries(Object.entries(o).filter(([, v]) => v));

export async function creerControle(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const body = {
    entityId: champ(form, "entityId"),
    title: champ(form, "title"),
    objective: champ(form, "objective"),
    type: champ(form, "type"),
    nature: champ(form, "nature"),
    frequency: champ(form, "frequency"),
    ...facultatif({ key: champ(form, "key"), ownerId: champ(form, "ownerId") }),
    riskIds: tableau(champ(form, "riskIds")),
    obligationKeys: tableau(champ(form, "obligationKeys")),
  };
  if (!body.title || !body.objective) return { erreur: "Titre et objectif sont requis.", envoi: etat.envoi };
  return executer(etat, "POST /controls", { body }, "Contrôle créé dans la bibliothèque.");
}

export async function importerControles(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const fichier = form.get("fichier");
  const csv = fichier instanceof File && fichier.size ? await fichier.text() : champ(form, "csv");
  if (!csv) return { erreur: "Joignez un fichier CSV ou collez son contenu.", envoi: etat.envoi };
  const dryRun = form.get("dryRun") === "on";
  try {
    const r = (await api("POST /controls/import", { body: { entityId: champ(form, "entityId"), csv, dryRun } } as never)) as Record<string, unknown>;
    if (!dryRun) revalidatePath("/controle-interne", "layout");
    const n = (k: string) => (typeof r?.[k] === "number" ? (r[k] as number) : Array.isArray(r?.[k]) ? (r[k] as unknown[]).length : null);
    const bilan = [n("created") !== null && `${n("created")} créé(s)`, n("errors") !== null && `${n("errors")} erreur(s)`].filter(Boolean).join(", ");
    return { ok: `${dryRun ? "Simulation terminée" : "Import terminé"}${bilan ? ` : ${bilan}` : ""}.`, envoi: (etat.envoi ?? 0) + 1 };
  } catch (e) {
    unstable_rethrow(e);
    return { erreur: libelleErreur(e), envoi: etat.envoi };
  }
}

export async function deciderRecommandation(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const decision = champ(form, "decision");
  const reason = motif(form);
  if (decision !== "accepted" && reason.length < 20) return { erreur: "Motif de 20 caractères au moins pour adapter ou refuser.", envoi: etat.envoi };
  const titre = champ(form, "title");
  const body = {
    entityId: champ(form, "entityId"),
    obligationKey: champ(form, "obligationKey"),
    controlKey: champ(form, "controlKey"),
    decision,
    ...(reason ? { reason } : {}),
    ...(decision === "adapted" && titre ? { fields: { title: titre } } : {}),
  };
  return executer(etat, "POST /controls/recommendations/decide", { body }, decision === "refused" ? "Recommandation refusée." : "Recommandation retenue : le contrôle est ajouté.");
}

export async function versionnerControle(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const reason = motif(form);
  if (reason.length < 20) return { erreur: "Motif de 20 caractères au moins.", envoi: etat.envoi };
  const body = { reason, ...facultatif({ title: champ(form, "title"), objective: champ(form, "objective"), frequency: champ(form, "frequency"), nature: champ(form, "nature") }) };
  return executer(etat, "POST /controls/{id}/versions", { params: { id: champ(form, "id") }, body }, "Nouvelle version du contrôle enregistrée.");
}

export async function reaffecterControle(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const reason = motif(form);
  if (reason.length < 20) return { erreur: "Motif de 20 caractères au moins.", envoi: etat.envoi };
  return executer(etat, "POST /controls/{id}/reassign", { params: { id: champ(form, "id") }, body: { reason, ownerId: champ(form, "ownerId") } }, "Contrôle réaffecté.");
}

export async function desactiverControle(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const reason = motif(form);
  if (reason.length < 20) return { erreur: "Motif de 20 caractères au moins.", envoi: etat.envoi };
  return executer(etat, "POST /controls/{id}/deactivate", { params: { id: champ(form, "id") }, body: { reason } }, "Contrôle désactivé.");
}

export async function leverRevue(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const reason = motif(form);
  if (reason.length < 20) return { erreur: "Motif de 20 caractères au moins.", envoi: etat.envoi };
  return executer(etat, "POST /controls/{id}/review-flag/clear", { params: { id: champ(form, "id") }, body: { reason } }, "Signal de revue levé.");
}

export async function planifierTests(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const body = {
    population: champ(form, "population"),
    sampleSize: Number(champ(form, "sampleSize")),
    frequency: champ(form, "frequency"),
    testerId: champ(form, "testerId"),
    firstDue: champ(form, "firstDue"),
  };
  if (!body.population || !body.sampleSize || !body.testerId || !body.firstDue) return { erreur: "Tous les champs du plan de test sont requis.", envoi: etat.envoi };
  return executer(etat, "POST /controls/{id}/test-plan", { params: { id: champ(form, "id") }, body }, "Plan de test enregistré : les échéances sont générées.");
}

export async function demarrerTest(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const population = Number(champ(form, "population"));
  if (!population) return { erreur: "Indiquez la taille de la population.", envoi: etat.envoi };
  return executer(etat, "POST /control-tests/{id}/start", { params: { id: champ(form, "id") }, body: { population } }, "Test démarré : l’échantillon est tiré.");
}

export async function saisirResultats(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const n = Number(champ(form, "taille")) || 0;
  const results = Array.from({ length: n }, (_, i) => ({
    index: Number(champ(form, `index-${i}`) || i),
    label: champ(form, `label-${i}`) || `Élément ${i + 1}`,
    outcome: champ(form, `outcome-${i}`),
    ...(champ(form, `comment-${i}`) ? { comment: champ(form, `comment-${i}`) } : {}),
  })).filter((r) => r.outcome);
  if (!results.length) return { erreur: "Renseignez au moins un résultat.", envoi: etat.envoi };
  return executer(etat, "POST /control-tests/{id}/results", { params: { id: champ(form, "id") }, body: { results } }, `${results.length} résultat(s) enregistré(s).`);
}

export async function soumettreTest(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const summary = champ(form, "summary");
  if (summary.length < 20) return { erreur: "Synthèse de 20 caractères au moins.", envoi: etat.envoi };
  const body = { conclusion: champ(form, "conclusion"), summary, evidenceIds: tableau(champ(form, "evidenceIds")) };
  return executer(etat, "POST /control-tests/{id}/submit", { params: { id: champ(form, "id") }, body }, "Test soumis à la revue.");
}

export async function revoirTest(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const outcome = champ(form, "outcome");
  const comment = champ(form, "comment");
  if (outcome === "returned" && comment.length < 20) return { erreur: "Commentaire de 20 caractères au moins pour renvoyer le test.", envoi: etat.envoi };
  return executer(
    etat,
    "POST /control-tests/{id}/review",
    { params: { id: champ(form, "id") }, body: { outcome, ...(comment ? { comment } : {}) } },
    outcome === "validated" ? "Test validé." : "Test renvoyé au testeur.",
  );
}

export async function declarerDeficience(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const body = {
    controlId: champ(form, "controlId"),
    source: champ(form, "source"),
    title: champ(form, "title"),
    severity: champ(form, "severity"),
    ...facultatif({ cause: champ(form, "cause"), recommendation: champ(form, "recommendation") }),
  };
  if (!body.controlId || !body.title) return { erreur: "Contrôle et intitulé sont requis.", envoi: etat.envoi };
  return executer(etat, "POST /deficiencies", { body }, "Déficience déclarée.");
}

export async function qualifierDeficience(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const body = {
    severity: champ(form, "severity"),
    cause: champ(form, "cause"),
    recommendation: champ(form, "recommendation"),
    ...facultatif({ reason: motif(form) }),
  };
  if (!body.cause || !body.recommendation) return { erreur: "Cause et recommandation sont requises.", envoi: etat.envoi };
  return executer(etat, "POST /deficiencies/{id}/qualify", { params: { id: champ(form, "id") }, body }, "Déficience qualifiée.");
}

export async function lierActionDeficience(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const actionId = champ(form, "actionId");
  if (!actionId) return { erreur: "Choisissez l’action corrective.", envoi: etat.envoi };
  return executer(etat, "POST /deficiencies/{id}/actions", { params: { id: champ(form, "id") }, body: { actionId } }, "Action corrective liée.");
}

export async function planifierRetest(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  return executer(etat, "POST /deficiencies/{id}/retest", { params: { id: champ(form, "id") }, body: { dueDate: champ(form, "dueDate") } }, "Re-test planifié.");
}

export async function accepterDeficience(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const reason = motif(form);
  if (reason.length < 20) return { erreur: "Motif de 20 caractères au moins.", envoi: etat.envoi };
  return executer(etat, "POST /deficiencies/{id}/accept", { params: { id: champ(form, "id") }, body: { reason } }, "Risque résiduel accepté : la déficience est close.");
}

/** Détail d’un contrôle (lu à l’ouverture du panneau). */
export async function lireControle(idControle: string): Promise<{ donnees?: Record<string, unknown>; erreur?: string }> {
  try {
    return { donnees: await getControle(idControle) };
  } catch (e) {
    unstable_rethrow(e);
    return { erreur: libelleErreur(e) };
  }
}

/** Détail d’un test (échantillon, résultats). */
export async function lireTest(idTest: string): Promise<{ donnees?: Record<string, unknown>; erreur?: string }> {
  try {
    return { donnees: (await api("GET /control-tests/{id}", { params: { id: idTest } } as never)) as Record<string, unknown> };
  } catch (e) {
    unstable_rethrow(e);
    return { erreur: libelleErreur(e) };
  }
}

/** Déficience ouverte : détail complet (constat, actions liées, re-test, historique de qualification). */
export async function lireDeficience(id: string) {
  return lecture(async () => (await api("GET /deficiencies/{id}", { params: { id } } as never)) as Record<string, unknown>);
}
