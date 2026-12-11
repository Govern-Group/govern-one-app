"use server";

import { api } from "@/lib/server/backend";
import { executerSpec, lecture, type SpecOperation } from "@/lib/server/operations";
import type { EtatOperation } from "@/features/risques/operation";

const v = (form: FormData, n: string) => String(form.get(n) ?? "").trim();
const liste = (s: string) =>
  s
    .split(/[,;\n]/)
    .map((x) => x.trim())
    .filter(Boolean);

const SPECS: Record<string, SpecOperation> = {
  "cadeau-declarer": {
    route: "POST /ethics/gifts",
    corps: { entityId: "s", direction: "s", kind: "s", date: "s", amount: "s", currency: "s", description: "s" },
    calcul: (form) =>
      v(form, "tiers")
        ? { thirdParty: { name: v(form, "tiers"), type: v(form, "typeTiers") || "other", ...(v(form, "organisation") ? { organisation: v(form, "organisation") } : {}) } }
        : "Nommez le tiers concerné.",
    requis: ["entityId", "date", "amount", "currency", "description"],
    ok: "Déclaration enregistrée.",
  },
  "cadeau-decider": {
    route: "POST /ethics/gifts/{id}/decide",
    params: ["id"],
    corps: { outcome: "s", reason: "s" },
    ok: "Décision enregistrée.",
    erreurs: { SOD_VIOLATION: "Vous ne pouvez pas décider de votre propre déclaration." },
  },
  "cadeau-retirer": { route: "POST /ethics/gifts/{id}/withdraw", params: ["id"], ok: "Déclaration retirée." },
  "conflit-declarer": {
    route: "POST /ethics/conflicts",
    corps: { entityId: "s", nature: "s", description: "s" },
    // La contrepartie est un objet pour l’API (CoiDto) : on transmet son nom.
    calcul: (form) => (v(form, "counterparty") ? { counterparty: { name: v(form, "counterparty") } } : {}),
    requis: ["entityId", "nature", "description"],
    ok: "Conflit d’intérêts déclaré.",
  },
  "conflit-qualifier": {
    route: "POST /ethics/conflicts/{id}/qualify",
    params: ["id"],
    corps: { level: "s", measures: "s" },
    calcul: (form) => {
      const recusal = { thirdParties: liste(v(form, "tiers")), keywords: liste(v(form, "motsCles")) };
      return recusal.thirdParties.length || recusal.keywords.length ? { recusal } : {};
    },
    requis: ["measures"],
    ok: "Conflit qualifié ; les mesures de récusation s’appliquent.",
  },
  "conflit-terminer": { route: "POST /ethics/conflicts/{id}/end", params: ["id"], corps: { endedAt: "s" }, requis: ["endedAt"], ok: "Fin du conflit enregistrée." },
  reglages: {
    route: "PUT /ethics/settings/{entityId}",
    params: ["entityId"],
    corps: { currency: "s", declarationThreshold: "s", approvalThreshold: "s", annualCapPerThirdParty: "s", approverMode: "s", reason: "s" },
    requis: ["currency", "declarationThreshold", "approvalThreshold", "annualCapPerThirdParty"],
    ok: "Seuils de l’entité enregistrés.",
  },
  designation: {
    route: "PUT /ethics/designation",
    corps: { holderId: "s", deputyId: "s", referents: "l" },
    requis: ["holderId"],
    ok: "Désignation du dispositif enregistrée.",
  },
  conservation: {
    route: "PUT /ethics/whistleblowing-retention",
    corps: { reason: "s", months: "n" },
    motifs: ["reason"],
    requis: ["months"],
    ok: "Durée de conservation des signalements enregistrée.",
  },
  "signal-accuser": { route: "POST /whistleblowing/reports/{id}/acknowledge", params: ["id"], ok: "Réception accusée auprès du lanceur d’alerte." },
  "signal-qualifier": {
    route: "POST /whistleblowing/reports/{id}/qualify",
    params: ["id"],
    corps: { admissible: "b", reason: "s", concernedUserIds: "l", investigatorId: "s" },
    motifs: ["reason"],
    ok: "Signalement qualifié.",
  },
  "signal-message": { route: "POST /whistleblowing/reports/{id}/messages", params: ["id"], corps: { body: "s" }, requis: ["body"], ok: "Message transmis au lanceur d’alerte." },
  "signal-conclure": { route: "POST /whistleblowing/reports/{id}/conclude", params: ["id"], corps: { outcome: "s", summary: "s" }, motifs: ["summary"], ok: "Enquête conclue." },
  "signal-clore": {
    route: "POST /whistleblowing/reports/{id}/close",
    params: ["id"],
    corps: { body: "s" },
    motifs: ["body"],
    ok: "Dossier clos ; le lanceur d’alerte est informé.",
    erreurs: { SOD_VIOLATION: "La clôture revient à un référent autre que l’enquêteur." },
  },
  "signal-recuser": { route: "POST /whistleblowing/reports/{id}/recuse", params: ["id"], corps: { reason: "s" }, motifs: ["reason"], ok: "Récusation enregistrée : le dossier est réaffecté." },
};

/** Point d’entrée unique des opérations Anticorruption et Signalements (champ caché `op`). */
export async function operationEthique(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  return executerSpec(SPECS[v(form, "op")], etat, form, "/anti-corruption");
}

/** Dossier de signalement (lecture journalisée) et piste des accès. */
/** Déclaration de cadeau ou d’invitation ouverte : détail complet (tiers, valeur, justification, décision). */
export async function lireCadeau(id: string) {
  return lecture(async () => (await api("GET /ethics/gifts/{id}", { params: { id } } as never)) as Record<string, unknown>);
}

export async function lireSignalement(id: string) {
  return lecture(async () => {
    const p = { params: { id } } as never;
    // La piste est lue après le dossier : elle contient ainsi la lecture qui vient d’être journalisée.
    const dossier = await api("GET /whistleblowing/reports/{id}", p);
    const piste = await api("GET /whistleblowing/reports/{id}/access-trail", p).catch(() => []);
    return { dossier, piste } as Record<string, unknown>;
  });
}

/** Seuils d’une entité. */
export async function lireReglagesEthique(entityId: string) {
  return lecture(async () => (await api("GET /ethics/settings", { query: { entityId } } as never)) as Record<string, unknown>);
}
