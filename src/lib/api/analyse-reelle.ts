import "server-only";
import { api } from "@/lib/server/backend";
import { type Brut, id, liste, objet, premier, texte } from "@/lib/api/brut";
import { type LectureModule, lireModule } from "@/lib/api/module";

export type Personne = { id: string; nom: string };
type Base = { personnes: Personne[]; entites: Personne[]; entiteId: string };

const lireListe = (route: Parameters<typeof api>[0], opts: object = {}) => (api(route, opts as never) as Promise<unknown>).then(liste).catch(() => [] as Brut[]);

async function base(): Promise<Base> {
  const [personnes, toutes] = await Promise.all([
    lireListe("GET /users").then((l) => l.map((u) => ({ id: id(u), nom: texte(premier(u, "displayName", "name", "email", "id")) }))),
    api("GET /entities").catch(() => []),
  ]);
  return { personnes, entites: toutes.map((e) => ({ id: e._id, nom: e.name })), entiteId: toutes.find((e) => !e.parentId)?._id ?? toutes[0]?._id ?? "" };
}

export type ScenariosApi = Base & { scenarios: Brut[]; fonctions: Brut };
export async function getScenariosApi(): Promise<LectureModule<ScenariosApi>> {
  return lireModule(async () => {
    const scenarios = liste(await api("GET /risk-scenarios", {} as never));
    const [fonctions, b] = await Promise.all([(api("GET /risk-scenarios/features", {} as never) as Promise<unknown>).then(objet).catch(() => ({})), base()]);
    return { ...b, scenarios, fonctions };
  });
}

/** Exécution d’un modèle, rattachée à son modèle (les exécutions sont lues modèle par modèle). */
export type ExecutionConsolidation = Brut & { _modele: string; _modeleNom: string };
export type ConsolidationApi = Base & { modeles: Brut[]; executions: ExecutionConsolidation[]; dernier: Brut | null; aujourdhui: string };
export async function getConsolidationApi(): Promise<LectureModule<ConsolidationApi>> {
  return lireModule(async () => {
    const modeles = liste(await api("GET /consolidation/models", {} as never));
    const [parModele, b] = await Promise.all([
      Promise.all(
        modeles.map((m) =>
          lireListe("GET /consolidation/models/{id}/runs", { params: { id: id(m) } }).then((l) =>
            l.map((x): ExecutionConsolidation => ({ ...x, _modele: id(m), _modeleNom: texte(premier(m, "name", "reference")) || texte(objet(liste(m.versions).at(-1)?.params).name) })),
          ),
        ),
      ),
      base(),
    ]);
    const date = (x: Brut) => texte(premier(x, "createdAt", "asOf", "startedAt"));
    const executions = parModele.flat().sort((a, c) => date(c).localeCompare(date(a)));
    const fini = executions.find((x) => !/pending|running|queued/.test(texte((x as Brut).status)));
    const dernier = fini ? await (api("GET /consolidation/runs/{id}", { params: { id: id(fini) } } as never) as Promise<unknown>).then(objet).catch(() => null) : null;
    return { ...b, modeles, executions, dernier: dernier ? { ...dernier, _modeleNom: fini?._modeleNom } : null, aujourdhui: new Date().toISOString().slice(0, 10) };
  });
}

/** Objet que l’on peut placer au centre de la carte. */
export type ObjetCarte = { cle: string; type: string; reference: string; libelle: string };
export type RelationsApi = Base & { ruptures: Brut[]; compteurs: Brut; regles: Brut[]; calculeLe: string; inactives: Brut[]; objets: ObjetCarte[] };
export async function getRelationsApi(): Promise<LectureModule<RelationsApi>> {
  return lireModule(async () => {
    const reponse = (await api("GET /relations-map/breaks", {} as never)) as unknown;
    const brut = objet(reponse);
    const sources: [string, Parameters<typeof api>[0]][] = [
      ["risk", "GET /risks"],
      ["control", "GET /controls"],
      ["incident", "GET /incidents"],
      ["action", "GET /actions"],
      ["policy", "GET /policies"],
      ["evidence", "GET /evidence"],
    ];
    const [regles, b, ...listes] = await Promise.all([lireListe("GET /chain-rules"), base(), ...sources.map(([, r]) => lireListe(r))]);
    const ruptures = Array.isArray(reponse) ? (reponse as Brut[]) : liste(brut.rows ?? brut.items ?? brut.breaks);
    const objets: ObjetCarte[] = [
      ...b.entites.map((e) => ({ cle: `entity:${e.id}`, type: "entity", reference: "", libelle: e.nom })),
      ...listes.flatMap((l, i) =>
        l.map((o) => ({
          cle: `${sources[i][0]}:${id(o)}`,
          type: sources[i][0],
          reference: texte(premier(o, "reference", "code")),
          libelle: texte(premier(o, "title", "name", "label", "description")),
        })),
      ),
      ...ruptures
        .filter((r) => texte(r.type) === "obligation")
        .map((r) => ({
          cle: new URLSearchParams(texte(r.link).split("?")[1] ?? "").get("centre") || `obligation:${texte(r.id)}`,
          type: "obligation",
          reference: texte(r.reference),
          libelle: texte(r.label),
        })),
    ].filter((o, i, t) => o.libelle && t.findIndex((x) => x.cle === o.cle) === i);
    return {
      ...b,
      ruptures,
      compteurs: objet(brut.counters ?? brut.counts ?? brut.totals),
      regles,
      calculeLe: texte(brut.computedAt),
      inactives: liste(brut.inactive),
      objets,
    };
  });
}
