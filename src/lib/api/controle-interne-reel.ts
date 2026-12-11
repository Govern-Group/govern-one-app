import "server-only";
import { api } from "@/lib/server/backend";
import { type Brut, booleen, id, iso, liste, nombre, objet, premier, texte } from "@/lib/api/brut";
import { type LectureModule, lireModule } from "@/lib/api/module";

/** Efficacité d’un contrôle, dérivée par le serveur de ses tests validés. */
export type Efficacite = "effective" | "partially-effective" | "ineffective" | "untested";

export type ControleApi = {
  id: string;
  cle: string;
  titre: string;
  objectif: string;
  type: string;
  nature: string;
  frequence: string;
  statut: string;
  /** Contrôle clé. */
  estCle: boolean;
  efficacite: Efficacite;
  derniereValidation: string;
  responsableId: string;
  responsable: string;
  version: number | null;
  aRevoir: boolean;
  risques: string[];
  obligations: string[];
};

export type TestApi = {
  id: string;
  reference: string;
  controleId: string;
  controle: string;
  controleCle: string;
  statut: string;
  echeance: string;
  testeur: string;
  conclusion: string;
  population: number | null;
  echantillon: number | null;
  enRetard: boolean;
  retest: boolean;
};

export type DeficienceApi = {
  id: string;
  reference: string;
  controleId: string;
  titre: string;
  source: string;
  gravite: string;
  statut: string;
  cause: string;
  recommandation: string;
  actions: string[];
  retest: string;
  aRetest: boolean;
  creee: string;
};

export type RecommandationApi = {
  pack: string;
  obligationKey: string;
  obligation: string;
  controlKey: string;
  titre: string;
  description: string;
  /** Vide tant qu’elle n’est pas décidée. */
  decision: "" | "accepted" | "adapted" | "refused";
  motif: string;
};

export type ControleMatrice = { id: string; reference: string; estCle: boolean; efficacite: Efficacite };
export type LigneMatrice = { risqueId: string; reference: string; risque: string; controles: ControleMatrice[] };
export type AnomaliesMatrice = { risquesSansControle: string[]; controlesSansRisque: string[]; clesNonEfficaces: { reference: string; efficacite: Efficacite }[] };

export type ControleInterneApi = {
  controles: ControleApi[];
  tests: TestApi[];
  deficiences: DeficienceApi[];
  recommandations: RecommandationApi[];
  matrice: LigneMatrice[];
  anomalies: AnomaliesMatrice;
  entiteId: string;
  entites: { id: string; nom: string }[];
  personnes: { id: string; nom: string }[];
  aujourdhui: string;
};

const nom = (v: unknown) => {
  const o = objet(v);
  return texte(v) || texte(premier(o, "displayName", "name", "email", "id"));
};
const cles = (v: unknown) => (Array.isArray(v) ? v.map((x) => texte(x) || texte(premier(objet(x), "key", "id", "title"))).filter(Boolean) : []);
const efficacite = (v: unknown): Efficacite => (v === "effective" || v === "partially-effective" || v === "ineffective" ? v : "untested");

export function versControle(o: Brut, personnes: Map<string, string> = new Map()): ControleApi {
  const v = objet(o.currentVersion);
  const s = (k: string, ...autres: string[]) => premier(o, k, ...autres) ?? premier(v, k, ...autres);
  const responsableId = texte(s("ownerId")) || texte(objet(o.owner).id);
  return {
    id: id(o),
    cle: texte(s("reference")) || (typeof o.key === "string" ? o.key : ""),
    titre: texte(s("title", "name")),
    objectif: texte(s("objective", "description")),
    type: texte(s("type")),
    nature: texte(s("nature")),
    frequence: texte(s("frequency")),
    statut: texte(s("status")),
    estCle: booleen(o.key) || booleen(o.isKey),
    efficacite: efficacite(o.effectiveness),
    derniereValidation: iso(o.lastValidated),
    responsableId,
    responsable: personnes.get(responsableId) ?? nom(s("owner", "ownerName")),
    version: nombre(o.version) ?? nombre(o.versionNumber) ?? nombre(v.number),
    aRevoir: !!o.reviewFlag || booleen(o.flagged) || booleen(o.needsReview),
    risques: cles(s("riskIds", "risks")),
    obligations: cles(s("obligationKeys", "obligations")),
  };
}

export function versTest(o: Brut, controles: Map<string, ControleApi> = new Map(), personnes: Map<string, string> = new Map()): TestApi {
  const c = objet(o.control);
  const controleId = texte(o.controlId ?? c.id);
  const ctrl = controles.get(controleId);
  const testeurId = texte(o.testerId);
  return {
    id: id(o),
    reference: texte(o.reference),
    controleId,
    controle: ctrl?.titre || texte(premier(c, "title") ?? o.controlTitle) || controleId,
    controleCle: ctrl?.cle || texte(c.reference),
    statut: texte(o.status),
    echeance: iso(premier(o, "dueDate", "due", "scheduledFor")),
    testeur: personnes.get(testeurId) ?? (nom(premier(o, "tester", "testerName")) || testeurId),
    conclusion: texte(o.conclusion),
    population: nombre(o.population),
    echantillon: nombre(o.sampleSize),
    enRetard: booleen(o.overdue),
    retest: !!o.retestOf,
  };
}

