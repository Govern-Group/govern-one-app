import "server-only";
import { api } from "@/lib/server/backend";
import { type Brut, booleen, id, iso, liste, nombre, objet, premier, texte } from "@/lib/api/brut";
import { type LectureModule, lireModule } from "@/lib/api/module";

/*
 * Plan de conformité (`/compliance`, E06) : référentiels, exigences, état de chaque exigence par entité,
 * dérogations. Tout est lu à l’ouverture de la page pour changer d’entité ou de référentiel sans attente.
 * Les chapitres (exigences qui en contiennent d’autres) ne sont pas comptés dans les taux.
 */

export type StatutExigence = "compliant" | "partially" | "non-compliant" | "not-applicable" | "not-assessed";
const STATUTS: StatutExigence[] = ["compliant", "partially", "non-compliant", "not-applicable", "not-assessed"];

export type ExigencePlan = { code: string; titre: string; texte: string };
export type ChapitrePlan = { code: string; titre: string; exigences: ExigencePlan[] };
export type ReferentielPlan = {
  cle: string;
  titre: string;
  editeur: string;
  version: string;
  source: string;
  chapitres: ChapitrePlan[];
  /** Codes des exigences évaluables (hors chapitres), dans l’ordre. */
  codes: string[];
};
export type EtatExigence = { statut: StatutExigence; date: string; perimee: boolean; derogation: boolean; evaluationId: string; naEnAttente: boolean };
export type EtatReferentiel = { items: Record<string, EtatExigence>; perimees: number; naEnAttente: number };
export type EntitePlan = { id: string; nom: string; parentId: string; juridiction: string };
export type DerogationPlan = { id: string; exigence: string; referentiel: string; entiteId: string; mesure: string; du: string; au: string; statut: string; expiree: boolean };
/**
 * Preuve ou contrôle qu’une évaluation peut citer.
 * `etat` : validité d’une preuve (valid, expiring, expired…) ou efficacité d’un contrôle (effective, ineffective, untested…).
 * `genre` : type de fichier d’une preuve (CSV, PDF…) ou nature d’un contrôle (manual, automated…).
 */
export type ObjetLie = { id: string; libelle: string; reference: string; genre: string; date: string; etat: string; cle: boolean };

export type PlanConformiteReel = {
  referentiels: ReferentielPlan[];
  entites: EntitePlan[];
  entiteParDefaut: string;
  /** Clé : `${entiteId}|${cleReferentiel}`. */
  etats: Record<string, EtatReferentiel>;
  derogations: DerogationPlan[];
  preuves: ObjetLie[];
  controles: ObjetLie[];
};

export const cleEtat = (entite: string, referentiel: string) => `${entite}|${referentiel}`;

function versReferentiel(liste_: Brut, detail: Brut): ReferentielPlan {
  const exigences = liste(detail.requirements ?? detail.items).map((x) => ({ code: texte(premier(x, "code", "key")), titre: texte(premier(x, "title", "reference")), texte: texte(premier(x, "text", "excerpt")), parent: texte(x.parentCode) }));
  const parents = new Set(exigences.map((x) => x.parent).filter(Boolean));
  const parCode = new Map(exigences.map((x) => [x.code, x]));
  const racine = (code: string) => {
    let c = parCode.get(code);
    for (let i = 0; c?.parent && parCode.get(c.parent) && i < 20; i++) c = parCode.get(c.parent);
    return c;
  };
  const chapitres = new Map<string, ChapitrePlan>();
  const codes: string[] = [];
  for (const x of exigences) {
    if (parents.has(x.code)) continue;
    const r = racine(x.code);
    const chap = r && r.code !== x.code ? r : null;
    const cle = chap?.code ?? "";
    if (!chapitres.has(cle)) chapitres.set(cle, { code: cle, titre: chap?.titre ?? "", exigences: [] });
    chapitres.get(cle)!.exigences.push({ code: x.code, titre: x.titre, texte: x.texte });
    codes.push(x.code);
  }
  const versions = liste(detail.versions);
  const courante = versions.find((v) => nombre(v.version) === nombre(detail.version)) ?? versions[versions.length - 1];
  return {
    cle: texte(premier(liste_, "key", "id")),
    titre: texte(premier(liste_, "title", "key")),
    editeur: texte(liste_.publisher),
    version: texte(premier(liste_, "label") ?? premier(objet(courante), "label")) || texte(premier(liste_, "currentVersion", "version")),
    source: texte(objet(liste_.origin).source),
    chapitres: [...chapitres.values()],
    codes,
  };
}

