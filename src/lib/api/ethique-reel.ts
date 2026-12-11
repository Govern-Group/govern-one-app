import "server-only";
import { api } from "@/lib/server/backend";
import { type Brut, id, liste, objet, premier, texte } from "@/lib/api/brut";
import { type LectureModule, lireModule } from "@/lib/api/module";
import { lireSession } from "@/lib/server/session";

export type Personne = { id: string; nom: string };

export type Cadeau = {
  id: string;
  reference: string;
  sens: "received" | "given";
  nature: string;
  tiers: string;
  typeTiers: string;
  entiteId: string;
  entite: string;
  declarant: string;
  date: string;
  /** Montant converti dans la devise de référence de l’entité (sinon le montant saisi). */
  montant: number;
  devise: string;
  statut: string;
  /** Raisons d’acheminement vers l’approbation (seuil, cumul…). */
  raisons: string[];
  cumulAvant: number;
  description: string;
};

export type Conflit = {
  id: string;
  reference: string;
  declarant: string;
  declarantId: string;
  nature: string;
  contrepartie: string;
  description: string;
  niveau: string;
  mesures: string;
  tiersRecuses: string[];
  motsCles: string[];
  statut: string;
  declareLe: string;
  qualifieLe: string;
  finLe: string;
};

export type Signalement = {
  id: string;
  reference: string;
  categorie: string;
  anonyme: boolean;
  statut: string;
  recuLe: string;
  accuseLe: string;
  enqueteur: string;
  represailles: boolean;
  detruitLe: string;
};

export type ReglagesEntite = {
  entiteId: string;
  entite: string;
  devise: string;
  declaration: number | null;
  approbation: number | null;
  plafond: number | null;
  approbateur: string;
  version: number;
  majLe: string;
};

export type EthiqueApi = {
  aujourdhui: string;
  /** Adresse du canal public de signalement de l’organisation. */
  canal: string;
  cadeaux: Cadeau[];
  aApprouver: Cadeau[];
  conflits: Conflit[];
  signalements: Signalement[];
  /** Faux si la personne n’est ni référent ni enquêteur : les signalements ne lui sont pas lisibles. */
  signalementsLisibles: boolean;
  designation: { titulaire: string; titulaireId: string; suppleant: string; suppleantId: string; referents: string[]; referentIds: string[] };
  conservationMois: number | null;
  reglages: ReglagesEntite[];
  entiteId: string;
  entites: Personne[];
  personnes: Personne[];
};

const nombre = (v: unknown) => {
  const n = Number(texte(v));
  return texte(v) !== "" && Number.isFinite(n) ? n : null;
};