export function versDeficience(o: Brut): DeficienceApi {
  return {
    id: id(o),
    reference: texte(o.reference),
    controleId: texte(o.controlId),
    titre: texte(o.title),
    source: texte(o.source),
    gravite: texte(o.severity),
    statut: texte(o.status),
    cause: texte(o.cause),
    recommandation: texte(o.recommendation),
    actions: cles(o.actionIds ?? o.actions),
    retest: iso(premier(o, "retestDueDate", "retestDue")),
    aRetest: !!o.retestId,
    creee: iso(o.createdAt),
  };
}

const decision = (v: unknown): RecommandationApi["decision"] => (v === "accepted" || v === "adapted" || v === "refused" ? v : "");

/** Lecture du module : un 403 `NOT_IN_EDITION` sur la bibliothèque rend le module « non inclus ». */
export async function getControleInterneApi(entiteDemandee?: string): Promise<LectureModule<ControleInterneApi>> {
  return lireModule(async () => {
    const toutes = (await api("GET /entities").catch(() => [])).filter((e) => e.status !== "archived");
    const entites = toutes.map((e) => ({ id: e._id, nom: e.name }));
    const entiteId = entites.some((e) => e.id === entiteDemandee) ? String(entiteDemandee) : (toutes.find((e) => !e.parentId)?._id ?? entites[0]?.id ?? "");
    const filtre = { query: entiteId ? { entityId: entiteId } : {} } as never;
    const [brutsControles, brutsTests, deficiences, recommandations, matriceBrute, personnes] = await Promise.all([
      api("GET /controls", filtre).then(liste),
      api("GET /control-tests", filtre).then(liste),
      api("GET /deficiencies", {} as never).then((r) => liste(r).map(versDeficience)),
      entiteId
        ? api("GET /controls/recommendations", filtre)
            .then((r) =>
              liste(r).map((x) => ({
                pack: texte(x.packKey),
                obligationKey: texte(x.obligationKey),
                obligation: texte(x.obligationTitle),
                controlKey: texte(premier(x, "controlKey", "key")),
                titre: texte(premier(x, "title", "controlTitle")),
                description: texte(premier(x, "objective", "description")),
                decision: decision(x.decision),
                motif: texte(x.reason),
              })),
            )
            .catch(() => [])
        : Promise.resolve([]),
      entiteId
        ? api("GET /controls/matrix", filtre)
            .then(objet)
            .catch(() => ({}) as Brut)
        : Promise.resolve({} as Brut),
      api("GET /users", {} as never)
        .then((r) => liste(r).map((u) => ({ id: id(u), nom: nom(u) })))
        .catch(() => []),
    ]);
    const parPersonne = new Map(personnes.map((p) => [p.id, p.nom]));
    const controles = brutsControles.map((c) => versControle(c, parPersonne));
    const parControle = new Map(controles.map((c) => [c.id, c]));
    const tests = brutsTests.map((t) => versTest(t, parControle, parPersonne));
    const idsControles = new Set(controles.map((c) => c.id));
    const matrice = liste(matriceBrute.rows).map((x) => ({
      risqueId: texte(x.riskId),
      reference: texte(x.reference),
      risque: texte(premier(x, "title", "riskTitle")),
      controles: liste(x.controls).map((c) => ({ id: id(c), reference: texte(c.reference), estCle: booleen(c.key), efficacite: efficacite(c.effectiveness) })),
    }));
    const a = objet(matriceBrute.anomalies);
    const anomalies = {
      risquesSansControle: cles(a.risksWithoutControl),
      controlesSansRisque: cles(a.controlsWithoutRisk),
      clesNonEfficaces: liste(a.keyControlsNotEffective).map((x) => ({ reference: texte(x.reference), efficacite: efficacite(x.effectiveness) })),
    };
    return {
      controles,
      tests,
      // Les déficiences ne se filtrent pas par entité côté serveur : on garde celles des contrôles de l’entité.
      deficiences: deficiences.filter((d) => !d.controleId || idsControles.has(d.controleId)),
      recommandations,
      matrice,
      anomalies,
      entiteId,
      entites,
      personnes,
      aujourdhui: new Date().toISOString().slice(0, 10),
    };
  });
}

/** Détail d’un contrôle (versions, plan de test). */
export async function getControle(idControle: string) {
  return objet(await api("GET /controls/{id}", { params: { id: idControle } } as never));
}
