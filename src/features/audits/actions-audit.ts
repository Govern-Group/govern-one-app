"use server";

import { api } from "@/lib/server/backend";
import { executerSpec, lecture, type SpecOperation } from "@/lib/server/operations";
import type { EtatOperation } from "@/features/risques/operation";

const v = (form: FormData, n: string) => String(form.get(n) ?? "").trim();

const SPECS: Record<string, SpecOperation> = {
  "programme-sujet": {
    route: "PUT /audits/programs/{year}",
    params: ["year"],
    calcul: (form) => {
      let items: unknown[] = [];
      try {
        items = JSON.parse(v(form, "existants") || "[]") as unknown[];
      } catch {
        /* programme illisible */
      }
      const titre = v(form, "title");
      if (!titre) return "Intitulé du sujet requis.";
      const sujet = {
        key: v(form, "key") || `sujet-${items.length + 1}`,
        title: titre,
        entityIds: v(form, "entityIds")
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean),
        riskIds: v(form, "riskIds")
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean),
        ...(v(form, "rationale") ? { rationale: v(form, "rationale") } : {}),
        quarter: Number(v(form, "quarter") || 1),
        estimatedDays: Number(v(form, "estimatedDays") || 5),
      };
      if (!sujet.riskIds.length && !sujet.rationale) return "Citez des risques ou donnez une justification.";
      return { items: [...items, sujet], ...(v(form, "reason") ? { reason: v(form, "reason") } : {}) };
    },
    ok: "Sujet ajouté au programme annuel.",
  },
  "programme-soumettre": { route: "POST /audits/programs/{year}/submit", params: ["year"], ok: "Programme soumis à l’approbation." },
  "programme-decision": {
    route: "POST /audits/programs/{year}/decision",
    params: ["year"],
    corps: { approve: "b", reason: "s", instance: "s" },
    ok: "Décision enregistrée sur le programme.",
    erreurs: { SOD_VIOLATION: "Vous avez établi ce programme : une autre personne doit l’approuver." },
  },
  "mission-ouvrir": {
    route: "POST /audits/missions",
    corps: { title: "s", entityIds: "l", objectives: "s", scope: "s", startDate: "s", endDate: "s", auditees: "l", responseDays: "n", programYear: "n", programItemKey: "s", reason: "s" },
    requis: ["title", "entityIds", "objectives", "scope", "startDate", "endDate"],
    ok: "Mission ouverte.",
  },
  "mission-avancer": {
    route: "POST /audits/missions/{id}/advance",
    params: ["id"],
    corps: { reason: "s" },
    motifs: ["reason"],
    ok: "Mission passée à l’étape suivante.",
    erreurs: { ETAPE_INCOMPLETE: "Étape incomplète : terminez les éléments attendus avant de passer à la suivante." },
  },
  "mission-annuler": { route: "POST /audits/missions/{id}/cancel", params: ["id"], corps: { reason: "s" }, motifs: ["reason"], ok: "Mission annulée." },
  "mission-equipe": {
    route: "POST /audits/missions/{id}/team",
    params: ["id"],
    corps: { userId: "s", role: "s", allocatedDays: "n", overloadReason: "s" },
    requis: ["userId", "allocatedDays"],
    ok: "Auditeur affecté.",
  },
  "mission-retrait": { route: "POST /audits/missions/{id}/team/{userId}/withdraw", params: ["id", "userId"], corps: { reason: "s" }, motifs: ["reason"], ok: "Membre retiré de l’équipe." },
  "mission-independance": {
    route: "POST /audits/missions/{id}/independence",
    params: ["id"],
    corps: { independent: "b", statement: "s" },
    requis: ["statement"],
    ok: "Déclaration d’indépendance enregistrée.",
  },
  "mission-audites": { route: "PUT /audits/missions/{id}/auditees", params: ["id"], corps: { auditees: "l" }, ok: "Audités de la mission mis à jour." },
  "mission-etape": {
    route: "PUT /audits/missions/{id}/work-program",
    params: ["id"],
    calcul: (form) => {
      let steps: unknown[] = [];
      try {
        steps = JSON.parse(v(form, "existants") || "[]") as unknown[];
      } catch {
        /* programme illisible */
      }
      if (!v(form, "title") || !v(form, "procedure")) return "Intitulé et procédure requis.";
      const etape = {
        key: v(form, "key") || `etape-${steps.length + 1}`,
        title: v(form, "title"),
        procedure: v(form, "procedure"),
        ...(v(form, "assigneeId") ? { assigneeId: v(form, "assigneeId") } : {}),
      };
      return { steps: [...steps, etape] };
    },
    ok: "Étape ajoutée au programme de travail.",
  },
  "feuille-documenter": {
    route: "POST /audits/missions/{id}/workpapers",
    params: ["id"],
    corps: { stepKey: "s", work: "s", conclusion: "s", evidenceIds: "l", channel: "s" },
    requis: ["stepKey", "work", "conclusion"],
    ok: "Feuille de travail enregistrée.",
  },
  "feuille-modifier": { route: "PATCH /audits/workpapers/{id}", params: ["id"], corps: { work: "s", conclusion: "s", evidenceIds: "l" }, ok: "Feuille modifiée (version conservée)." },
  "feuille-soumettre": { route: "POST /audits/workpapers/{id}/submit", params: ["id"], ok: "Feuille soumise à la supervision." },
  "feuille-revue": {
    route: "POST /audits/workpapers/{id}/review",
    params: ["id"],
    corps: { approve: "b", comment: "s" },
    ok: "Revue enregistrée.",
    erreurs: { SOD_VIOLATION: "Vous êtes l’auteur de cette feuille : la supervision revient à une autre personne." },
  },
  "demande-adresser": {
    route: "POST /audits/missions/{id}/requests",
    params: ["id"],
    corps: { addresseeId: "s", question: "s", dueDate: "s" },
    requis: ["addresseeId", "question", "dueDate"],
    ok: "Demande d’information adressée.",
  },
  "demande-clore": { route: "POST /audits/requests/{id}/close", params: ["id"], corps: { comment: "s" }, ok: "Demande close." },
  "constat-formaliser": {
    route: "POST /audits/missions/{id}/findings",
    params: ["id"],
    corps: { title: "s", entityId: "s", criterion: "s", condition: "s", cause: "s", effect: "s", severity: "s", recommendation: "s", auditeeId: "s", workpaperIds: "l" },
    requis: ["title", "criterion", "condition", "cause", "effect", "recommendation", "auditeeId", "workpaperIds"],
    ok: "Constat formalisé.",
  },
  "constat-modifier": {
    route: "PATCH /audits/findings/{id}",
    params: ["id"],
    corps: { title: "s", criterion: "s", condition: "s", cause: "s", effect: "s", severity: "s", recommendation: "s" },
    ok: "Constat modifié.",
  },
  "constat-envoyer": { route: "POST /audits/findings/{id}/send", params: ["id"], ok: "Constat envoyé à l’audité." },
  "constat-position": { route: "POST /audits/findings/{id}/position", params: ["id"], corps: { text: "s" }, motifs: ["text"], ok: "Position de l’audit enregistrée." },
  "rapport-projet": {
    route: "POST /audits/missions/{id}/report",
    params: ["id"],
    corps: { summary: "s", opinion: "s" },
    motifs: ["summary"],
    ok: "Projet de rapport établi.",
  },
  "rapport-emettre": {
    route: "POST /audits/reports/{id}/issue",
    params: ["id"],
    ok: "Rapport émis : PDF figé et scellé.",
    erreurs: { SOD_VIOLATION: "Vous avez rédigé ce rapport : son émission revient au superviseur." },
  },
  "rapport-erratum": { route: "POST /audits/reports/{id}/erratum", params: ["id"], corps: { reason: "s", correction: "s" }, motifs: ["reason"], requis: ["correction"], ok: "Erratum préparé." },
  "rapport-diffuser": {
    route: "POST /audits/reports/{id}/distribution",
    params: ["id"],
    calcul: (form) => (v(form, "userId") ? { recipients: [{ userId: v(form, "userId"), level: v(form, "level") || "summary" }] } : "Choisissez le destinataire."),
    ok: "Destinataire ajouté à la diffusion.",
  },
  "rapport-retirer": { route: "DELETE /audits/reports/{id}/distribution/{userId}", params: ["id", "userId"], ok: "Destinataire retiré." },
  "reco-action": {
    route: "POST /audits/findings/{id}/actions",
    params: ["id"],
    corps: { title: "s", ownerId: "s", dueDate: "s" },
    requis: ["title", "ownerId", "dueDate"],
    ok: "Action de mise en œuvre rattachée.",
  },
  "reco-verifier": {
    route: "POST /audits/findings/{id}/verify",
    params: ["id"],
    corps: { effective: "b", comment: "s", evidenceIds: "l" },
    motifs: ["comment"],
    ok: "Vérification enregistrée.",
  },
  "audite-repondre": {
    route: "POST /audits/auditee/requests/{id}/answer",
    params: ["id"],
    corps: { text: "s", evidenceIds: "l" },
    requis: ["text"],
    ok: "Réponse transmise à l’équipe d’audit.",
  },
  "audite-constat": {
    route: "POST /audits/auditee/findings/{id}/response",
    params: ["id"],
    corps: { agreement: "s", text: "s", actionPlan: "s" },
    motifs: ["text"],
    ok: "Réponse au constat transmise.",
  },
};

