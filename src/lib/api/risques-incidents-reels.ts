import "server-only";
import { api } from "@/lib/server/backend";
import type { UserView } from "@/types/api.gen";
import type { ProprietaireRisque } from "@/types/risques";
import type { CategorieBale, CategorieBaleId, ExtraIncidentApi, GraviteIncident, IncidentDetaille, RegistreIncidents, StatutIncident } from "@/types/risques-incidents";
import { getOptionsCreationRisque, getReferentielsReels, getRisquesReels } from "./risques-reels";

/*
 * Incidents de l'API (`GET /incidents`, déclaration et qualification E04).
 * Lecture tolérante : les réponses de ces routes ne sont pas typées dans l'OpenAPI.
 */

type Brut = Record<string, unknown>;
const texte = (v: unknown) => (typeof v === "string" ? v : "");

/** Titre tiré de la description : première phrase, coupée sur un mot au-delà de 90 caractères. */
const resume = (d: string) => {
  const phrase = d.split(/(?<=[.!?])\s|\s:\s/)[0].trim();
  if (phrase.length <= 90) return phrase;
  return phrase.slice(0, phrase.lastIndexOf(" ", 90)).replace(/[\s,;:]+$/, "") + "…";
};
const num = (v: unknown): number | null => (typeof v === "number" ? v : null);
const dateFr = (v: unknown) => (typeof v === "string" && v ? new Date(v).toLocaleDateString("fr-FR") : "");
const liste = (v: unknown) => (Array.isArray(v) ? v : ((v as { items?: unknown[] } | null)?.items ?? [])) as Brut[];

/** Rang de gravité (échelle de la méthode, 1 = la plus faible) → ton d'affichage. */
const GRAVITE_RANG: Record<number, GraviteIncident> = { 1: "mineur", 2: "modere", 3: "significatif", 4: "majeur" };

const STATUT: Record<string, StatutIncident> = { declared: "declare", qualified: "analyse", treating: "remediation", "closure-proposed": "remediation", closed: "clos" };

/** Libellés de l'échelle de gravité de la méthode de chaque entité (`risk-method.<entityId>`). */
async function echellesGravite(entites: string[]): Promise<Record<string, string[]>> {
  const paires = await Promise.all(
    entites.map(async (id) => {
      const v = await api("GET /parameter-sets/{key}/active", { params: { key: `risk-method.${id}` } }).catch(() => null);
      const severite = (v?.values as { severity?: { label?: string }[] } | undefined)?.severity ?? [];
      return [id, severite.map((s) => s.label ?? "")] as const;
    }),
  );
  return Object.fromEntries(paires);
}

