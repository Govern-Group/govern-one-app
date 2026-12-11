"use server";

import { api } from "@/lib/server/backend";
import { executerSpec, lecture, type SpecOperation } from "@/lib/server/operations";
import type { EtatOperation } from "@/features/risques/operation";

const v = (form: FormData, n: string) => String(form.get(n) ?? "").trim();
const json = (form: FormData, n: string): unknown[] | string => {
  try {
    const r = JSON.parse(v(form, n) || "[]") as unknown;
    return Array.isArray(r) ? r : "Le contenu doit être une liste JSON.";
  } catch {
    return "Contenu JSON illisible.";
  }
};
const importer = (form: FormData) => {
  const items = json(form, "items");
  return typeof items === "string" ? items : { items };
};

const SPECS: Record<string, SpecOperation> = {
  /* Instances, catégories et règles */
  "instance-creer": {
    route: "POST /governance/instances",
    corps: { name: "s", entityId: "s", type: "s", periodicity: "s", code: "s", origin: "s" },
    requis: ["name", "entityId", "code"],
    ok: "Instance créée en brouillon.",
  },
  "instance-reglages": {
    route: "PATCH /governance/instances/{id}/settings",
    params: ["id"],
    corps: { noticeHours: "n", proxyCounts: "b", maxProxies: "n", defaultCategoryId: "s" },
    ok: "Paramètres de l’instance enregistrés.",
  },
  "instance-activer": { route: "POST /governance/instances/{id}/activate", params: ["id"], ok: "Instance activée." },
  "instance-archiver": { route: "POST /governance/instances/{id}/archive", params: ["id"], corps: { reason: "s" }, motifs: ["reason"], ok: "Instance archivée." },
  "instance-supprimer": { route: "DELETE /governance/instances/{id}", params: ["id"], ok: "Brouillon d’instance supprimé." },
  "categorie-creer": { route: "POST /governance/instances/{instanceId}/categories", params: ["instanceId"], corps: { name: "s" }, requis: ["name"], ok: "Catégorie de décision créée." },
  "regle-creer": {
    route: "POST /governance/categories/{categoryId}/rules",
    params: ["categoryId"],
    corps: { rule: "j", preset: "s" },
    ok: "Règle de décision rédigée : elle doit être approuvée.",
  },
  "regle-modifier": { route: "PATCH /governance/rules/{ruleId}", params: ["ruleId"], corps: { rule: "j" }, requis: ["rule"], ok: "Règle modifiée." },
  "regle-approuver": {
    route: "POST /governance/rules/{ruleId}/approve",
    params: ["ruleId"],
    corps: { expectedHash: "s" },
    ok: "Règle approuvée.",
    erreurs: { SOD_VIOLATION: "Vous avez rédigé cette règle : une autre personne doit l’approuver." },
  },
  "membre-ajouter": {
    route: "POST /governance/instances/{id}/members",
    params: ["id"],
    corps: { userId: "s", function: "s", votingRight: "b", weight: "n", startDate: "s", endDate: "s", indefiniteJustification: "s" },
    calcul: (form) => (v(form, "invite") ? { guest: { name: v(form, "invite"), ...(v(form, "emailInvite") ? { email: v(form, "emailInvite") } : {}) } } : {}),
    requis: ["startDate"],
    ok: "Mandat ajouté à la composition.",
  },
  "mandat-modifier": {
    route: "PATCH /governance/mandates/{id}",
    params: ["id"],
    corps: { function: "s", votingRight: "b", weight: "n", startDate: "s", endDate: "s", reason: "s" },
    motifs: ["reason"],
    ok: "Mandat modifié.",
  },
  "mandat-renouveler": {
    route: "POST /governance/mandates/{id}/renew",
    params: ["id"],
    corps: { startDate: "s", endDate: "s", justification: "s" },
    requis: ["startDate"],
    motifs: ["justification"],
    ok: "Mandat renouvelé.",
  },
  /* Séances */
  "seance-creer": {
    route: "POST /governance/instances/{id}/meetings",
    params: ["id"],
    corps: { title: "s", startAt: "s", durationMinutes: "n", mode: "s", location: "s", videoLink: "s", backdatedReason: "s" },
    requis: ["title", "startAt", "durationMinutes"],
    ok: "Séance planifiée.",
  },
  "point-ajouter": {
    route: "POST /governance/meetings/{id}/items",
    params: ["id"],
    corps: { title: "s", type: "s", rapporteurId: "s", categoryId: "s" },
    requis: ["title"],
    ok: "Point ajouté à l’ordre du jour.",
  },
  "point-deplacer": { route: "POST /governance/meetings/{id}/items/{itemId}/move", params: ["id", "itemId"], corps: { direction: "s" }, ok: "Ordre du jour réordonné." },
  "seance-reporter": { route: "POST /governance/meetings/{id}/postpone", params: ["id"], corps: { dueDate: "s", reason: "s" }, requis: ["dueDate"], motifs: ["reason"], ok: "Séance reportée." },
  "seance-annuler": { route: "POST /governance/meetings/{id}/cancel", params: ["id"], corps: { reason: "s" }, motifs: ["reason"], ok: "Séance annulée." },
  "seance-convoquer": {
    route: "POST /governance/meetings/{id}/convene",
    params: ["id"],
    corps: { lateJustification: "s" },
    ok: "Convocations envoyées aux membres.",
    erreurs: { PREAVIS_INSUFFISANT: "Le délai de convocation n’est pas respecté : justifiez la convocation tardive." },
  },
  "seance-repondre": { route: "POST /governance/meetings/{id}/respond", params: ["id"], corps: { accept: "b", reason: "s" }, ok: "Réponse à la convocation enregistrée." },
  "seance-ouvrir": { route: "POST /governance/meetings/{id}/open", params: ["id"], ok: "Séance ouverte." },
  "seance-presence": { route: "POST /governance/meetings/{id}/attendance", params: ["id"], corps: { userId: "s", mode: "s" }, requis: ["userId"], ok: "Présence enregistrée." },
  "seance-pouvoir": { route: "POST /governance/meetings/{id}/proxies", params: ["id"], corps: { from: "s", to: "s", document: "s" }, requis: ["from", "to"], ok: "Pouvoir enregistré." },
  "seance-deport": { route: "POST /governance/meetings/{id}/recusals", params: ["id"], corps: { userId: "s", itemId: "s" }, requis: ["userId", "itemId"], ok: "Déport enregistré sur le point." },
  "point-ouvrir": { route: "POST /governance/meetings/{id}/items/{itemId}/open", params: ["id", "itemId"], ok: "Point ouvert : le quorum est vérifié." },
  "seance-clore": { route: "POST /governance/meetings/{id}/close", params: ["id"], ok: "Séance close." },
  "seance-document": {
    route: "POST /governance/meetings/{id}/documents",
    params: ["id"],
    query: { classification: "s", level: "s" },
    fichier: "fichier",
    ok: "Document versé au dossier de séance.",
  },
  "seance-invite": {
    route: "POST /governance/meetings/{id}/guests",
    params: ["id"],
    corps: { email: "s", name: "s" },
    requis: ["email", "name"],
    ok: "Invité ajouté : il reçoit un accès limité aux documents.",
  },
  "document-niveau": { route: "POST /governance/instance-docs/documents/{docId}/level", params: ["docId"], corps: { level: "s", reason: "s" }, ok: "Niveau d’accès du document modifié." },
  /* Décisions */
  "decision-rediger": {
    route: "POST /governance/meetings/{id}/items/{itemId}/decisions",
    params: ["id", "itemId"],
    corps: { title: "s", text: "s", objectKey: "s" },
    calcul: (form) => (v(form, "rectifieId") ? { rectifies: { decisionId: v(form, "rectifieId"), kind: v(form, "rectifieType") || "rectifie", reason: v(form, "rectifieMotif") } } : {}),
    requis: ["title", "text"],
    ok: "Projet de décision rédigé.",
  },
  "decision-modifier": { route: "PATCH /governance/decisions/{id}", params: ["id"], corps: { title: "s", text: "s" }, ok: "Projet de décision modifié." },
  "decision-voter": {
    route: "POST /governance/decisions/{id}/vote",
    params: ["id"],
    corps: { for: "n", against: "n", abstain: "n", presidentVote: "s" },
    calcul: () => ({ mode: "totals" }),
    ok: (r) => {
      const o = (r ?? {}) as Record<string, unknown>;
      return o.adopted === true || o.status === "adopted"
        ? "Vote enregistré : décision adoptée."
        : o.adopted === false || o.status === "rejected"
          ? "Vote enregistré : décision rejetée."
          : "Vote enregistré.";
    },
  },
  "decision-annuler": { route: "POST /governance/decisions/{id}/cancel", params: ["id"], corps: { reason: "s" }, motifs: ["reason"], ok: "Décision annulée." },
  "decision-executer": { route: "POST /governance/decisions/{id}/execute", params: ["id"], corps: { reason: "s" }, motifs: ["reason"], ok: "Exécution de la décision enregistrée." },
  "decision-lier": { route: "POST /governance/decisions/{id}/links", params: ["id"], corps: { type: "s", id: "s", remove: "b", reason: "s" }, requis: ["id"], ok: "Lien de la décision mis à jour." },
  "decisions-importer": { route: "POST /governance/instances/{id}/decisions/import", params: ["id"], calcul: importer, ok: "Décisions historiques importées." },
  /* Délégations */
  "delegation-creer": {
    route: "POST /governance/delegations",
    corps: { kind: "s", delegatorId: "s", delegateId: "s", acts: "l", entityIds: "l", threshold: "n", startDate: "s", endDate: "s", reason: "s" },
    requis: ["delegatorId", "delegateId", "acts", "entityIds", "startDate", "endDate"],
    motifs: ["reason"],
    ok: "Délégation créée : elle attend la confirmation du délégant et l’acceptation du délégataire.",
  },
  "delegation-confirmer": { route: "POST /governance/delegations/{id}/confirm", params: ["id"], ok: "Délégation confirmée par le délégant." },
  "delegation-accepter": { route: "POST /governance/delegations/{id}/accept", params: ["id"], ok: "Délégation acceptée." },
  "delegation-revoquer": { route: "POST /governance/delegations/{id}/revoke", params: ["id"], corps: { reason: "s" }, motifs: ["reason"], ok: "Délégation révoquée." },
  "delegations-importer": { route: "POST /governance/delegations/import", calcul: importer, ok: "Délégations importées." },
  /* Procès-verbaux */
  "modele-pv-creer": {
    route: "POST /governance/instances/{id}/minutes-templates",
    params: ["id"],
    corps: { key: "s", title: "s", kind: "s", sections: "l" },
    requis: ["key", "title", "sections"],
    ok: "Modèle de PV rédigé.",
  },
  "modele-pv-approuver": { route: "POST /governance/instances/{id}/minutes-templates/{v}/approve", params: ["id", "v"], ok: "Modèle de PV approuvé." },
  "pv-generer": { route: "POST /governance/meetings/{id}/minutes", params: ["id"], ok: "Projet de PV généré à partir de la séance." },
  "pv-soumettre": { route: "POST /governance/minutes/{id}/submit", params: ["id"], corps: { reviewers: "l" }, requis: ["reviewers"], ok: "PV soumis à la relecture." },
  "pv-relu": { route: "POST /governance/minutes/{id}/reviewed", params: ["id"], ok: "Relecture enregistrée." },
  "pv-approuver": { route: "POST /governance/minutes/{id}/approve", params: ["id"], ok: "PV approuvé." },
  "pv-figer": { route: "POST /governance/minutes/{id}/freeze", params: ["id"], ok: "PV figé : PDF scellé et empreinte calculée." },
  "pv-supprimer": { route: "DELETE /governance/minutes/{id}", params: ["id"], ok: "Projet de PV supprimé." },
  "pv-erratum": { route: "POST /governance/minutes/{id}/errata", params: ["id"], corps: { reason: "s", correction: "s" }, motifs: ["reason"], requis: ["correction"], ok: "Erratum rédigé." },
  "erratum-relu": { route: "POST /governance/minutes/{id}/errata/{n}/reviewed", params: ["id", "n"], ok: "Relecture de l’erratum enregistrée." },
  "erratum-approuver": { route: "POST /governance/minutes/{id}/errata/{n}/approve", params: ["id", "n"], ok: "Erratum approuvé." },
  "erratum-figer": { route: "POST /governance/minutes/{id}/errata/{n}/freeze", params: ["id", "n"], ok: "Erratum figé." },
  "pv-sections-libres": {
    route: "PATCH /governance/minutes/{id}/free",
    params: ["id"],
    calcul: (form) => {
      const body = v(form, "body");
      if (!body) return "Saisissez le texte de la section.";
      return { sections: [{ ...(v(form, "key") ? { key: v(form, "key") } : {}), title: v(form, "title"), body }] };
    },
    erreurs: {
      SECTION_VERROUILLEE: "Section calculée à partir de la séance : elle ne se modifie pas à la main.",
      PV_FIGE: "PV approuvé ou figé : seules des errata sont possibles.",
    },
    ok: "Section enregistrée : le PV repasse en relecture par une autre personne que le rédacteur.",
  },
  "pv-annexe": { route: "POST /governance/minutes/{id}/annexes", params: ["id"], fichier: "fichier", ok: "Annexe ajoutée au PV." },
  "pv-verifier": {
    route: "POST /governance/minutes/verify",
    query: { minutesId: "s" },
    fichier: "fichier",
    ok: (r) => {
      const o = (r ?? {}) as Record<string, unknown>;
      const res = String(o.result ?? o.status ?? o.verdict ?? "");
      return /non|mismatch|invalid/i.test(res)
        ? `Document non conforme${o.expectedHash ? ` : empreinte attendue ${String(o.expectedHash)}` : ""}.`
        : /conforme|valid|match/i.test(res)
          ? "Document conforme au PV figé."
          : "Document inconnu : aucun PV figé ne correspond.";
    },
  },
  "pv-importer": { route: "POST /governance/instances/{id}/minutes/import", params: ["id"], calcul: importer, ok: "PV historiques importés." },
  /* Politiques */
  "politique-creer": {
    route: "POST /policies",
    corps: { entityId: "s", title: "s", ownerId: "s", level: "s", appliesTo: "l", includeChildren: "b" },
    calcul: (form) => (v(form, "contenu") ? { sections: [{ title: v(form, "titreSection") || "Dispositions", body: v(form, "contenu") }] } : {}),
    requis: ["entityId", "title", "ownerId"],
    ok: "Politique créée en brouillon.",
  },
  "politique-version-modifier": {
    route: "PATCH /policies/{id}/versions/{v}",
    params: ["id", "v"],
    corps: { title: "s", ownerId: "s", level: "s" },
    calcul: (form) => (v(form, "contenu") ? { sections: [{ title: v(form, "titreSection") || "Dispositions", body: v(form, "contenu") }] } : {}),
    ok: "Brouillon modifié.",
  },
  "politique-version-supprimer": { route: "DELETE /policies/{id}/versions/{v}", params: ["id", "v"], ok: "Brouillon supprimé." },
  "politique-soumettre": {
    route: "POST /policies/{id}/versions/{v}/submit",
    params: ["id", "v"],
    corps: { reviewers: "l", dueDate: "s" },
    requis: ["reviewers"],
    ok: "Version soumise à la relecture.",
  },
  "politique-commenter": { route: "POST /policies/{id}/versions/{v}/comments", params: ["id", "v"], corps: { text: "s" }, requis: ["text"], ok: "Commentaire ajouté." },
  "politique-relue": { route: "POST /policies/{id}/versions/{v}/reviewed", params: ["id", "v"], ok: "Relecture enregistrée." },
  "politique-renvoyer": { route: "POST /policies/{id}/versions/{v}/return", params: ["id", "v"], corps: { reason: "s" }, motifs: ["reason"], ok: "Version renvoyée à l’auteur." },
  "politique-approuver": {
    route: "POST /policies/{id}/versions/{v}/approve",
    params: ["id", "v"],
    corps: { decisionReference: "s" },
    ok: "Version approuvée.",
    erreurs: { SOD_VIOLATION: "Vous avez rédigé cette version : une autre personne doit l’approuver." },
  },
  "politique-publier": {
    route: "POST /policies/{id}/versions/{v}/publish",
    params: ["id", "v"],
    corps: { effectiveDate: "s", nextReviewDate: "s", retroactiveReason: "s" },
    ok: "Version publiée : elle est en vigueur à sa date d’effet.",
  },
  "politique-nouvelle-version": { route: "POST /policies/{id}/versions", params: ["id"], ok: "Nouvelle version ouverte en brouillon." },
  "politique-revue": {
    route: "POST /policies/{id}/review",
    params: ["id"],
    corps: { justification: "s", nextReviewDate: "s" },
    requis: ["nextReviewDate"],
    motifs: ["justification"],
    ok: "Revue périodique proposée : elle doit être confirmée.",
  },
  "politique-revue-confirmer": { route: "POST /policies/{id}/review/confirm", params: ["id"], ok: "Revue périodique confirmée." },
  "politique-archiver": { route: "POST /policies/{id}/archive", params: ["id"], corps: { reason: "s" }, motifs: ["reason"], ok: "Politique archivée." },
  "politique-supprimer": { route: "DELETE /policies/{id}", params: ["id"], ok: "Politique supprimée." },
  "politique-annexe": { route: "POST /policies/{id}/versions/{v}/annexes", params: ["id", "v"], fichier: "fichier", ok: "Annexe ajoutée à la version." },
  "politiques-importer": { route: "POST /policies/import", calcul: importer, ok: "Politiques historiques importées." },
  "groupe-creer": { route: "POST /policies/groups", corps: { name: "s", entityId: "s", memberIds: "l" }, requis: ["name", "entityId"], ok: "Groupe de diffusion créé." },
  "diffusion-creer": {
    route: "POST /policies/{policyId}/distributions",
    params: ["policyId"],
    corps: { dueDate: "s" },
    calcul: (form) => {
      const entites = v(form, "entites")
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean);
      const groupes = v(form, "groupes")
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean);
      if (!entites.length && !groupes.length) return "Choisissez une entité ou un groupe destinataire.";
      return {
        target: { ...(entites.length ? { entities: entites.map((id) => ({ id, includeChildren: form.get("includeChildren") === "on" })) } : {}), ...(groupes.length ? { groups: groupes } : {}) },
      };
    },
    requis: ["dueDate"],
    ok: "Diffusion lancée : les destinataires doivent lire et attester.",
  },
  "diffusion-completer": { route: "POST /policies/distributions/{id}/complement", params: ["id"], ok: "Diffusion complétée aux nouveaux destinataires." },
  "diffusion-attester": { route: "POST /policies/distributions/{id}/attest", params: ["id"], calcul: () => ({ channel: "web" }), ok: "Lecture attestée." },
};