export async function getEthiqueApi(): Promise<LectureModule<EthiqueApi>> {
  return lireModule(async () => {
    const brutsCadeaux = liste(await api("GET /ethics/gifts", {} as never));
    const lireListe = (route: string, opts: object = {}) => (api(route as never, opts as never) as Promise<unknown>).then(liste).catch(() => [] as Brut[]);
    const [toutes, aApprouverBruts, conflitsBruts, signalementsLecture, designation, conservation, gens] = await Promise.all([
      api("GET /entities").catch(() => []),
      lireListe("GET /ethics/gifts", { query: { toApprove: true } }),
      lireListe("GET /ethics/conflicts"),
      (api("GET /whistleblowing/reports", {} as never) as Promise<unknown>).then((r) => ({ ok: true, l: liste(r) })).catch(() => ({ ok: false, l: [] as Brut[] })),
      (api("GET /ethics/designation", {} as never) as Promise<unknown>).then(objet).catch(() => ({}) as Brut),
      (api("GET /ethics/whistleblowing-retention", {} as never) as Promise<unknown>).then(objet).catch(() => ({}) as Brut),
      (api("GET /users", {} as never) as Promise<unknown>)
        .then((r) => liste(r).map((u) => ({ id: id(u), nom: texte(premier(u, "displayName", "name", "email", "id")) })))
        .catch(() => [] as Personne[]),
    ]);
    const entites = toutes.map((e) => ({ id: e._id, nom: e.name }));
    const nomEntite = (eid: unknown) => entites.find((e) => e.id === texte(eid))?.nom ?? "";
    const nomPersonne = (pid: unknown) => (texte(pid) ? (gens.find((p) => p.id === texte(pid))?.nom ?? texte(premier(objet(pid), "displayName", "name")) ?? "") : "");

    const reglages = await Promise.all(
      entites.map(async (e): Promise<ReglagesEntite> => {
        const r = await (api("GET /ethics/settings", { query: { entityId: e.id } } as never) as Promise<unknown>).then(objet).catch(() => ({}) as Brut);
        const v = objet(r.values ?? r);
        return {
          entiteId: e.id,
          entite: e.nom,
          devise: texte(v.currency),
          declaration: nombre(v.declarationThreshold),
          approbation: nombre(v.approvalThreshold),
          plafond: nombre(v.annualCapPerThirdParty),
          approbateur: texte(v.approverMode),
          version: Number(r.version) || 0,
          majLe: texte(premier(r, "updatedAt", "createdAt")),
        };
      }),
    );

    const cadeau = (c: Brut): Cadeau => {
      const m = objet(c.amount);
      const routage = objet(c.routing);
      const tiers = objet(c.thirdParty);
      return {
        id: id(c),
        reference: texte(c.reference),
        sens: c.direction === "given" ? "given" : "received",
        nature: texte(c.kind),
        tiers: texte(tiers.name),
        typeTiers: texte(tiers.type),
        entiteId: texte(c.entityId),
        entite: nomEntite(c.entityId),
        declarant: nomPersonne(premier(c, "declarantId", "userId")),
        date: texte(c.date),
        montant: nombre(m.converted) ?? nombre(m.value) ?? nombre(c.amount) ?? 0,
        devise: texte(m.referenceCurrency) || texte(m.currency) || texte(c.currency),
        statut: texte(c.status),
        raisons: liste(routage.reasons)
          .map((x) => texte(x) || texte(premier(objet(x), "label", "code")))
          .filter(Boolean),
        cumulAvant: nombre(routage.cumulativeBefore) ?? 0,
        description: texte(c.description),
      };
    };

    const conflit = (c: Brut): Conflit => {
      const rec = objet(c.recusal);
      const cp = c.counterparty;
      return {
        id: id(c),
        reference: texte(c.reference),
        declarant: nomPersonne(premier(c, "declarantId", "userId", "declarant")),
        declarantId: texte(premier(c, "declarantId", "userId")),
        nature: texte(c.nature),
        contrepartie: texte(cp) || texte(premier(objet(cp), "name", "label")),
        description: texte(c.description),
        niveau: texte(c.level),
        mesures: texte(c.measures),
        tiersRecuses: liste(rec.thirdParties).map((x) => texte(x) || texte(objet(x).name)),
        motsCles: liste(rec.keywords).map(texte),
        statut: texte(c.status),
        declareLe: texte(premier(c, "declaredAt", "createdAt")),
        qualifieLe: texte(c.qualifiedAt),
        finLe: texte(c.endedAt),
      };
    };

    const signalement = (s: Brut): Signalement => ({
      id: id(s),
      reference: texte(premier(s, "reference", "code")),
      categorie: texte(s.category),
      anonyme: s.anonymous === true,
      statut: texte(s.status),
      recuLe: texte(premier(s, "receivedAt", "createdAt")),
      accuseLe: texte(s.acknowledgedAt),
      enqueteur: nomPersonne(s.investigatorId),
      represailles: s.retaliationReported === true,
      detruitLe: texte(s.destroyedAt),
    });

    const retention = conservation.retention;
    const referentIds = liste(designation.referents).map((x) => texte(x) || id(x));
    const session = await lireSession();
    return {
      aujourdhui: new Date().toISOString().slice(0, 10),
      canal: session ? `/externe/signalement/${session.tenantId}` : "",
      cadeaux: brutsCadeaux.map(cadeau),
      aApprouver: aApprouverBruts.map(cadeau),
      conflits: conflitsBruts.map(conflit),
      signalements: signalementsLecture.l.map(signalement),
      signalementsLisibles: signalementsLecture.ok,
      designation: {
        titulaireId: texte(designation.holderId),
        titulaire: nomPersonne(designation.holderId),
        suppleantId: texte(designation.deputyId),
        suppleant: nomPersonne(designation.deputyId),
        referentIds,
        referents: referentIds.map(nomPersonne).filter(Boolean),
      },
      conservationMois: nombre(typeof retention === "object" && retention ? premier(objet(retention), "months", "value") : retention) ?? nombre(conservation.months),
      reglages,
      entiteId: toutes.find((e) => !e.parentId)?._id ?? toutes[0]?._id ?? "",
      entites,
      personnes: gens,
    };
  });
}