const dateHeure = (v: unknown) => (typeof v === "string" && v ? new Date(v).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" }) : "");

/** Clôture d’un incident : proposée (cause racine, retour d’expérience), puis validée par une autre personne. */
function cloture(v: unknown, nom: (id: string) => string): ExtraIncidentApi["cloture"] {
  const c = v as Brut | null | undefined;
  if (!c) return null;
  const valideur = texte(c.validatedBy);
  return {
    causeRacine: texte(c.rootCause),
    retex: texte(c.lessons),
    proposePar: nom(texte(c.proposedBy)),
    proposeLe: dateHeure(c.proposedAt),
    valideePar: valideur ? nom(valideur) : "",
  };
}

/** Gravité renvoyée : rang, `{ rank }` ou `{ level }`. */
function rangGravite(v: unknown): number | null {
  if (typeof v === "number") return v;
  const o = v as { rank?: unknown; level?: unknown; value?: unknown } | null;
  return num(o?.rank) ?? num(o?.level) ?? num(o?.value);
}

export async function getRegistreIncidentsReel(): Promise<RegistreIncidents> {
  const [brut, sensibles, ref, options, risques, utilisateurs, actionsBrutes] = await Promise.all([
    api("GET /incidents") as Promise<unknown>,
    // Incidents sensibles : ceux que j’ai déclarés et, avec la permission dédiée, ceux du périmètre.
    (api("GET /incidents/sensitive") as Promise<unknown>).then(liste).catch(() => [] as Brut[]),
    getReferentielsReels(),
    getOptionsCreationRisque(),
    getRisquesReels(),
    api("GET /users").catch(() => [] as UserView[]),
    (api("GET /actions") as Promise<unknown>).then(liste).catch(() => [] as Brut[]),
  ]);
  // La liste ne donne qu’un résumé (sans description ni qualification) : on lit le détail de chaque incident.
  const vus = new Set<string>();
  const resumes = [...liste(brut), ...sensibles].filter((r) => {
    const id = texte(r._id ?? r.id);
    if (!id || vus.has(id)) return false;
    vus.add(id);
    return true;
  });
  const incidents = await Promise.all(
    resumes.map((r) =>
      Promise.all([
        api("GET /incidents/{id}", { params: { id: texte(r._id ?? r.id) } }).catch(() => ({})),
        (api("GET /incidents/{id}/declarations", { params: { id: texte(r._id ?? r.id) } }) as Promise<unknown>).then(liste).catch(() => [] as Brut[]),
      ]).then(([d, declarations]): Brut => ({ ...r, ...(d as Brut), declarations })),
    ),
  );
  const echelles = await echellesGravite([...new Set([...incidents.map((i) => texte(i.entityId)), ...options.entites.map((e) => e.id)])]);
  const nom = (id: string): ProprietaireRisque => {
    const connu = ref.proprietaires.find((p) => p.utilisateurId === id);
    if (connu) return connu;
    const n = utilisateurs.find((u) => u._id === id)?.name ?? "–";
    return { utilisateurId: id, initiales: n.slice(0, 2).toUpperCase(), nom: n, fonction: "", libelleFiltre: n } as ProprietaireRisque;
  };
  const categories: CategorieBale[] = ref.categories.map((c) => ({ id: c.id as unknown as CategorieBaleId, libelle: c.libelle, icone: "category" }));
  const detailles: (IncidentDetaille & { api: ExtraIncidentApi })[] = incidents.map((i) => {
    const id = texte(i._id ?? i.id);
    const q = (i.qualification ?? {}) as Brut;
    const rang = rangGravite(q.severity) ?? rangGravite(i.severityEstimate) ?? rangGravite(i.severity);
    const riskIds = Array.isArray(q.riskIds) && q.riskIds.length ? (q.riskIds as string[]) : Array.isArray(i.riskIds) ? (i.riskIds as string[]) : [];
    const risque = risques.find((r) => r.id === riskIds[0]);
    const pertes = Array.isArray(q.losses) ? (q.losses as { amount?: number; amountConverted?: number }[]) : [];
    const perteBrute = pertes.reduce((t, p) => t + (p.amountConverted ?? p.amount ?? 0), 0) / 1_000_000;
    return {
      id: texte(i.reference) || id,
      titre: texte(i.title) || resume(texte(i.description)),
      description: texte(i.description),
      categorie: texte(i.categoryCode) as CategorieBaleId,
      ligneMetier: options.processus.find((p) => p.id === texte(i.processId))?.libelle ?? "",
      entite: texte(i.entityId) as IncidentDetaille["entite"],
      risqueId: riskIds[0] ?? "",
      risqueReference: risque?.reference,
      survenance: dateFr(i.occurredAt),
      detection: dateFr(i.detectedAt ?? i.knownAt ?? i.declaredAt ?? i.createdAt),
      gravite: (rang && GRAVITE_RANG[rang]) || "mineur",
      statut: STATUT[texte(i.status)] ?? "declare",
      perteBrute,
      recuperation: 0,
      declarantId: texte(i.declaredBy ?? i.createdBy),
      causes: Array.isArray(q.causes) ? (q.causes as string[]).join(" ; ") : "",
      mesures: [],
      perteNette: perteBrute,
      categorieLibelle: ref.categories.find((c) => c.id === texte(i.categoryCode))?.libelle ?? texte(i.categoryCode),
      entiteLibelle: ref.entitesParId.get(texte(i.entityId)) ?? "",
      risqueLibelle: risque?.libelle ?? "",
      declarant: nom(texte(i.declaredBy ?? i.createdBy)),
      api: {
        id,
        statutApi: texte(i.status),
        graviteRang: rang,
        graviteLibelle: rang ? (echelles[texte(i.entityId)]?.[rang - 1] ?? `Niveau ${rang}`) : "Non estimée",
        processus: options.processus.find((p) => p.id === texte(i.processId))?.libelle ?? "",
        sensible: i.sensitive === true,
        donneesPersonnelles: i.personalData === true,
        cloture: cloture(i.closure, (u) => nom(u).nom),
        declarations: liste(i.declarations).map((d) => ({
          id: texte(d._id ?? d.id),
          autorite: texte(d.authorityLabel ?? d.authority ?? d.regulator ?? d.label) || "Autorité",
          statut: texte(d.status),
          echeance: dateHeure(d.dueAt ?? d.deadline ?? d.due),
          reference: texte(d.reference ?? d.acknowledgement),
        })),
        pieces: liste(i.attachments).map((p) => ({
          id: texte(p.fileId ?? p.id ?? p._id),
          nom: texte(p.name ?? p.filename ?? p.originalName) || "Pièce",
          type: texte(p.type ?? p.mimeType ?? p.contentType),
          taille: Number(p.size) || 0,
          ajouteLe: dateFr(p.uploadedAt ?? p.createdAt ?? p.at),
        })),
        actions: Array.isArray(i.actionIds) ? (i.actionIds as string[]) : liste(i.actions).map((a) => texte(a.id ?? a._id ?? a.actionId)),
      },
    };
  });
  const somme = (f: (i: IncidentDetaille) => number) => Math.round(detailles.reduce((t, i) => t + f(i), 0) * 10) / 10;
  return {
    incidents: detailles,
    suivi: {
      gravites: echelles,
      risques: risques.map((r) => ({ id: r.id, libelle: `${r.reference ?? r.id} · ${r.libelle}` })),
      actions: actionsBrutes.filter((a) => !["closed", "cancelled"].includes(texte(a.status))).map((a) => ({ id: texte(a.id ?? a._id), libelle: `${texte(a.reference)} · ${texte(a.title)}` })),
    },
    categories,
    // Six derniers mois de survenance présents dans la base.
    mois: [...new Set(detailles.map((i) => i.survenance.slice(3)))]
      .filter(Boolean)
      .sort((a, b) => a.split("/").reverse().join().localeCompare(b.split("/").reverse().join()))
      .slice(-6)
      .map((mm) => {
        const duMois = detailles.filter((i) => i.survenance.slice(3) === mm);
        const [m, a] = mm.split("/").map(Number);
        const libelle = new Date(Date.UTC(a, m - 1, 15)).toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
        return { libelle: libelle.charAt(0).toUpperCase() + libelle.slice(1), nombre: duMois.length, perteNette: Math.round(duMois.reduce((t, i) => t + i.perteNette, 0) * 10) / 10 };
      }),
    synthese: {
      total: detailles.length,
      majeurs: detailles.filter((i) => i.gravite === "majeur").length,
      ouverts: detailles.filter((i) => i.statut !== "clos").length,
      perteBrute: somme((i) => i.perteBrute),
      recuperation: 0,
      perteNette: somme((i) => i.perteNette),
      appetenceAnnuelle: 0,
      declaresRegulateur: 0,
      delaiDetectionMoyen: 0,
    },
  };
}

export type ChoixIncident = {
  entites: { id: string; libelle: string }[];
  processus: { id: string; libelle: string }[];
  categories: { id: string; libelle: string }[];
  /** Libellés de l'échelle de gravité par entité (rang = position + 1). */
  gravites: Record<string, string[]>;
};

/** Listes de la modale « Déclarer un incident ». */
export async function getChoixIncident(): Promise<ChoixIncident> {
  const options = await getOptionsCreationRisque();
  const gravites = await echellesGravite(options.entites.map((e) => e.id));
  return { entites: options.entites, processus: options.processus, categories: options.categories, gravites };
}

/** Action corrective rattachée à un incident, pour l’onglet Actions correctives de sa page. */
export type ActionIncident = { id: string; reference: string; titre: string; responsable: string; echeance: string; statut: string; avancement: number; terminee: boolean; priorite: string };

const STATUT_ACTION: Record<string, string> = {
  draft: "Brouillon",
  open: "Ouverte",
  "in-progress": "En cours",
  blocked: "Bloquée",
  "pending-validation": "Clôture à viser",
  closing: "Clôture à viser",
  "closure-requested": "Clôture à viser",
  closed: "Terminée",
  done: "Terminée",
  validated: "Terminée",
  cancelled: "Annulée",
};
const PRIORITE_ACTION: Record<string, string> = { critical: "critique", high: "haute", medium: "moyenne", low: "basse" };

/** Détail des actions rattachées (`GET /actions/{id}`) ; une action illisible garde son identifiant. */
export async function getActionsIncident(ids: string[]): Promise<ActionIncident[]> {
  if (!ids.length) return [];
  const [details, utilisateurs] = await Promise.all([
    Promise.all(ids.map((id) => (api("GET /actions/{id}", { params: { id } }) as Promise<unknown>).then((d) => (d ?? {}) as Brut).catch(() => ({}) as Brut))),
    api("GET /users").catch(() => [] as UserView[]),
  ]);
  return ids.map((id, i) => {
    const a = details[i];
    const statut = texte(a.status);
    return {
      id,
      reference: texte(a.reference) || id.slice(-6).toUpperCase(),
      titre: texte(a.title) || "Action",
      responsable: utilisateurs.find((u) => u._id === texte(a.ownerId))?.name ?? "–",
      echeance: dateFr(a.dueDate),
      statut: STATUT_ACTION[statut] ?? (statut || "–"),
      avancement: Math.max(0, Math.min(100, num(a.progress) ?? 0)),
      terminee: ["closed", "done", "validated"].includes(statut),
      priorite: PRIORITE_ACTION[texte(a.priority)] ?? "",
    };
  });
}