/** Point d’entrée unique des opérations de Gouvernance (champ caché `op`). */
export async function operationGouvernance(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  return executerSpec(SPECS[v(form, "op")], etat, form, "/gouvernance");
}

const p = (id: string) => ({ params: { id } }) as never;

/** Instance ouverte : détail, composition, catégories (et leurs règles), état de préparation, séances, modèles de PV. */
export async function lireInstance(id: string) {
  return lecture(async () => {
    const [detail, composition, categories, preparation, seances, modeles] = await Promise.all([
      api("GET /governance/instances/{id}", p(id)),
      api("GET /governance/instances/{id}/composition", p(id)).catch(() => []),
      api("GET /governance/instances/{instanceId}/categories", { params: { instanceId: id } } as never).catch(() => []),
      api("GET /governance/instances/{instanceId}/readiness", { params: { instanceId: id } } as never).catch(() => null),
      api("GET /governance/instances/{id}/meetings", p(id)).catch(() => []),
      api("GET /governance/instances/{id}/minutes-templates", p(id)).catch(() => []),
    ]);
    const cats = (Array.isArray(categories) ? categories : []) as Record<string, unknown>[];
    const regles = await Promise.all(cats.map((c) => api("GET /governance/categories/{categoryId}/rules", { params: { categoryId: String(c.id ?? c._id) } } as never).catch(() => [])));
    return { detail, composition, categories: cats.map((c, i) => ({ ...c, regles: regles[i] })), preparation, seances, modeles } as Record<string, unknown>;
  });
}

