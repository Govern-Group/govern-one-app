import "server-only";
import { api } from "@/lib/server/backend";
import { type Brut, id, iso, liste, nombre, objet, premier, texte } from "@/lib/api/brut";
import { type LectureModule, lireModule } from "@/lib/api/module";

export type Personne = { id: string; nom: string };
export type RisqueCite = { id: string; reference: string; titre: string };
export type SujetProgramme = {
  cle: string;
  titre: string;
  trimestre: number | null;
  jours: number | null;
  entites: string[];
  risques: RisqueCite[];
  justification: string;
  /** Mission ouverte sur ce sujet, s’il y en a une. */
  mission: { id: string; reference: string; debut: string; fin: string } | null;
};
export type ProgrammeAudit = { annee: string; statut: string; version: number | null; motif: string; sujets: SujetProgramme[]; brut: Brut[] } | null;
export type MembreMission = { id: string; nom: string; role: string; jours: number | null; independant: boolean | null };
export type MissionAudit = {
  id: string;
  reference: string;
  titre: string;
  statut: string;
  debut: string;
  fin: string;
  entites: string[];
  equipe: MembreMission[];
  demandesOuvertes: number;
  constats: number;
  manque: string[];
  sujet: string;
};
export type ConstatAudit = {
  id: string;
  reference: string;
  titre: string;
  gravite: string;
  statut: string;
  missionId: string;
  mission: string;
  audite: string;
  echeance: string;
  accord: string;
  position: string;
  recommandation: string;
};
export type RecommandationAudit = {
  id: string;
  reference: string;
  titre: string;
  mission: string;
  gravite: string;
  statut: string;
  recommandation: string;
  audite: string;
  actions: number;
  actionsTerminees: number;
  echeance: string;
  relancee: boolean;
};
export type DemandeAudite = { id: string; question: string; mission: string; de: string; echeance: string; statut: string; enRetard: boolean };
export type ConstatAudite = { id: string; reference: string; titre: string; gravite: string; recommandation: string; echeance: string; accord: string; reponse: string };
export type VueAudite = { demandes: DemandeAudite[]; constats: ConstatAudite[]; missions: { id: string; reference: string; titre: string; statut: string; debut: string; fin: string }[] };
export type UniversAudit = { entiteId: string; nom: string; priorite: number | null; risques: number | null; deficiences: number | null; dernierAudit: string; principaux: string[] };
export type ChargeAuditeur = { id: string; nom: string; jours: number; capacite: number | null };

export type AuditApi = {
  annee: string;
  aujourdhui: string;
  programme: ProgrammeAudit;
  missions: MissionAudit[];
  constats: ConstatAudit[];
  recommandations: RecommandationAudit[];
  audite: VueAudite;
  univers: UniversAudit[];
  charge: ChargeAuditeur[];
  personnes: Personne[];
  entites: Personne[];
};

export const nomPersonne = (v: unknown) => texte(v) || texte(premier(objet(v), "displayName", "name", "email", "id"));
const cles = (v: unknown) => (Array.isArray(v) ? v.map((x) => texte(x) || texte(premier(objet(x), "id", "_id", "key"))).filter(Boolean) : []);
const ref = (o: Brut) => texte(premier(o, "reference", "ref", "code"));

/** Ce qui manque pour l’étape suivante : liste du serveur si elle existe, sinon déduite du détail de la mission. */
function manques(o: Brut): string[] {
  const serveur = liste(o.missing ?? o.blockers).map((x) => texte(x) || texte(objet(x).label));
  if (serveur.length) return serveur;
  const statut = texte(o.status);
  if (statut !== "planned" && statut !== "preparation") return [];
  const etapes = liste(objet(o.workProgram).steps ?? o.workProgram);
  return [
    ...(liste(o.team).length ? [] : ["l’équipe d’audit"]),
    ...(cles(o.auditees).length ? [] : ["les audités"]),
    ...(etapes.length ? [] : ["le programme de travail"]),
  ];
}