function versEtat(brut: unknown, codes: string[]): EtatReferentiel {
  const o = objet(brut);
  const items: Record<string, EtatExigence> = {};
  for (const x of liste(o.items ?? o.requirements)) {
    const code = texte(premier(x, "code", "key", "requirementKey"));
    const s = texte(x.status);
    const naEnAttente = s === "pending-na" || texte(premier(x, "naStatus", "naDecision")) === "pending" || booleen(x.pendingNa);
    items[code] = {
      statut: STATUTS.includes(s as StatutExigence) ? (s as StatutExigence) : naEnAttente ? "not-applicable" : "not-assessed",
      date: iso(x.date),
      perimee: booleen(x.stale),
      derogation: booleen(x.derogation),
      evaluationId: texte(x.assessmentId),
      naEnAttente,
    };
  }
  const compte = objet(o.counts);
  return {
    items,
    perimees: codes.filter((c) => items[c]?.perimee).length,
    naEnAttente: nombre(compte["pending-na"]) ?? codes.filter((c) => items[c]?.naEnAttente).length,
  };
}

const lireListe = (route: Parameters<typeof api>[0], opts: object = {}) => (api(route, opts as never) as Promise<unknown>).then(liste).catch(() => [] as Brut[]);
const libelle = (x: Brut) => texte(premier(x, "title", "name", "label", "reference")) || id(x);

export async function getPlanConformiteReel(): Promise<LectureModule<PlanConformiteReel>> {
  return lireModule(async () => {
    const [cadres, entitesBrutes, derogations, preuves, controles] = await Promise.all([
      api("GET /compliance/frameworks", {} as never).then(liste),
      api("GET /entities").catch(() => []),
      lireListe("GET /compliance/derogations"),
      lireListe("GET /evidence"),
      lireListe("GET /controls"),
    ]);
    const actifs = cadres.filter((c) => texte(c.status) !== "archived");
    const entites: EntitePlan[] = entitesBrutes
      .filter((e) => (e as { status?: string }).status !== "archived")
      .map((e) => ({ id: e._id, nom: e.name, parentId: e.parentId ?? "", juridiction: e.jurisdiction ?? "" }));
    const referentiels = await Promise.all(
      actifs.map(async (c) => versReferentiel(c, objet(await (api("GET /compliance/frameworks/{key}", { params: { key: texte(c.key) } } as never) as Promise<unknown>).catch(() => ({}))))),
    );
    // État de chaque couple entité × référentiel (borné pour garder un temps de chargement raisonnable).
    const couples = entites.flatMap((e) => referentiels.map((r) => [e.id, r] as const)).slice(0, 60);
    const etats = Object.fromEntries(
      await Promise.all(
        couples.map(async ([entityId, r]) => {
          const brut = await (api("GET /compliance/frameworks/{key}/status", { params: { key: r.cle }, query: { entityId } } as never) as Promise<unknown>).catch(() => null);
          return [cleEtat(entityId, r.cle), versEtat(brut, r.codes)] as const;
        }),
      ),
    );
    return {
      referentiels,
      entites,
      entiteParDefaut: entites.find((e) => !e.parentId)?.id ?? entites[0]?.id ?? "",
      etats,
      derogations: derogations.map((x) => {
        // Cible rendue sous forme de clé : « req:<référentiel>:<version>:<code> » (ou « obl:<code> »).
        const cle = texte(x.targetKey).split(":");
        const cible = objet(x.target);
        return {
          id: id(x),
          exigence: texte(premier(cible, "code", "requirementKey", "obligationKey") ?? (cle.length > 1 ? cle[cle.length - 1] : "")),
          referentiel: texte(premier(cible, "frameworkKey") ?? x.frameworkKey ?? (cle[0] === "req" ? cle[1] : "")),
          entiteId: texte(x.entityId),
          mesure: texte(x.compensatingMeasure),
          du: iso(x.from),
          au: iso(x.until),
          statut: texte(x.status),
          expiree: x.expired === true,
        };
      }),
      preuves: preuves
        .map((p) => ({
          id: id(p),
          libelle: texte(premier(p, "name", "title")) || libelle(p),
          reference: texte(p.reference),
          genre: ((/\.([a-z0-9]{2,5})$/i.exec(texte(p.name))?.[1] ?? texte(p.contentType).split("/").pop()) || "").toUpperCase(),
          date: iso(premier(p, "receivedAt", "createdAt")),
          // Même lecture que le module Preuves : sans échéance, échéance non fixée, sinon la validité calculée par l’API.
          etat: p.noExpiry === true ? "no-expiry" : !texte(p.validUntil) ? "unset" : texte(p.validity) || "valid",
          cle: false,
        }))
        .filter((p) => p.id),
      controles: controles
        .filter((c) => texte(c.status) !== "archived" && texte(c.status) !== "retired")
        .map((c) => ({
          id: id(c),
          libelle: texte(premier(c, "title", "name")) || libelle(c),
          reference: texte(c.reference),
          genre: texte(c.nature),
          date: iso(premier(c, "lastValidated")),
          etat: texte(c.effectiveness),
          cle: c.key === true,
        }))
        .filter((c) => c.id),
    };
  });
}