/** Simulation d’une règle de décision (quorum et majorité) sur une configuration de votants. */
export async function simulerRegle(categoryId: string, corps: string) {
  return lecture(async () => {
    const body = JSON.parse(corps || "{}") as Record<string, unknown>;
    return (await api("POST /governance/categories/{categoryId}/simulate", { params: { categoryId }, body } as never)) as Record<string, unknown>;
  });
}

/** Comparaison champ par champ de deux versions de la règle d’une catégorie (Responsable conformité, Auditeur). */
export async function comparerRegles(categoryId: string, from: string, to: string) {
  return lecture(async () => (await api("GET /governance/categories/{categoryId}/rules/compare", { params: { categoryId }, query: { from, to } } as never)) as unknown);
}

/** Historique d’un mandat. */
export async function lireHistoriqueMandat(id: string) {
  return lecture(async () => (await api("GET /governance/mandates/{id}/history", p(id))) as unknown);
}

/** Séance ouverte : détail, convocations, documents, PV. */
export async function lireSeance(id: string) {
  return lecture(async () => {
    const [detail, convocations, documents, pv] = await Promise.all([
      api("GET /governance/meetings/{id}", p(id)),
      api("GET /governance/meetings/{id}/convocations", p(id)).catch(() => []),
      api("GET /governance/instance-docs/meetings/{id}/documents", p(id)).catch(() => []),
      api("GET /governance/instance-docs/meetings/{id}/minutes", p(id)).catch(() => null),
    ]);
    return { detail, convocations, documents, pv } as Record<string, unknown>;
  });
}