export async function getAuditApi(anneeDemandee?: string): Promise<LectureModule<AuditApi>> {
  return lireModule(async () => {
    const annee = /^\d{4}$/.test(anneeDemandee ?? "") ? String(anneeDemandee) : String(new Date().getFullYear());
    // Seule la lecture des missions n’a pas de repli : son refus (NOT_IN_EDITION…) rend le module indisponible.
    const [missionsBrutes, programmeBrut, recosBrutes, auditeBrut, personnes, entites, risques, proposition, charge] = await Promise.all([
      api("GET /audits/missions", {} as never).then(liste),
      api("GET /audits/programs/{year}", { params: { year: annee } } as never).catch(() => null),
      api("GET /audits/recommendations", {} as never)
        .then(liste)
        .catch(() => []),
      api("GET /audits/auditee", {} as never)
        .then(objet)
        .catch(() => ({}) as Brut),
      api("GET /users", {} as never)
        .then((r) => liste(r).map((u) => ({ id: id(u), nom: nomPersonne(u) })))
        .catch(() => [] as Personne[]),
      api("GET /entities")
        .then((r) => r.map((e) => ({ id: e._id, nom: e.name })))
        .catch(() => [] as Personne[]),
      api("GET /risks", {} as never)
        .then(liste)
        .catch(() => []),
      api("GET /audits/programs/{year}/proposal", { params: { year: annee } } as never)
        .then(liste)
        .catch(() => []),
      api("GET /audits/workload", { query: { year: annee } } as never)
        .then(liste)
        .catch(() => []),
    ]);

    const nomDe = (v: unknown) => {
      const cle = texte(v);
      return personnes.find((p) => p.id === cle)?.nom ?? nomPersonne(v);
    };
    const entiteDe = (cle: string) => entites.find((e) => e.id === cle)?.nom ?? cle;
    const risqueDe = (cle: string): RisqueCite => {
      const r = risques.find((x) => id(x) === cle);
      return { id: cle, reference: r ? ref(r) : cle, titre: r ? texte(r.title) : "" };
    };

    // Détail et constats de chaque mission : équipe, compteurs, éléments manquants pour l’étape suivante.
    const missionsDetail = await Promise.all(
      missionsBrutes.map(async (m) => {
        const p = { params: { id: id(m) } } as never;
        const [detail, constats] = await Promise.all([
          api("GET /audits/missions/{id}", p)
            .then(objet)
            .catch(() => m),
          api("GET /audits/missions/{id}/findings", p)
            .then(liste)
            .catch(() => []),
        ]);
        return { brut: { ...m, ...detail }, constats };
      }),
    );

    const missions: MissionAudit[] = missionsDetail.map(({ brut: o, constats }) => ({
      id: id(o),
      reference: ref(o),
      titre: texte(o.title),
      statut: texte(o.status),
      debut: iso(o.startDate),
      fin: iso(o.endDate),
      entites: cles(o.entityIds ?? o.entities).map(entiteDe),
      equipe: liste(o.team).map((e) => ({
        id: texte(e.userId),
        nom: nomDe(premier(e, "user", "userName", "userId")),
        role: texte(e.role),
        jours: nombre(e.allocatedDays),
        independant: typeof e.independent === "boolean" ? e.independent : null,
      })),
      demandesOuvertes: nombre(o.openRequests) ?? 0,
      constats: Array.isArray(o.findings) ? o.findings.length : (nombre(o.findings) ?? constats.length),
      manque: manques(o),
      sujet: texte(o.programItemKey),
    }));

    const constats: ConstatAudit[] = missionsDetail.flatMap(({ brut: m, constats: cs }) =>
      cs.map((c) => {
        const reponse = objet(c.response);
        return {
          id: id(c),
          reference: ref(c),
          titre: texte(c.title),
          gravite: texte(c.severity),
          statut: texte(c.status),
          missionId: id(m),
          mission: [ref(m), texte(m.title)].filter(Boolean).join(" · "),
          audite: nomDe(premier(c, "auditee", "auditeeName", "auditeeId")),
          echeance: iso(premier(c, "responseDue", "responseDueDate", "dueDate")),
          accord: texte(reponse.agreement),
          position: texte(objet(c.position).text ?? c.position),
          recommandation: texte(c.recommendation),
        };
      }),
    );

    let programme: ProgrammeAudit = null;
    if (programmeBrut) {
      const o = objet(programmeBrut);
      const courante = objet(o.current ?? o.version ?? o);
      const items = liste(courante.items ?? o.items);
      programme = {
        annee,
        statut: texte(premier(courante, "status") ?? o.status),
        version: nombre(premier(courante, "version", "number")),
        motif: texte(premier(courante, "reason", "revisionReason")),
        brut: items,
        sujets: items.map((s) => {
          const cle = texte(s.key);
          const m = missionsDetail.find(({ brut }) => cle && texte(brut.programItemKey) === cle && String(brut.programYear ?? annee) === annee)?.brut;
          return {
            cle,
            titre: texte(s.title),
            trimestre: nombre(s.quarter),
            jours: nombre(s.estimatedDays),
            entites: cles(s.entityIds ?? s.entities).map(entiteDe),
            risques: cles(s.riskIds ?? s.risks).map(risqueDe),
            justification: texte(s.rationale),
            mission: m ? { id: id(m), reference: ref(m), debut: iso(m.startDate), fin: iso(m.endDate) } : null,
          };
        }),
      };
    }

    const recommandations: RecommandationAudit[] = recosBrutes.map((o) => {
      const actions = liste(o.actions);
      return {
        id: texte(premier(o, "findingId", "id", "_id")),
        reference: ref(o),
        titre: texte(o.title),
        mission: texte(premier(o, "missionReference", "missionTitle", "missionId")),
        gravite: texte(o.severity),
        statut: texte(premier(o, "followUp", "status")),
        recommandation: texte(o.recommendation),
        audite: nomDe(premier(o, "auditee", "auditeeName", "auditeeId")),
        actions: actions.length || (nombre(o.actionCount) ?? 0),
        actionsTerminees: actions.filter((a) => ["done", "closed", "completed"].includes(texte(a.status))).length || (nombre(o.actionsDone) ?? 0),
        echeance: iso(
          premier(o, "dueDate", "nextDueDate") ??
            actions
              .map((a) => texte(a.dueDate))
              .sort()
              .pop(),
        ),
        relancee: o.relaunched === true || texte(objet(o.verification).effective) === "false" || objet(o.verification).effective === false,
      };
    });

    const audite: VueAudite = {
      demandes: liste(auditeBrut.requests).map((r) => ({
        id: id(r),
        question: texte(r.question),
        mission: texte(premier(r, "missionReference", "missionTitle", "missionId")),
        de: nomDe(premier(r, "requestedBy", "author", "createdBy")),
        echeance: iso(r.dueDate),
        statut: texte(r.status),
        enRetard: r.overdue === true,
      })),
      constats: liste(auditeBrut.findings).map((c) => ({
        id: id(c),
        reference: ref(c),
        titre: texte(c.title),
        gravite: texte(c.severity),
        recommandation: texte(c.recommendation),
        echeance: iso(premier(c, "responseDue", "responseDueDate")),
        accord: texte(objet(c.response).agreement),
        reponse: texte(objet(c.response).text),
      })),
      missions: liste(auditeBrut.missions).map((m) => ({ id: id(m), reference: ref(m), titre: texte(m.title), statut: texte(m.status), debut: iso(m.startDate), fin: iso(m.endDate) })),
    };

    const univers: UniversAudit[] = proposition.map((u) => ({
      entiteId: texte(u.entityId),
      nom: texte(premier(u, "name", "entityName")) || entiteDe(texte(u.entityId)),
      priorite: nombre(u.priority),
      risques: nombre(u.risks),
      deficiences: nombre(u.openDeficiencies),
      dernierAudit: texte(u.lastAuditYear),
      principaux: liste(u.topRisks)
        .map((r) => ref(r))
        .filter(Boolean),
    }));

    const chargeAuditeurs: ChargeAuditeur[] = charge.map((c) => ({
      id: texte(premier(c, "userId", "id")),
      nom: nomDe(premier(c, "user", "userName", "userId")),
      jours: nombre(premier(c, "allocatedDays", "days")) ?? 0,
      capacite: nombre(premier(c, "capacity", "capacityDays")),
    }));

    return {
      annee,
      aujourdhui: new Date().toISOString().slice(0, 10),
      programme,
      missions,
      constats,
      recommandations,
      audite,
      univers,
      charge: chargeAuditeurs,
      personnes,
      entites,
    };
  });
}