/** Point d’entrée unique des opérations de l’Audit interne (champ caché `op`). */
export async function operationAudit(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  return executerSpec(SPECS[v(form, "op")], etat, form, "/audits");
}

/** Mission ouverte dans le panneau : détail, feuilles, demandes et constats. */
export async function lireMissionAudit(id: string) {
  return lecture(async () => {
    const p = { params: { id } } as never;
    const [detail, feuilles, demandes, constats] = await Promise.all([
      api("GET /audits/missions/{id}", p),
      api("GET /audits/missions/{id}/workpapers", p).catch(() => []),
      api("GET /audits/missions/{id}/requests", p).catch(() => []),
      api("GET /audits/missions/{id}/findings", p).catch(() => []),
    ]);
    const rapportId = String((detail as Record<string, unknown>)?.reportId ?? ((detail as Record<string, unknown>)?.report as Record<string, unknown> | undefined)?.id ?? "");
    const rapport = rapportId ? await api("GET /audits/reports/{id}", { params: { id: rapportId } } as never).catch(() => null) : null;
    return { detail, feuilles, demandes, constats, rapport } as Record<string, unknown>;
  });
}

/** Proposition de programme (univers d’audit classé) et charge des auditeurs. */
export async function lirePropositionAudit(annee: string) {
  return lecture(async () => {
    const [proposition, charge] = await Promise.all([
      api("GET /audits/programs/{year}/proposal", { params: { year: annee } } as never),
      api("GET /audits/workload", { query: { year: annee } } as never).catch(() => null),
    ]);
    return { proposition, charge } as Record<string, unknown>;
  });
}