/** Décision ouverte : détail et votes nominatifs. */
export async function lireDecision(id: string) {
  return lecture(async () => {
    const [detail, votes, complet] = await Promise.all([
      api("GET /governance/decisions/{id}", p(id)),
      api("GET /governance/instance-docs/decisions/{id}/votes", p(id)).catch(() => []),
      // Texte complet diffusable (sans votes nominatifs), selon la politique d’accès aux documents d’instance.
      api("GET /governance/instance-docs/decisions/{id}", p(id)).catch(() => null),
    ]);
    return { detail, votes, complet } as Record<string, unknown>;
  });
}

/** PV ouvert : contenu, sections, errata. */
export async function lirePv(id: string) {
  return lecture(async () => (await api("GET /governance/minutes/{id}", p(id))) as Record<string, unknown>);
}

/** Dernière version connue d’une politique (liste des versions, sinon version courante). */
function derniereVersion(politique: unknown): string {
  const o = (politique ?? {}) as Record<string, unknown>;
  const versions = Array.isArray(o.versions) ? (o.versions as Record<string, unknown>[]) : [];
  const d = versions.at(-1) ?? ((o.currentVersion ?? o.latestVersion) as Record<string, unknown> | undefined);
  const n = d && typeof d === "object" ? (d.version ?? d.number) : (o.currentVersion ?? o.version);
  return n === undefined || n === null ? "" : String(n);
}

/** Politique ouverte : détail, texte complet et taux d’attestation de la dernière version, diffusions. */
export async function lirePolitique(id: string) {
  return lecture(async () => {
    const [detail, diffusions] = await Promise.all([api("GET /policies/{id}", p(id)), api("GET /policies/{policyId}/distributions", { params: { policyId: id } } as never).catch(() => [])]);
    const v = derniereVersion(detail);
    const [version, taux] = v
      ? await Promise.all([
          api("GET /policies/{id}/versions/{v}", { params: { id, v } } as never).catch(() => null),
          api("GET /policies/{policyId}/versions/{v}/attestation-rate", { params: { policyId: id, v } } as never).catch(() => null),
        ])
      : [null, null];
    return { detail, diffusions, version, taux } as Record<string, unknown>;
  });
}

/** Texte complet d’une version donnée d’une politique. */
export async function lireVersionPolitique(id: string, v: string) {
  return lecture(async () => (await api("GET /policies/{id}/versions/{v}", { params: { id, v } } as never)) as Record<string, unknown>);
}

/** Diffusion : liste figée des destinataires, exclus, et taux d’attestation ventilé (entité, rôle, groupe). */
export async function lireDetailDiffusion(id: string) {
  return lecture(async () => {
    const [detail, taux] = await Promise.all([api("GET /policies/distributions/{id}", p(id)), api("GET /policies/distributions/{id}/rate", p(id)).catch(() => null)]);
    return { detail, taux } as Record<string, unknown>;
  });
}

/** Délégation ouverte : détail complet (actes, entités, plafond, chaîne, confirmations). */
export async function lireDelegation(id: string) {
  return lecture(async () => (await api("GET /governance/delegations/{id}", p(id))) as Record<string, unknown>);
}

/** Comparaison de deux versions d’une politique. */
export async function comparerPolitique(id: string, a: string, b: string) {
  return lecture(async () => (await api("GET /policies/{id}/compare/{a}/{b}", { params: { id, a, b } } as never)) as unknown);
}

/** Lecture d’une diffusion pour attester (compte la lecture). */
export async function lireDiffusion(id: string) {
  return lecture(async () => (await api("GET /policies/distributions/{id}/read", p(id))) as Record<string, unknown>);
}
