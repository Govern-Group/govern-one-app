import "server-only";
import { api } from "@/lib/server/backend";
import { type Brut, id, liste, objet, premier, texte } from "@/lib/api/brut";
import { type LectureModule, lireModule } from "@/lib/api/module";

export type Personne = { id: string; nom: string };
/** `aujourdhui` : date du jour (AAAA-MM-JJ) lue côté serveur, pour les échéances. `moi` : identifiant de l’utilisateur connecté (vide si illisible). */
export type Referentiels = { personnes: Personne[]; entites: Personne[]; instances: Personne[]; moi: string; aujourdhui: string };

const nom = (u: Brut) => texte(premier(u, "displayName", "name", "email", "id"));
const vide = () => [] as Brut[];
const lireListe = (route: Parameters<typeof api>[0], opts: object = {}) => (api(route, opts as never) as Promise<unknown>).then(liste).catch(vide);

/** Identifiant de l’utilisateur connecté. */
const lireMoi = () => (api("GET /users/me") as Promise<unknown>).then((m) => id(m as Brut)).catch(() => "");

/** Référentiels communs (personnes, entités, instances) ; la lecture des instances détecte le module hors Édition. */
async function referentiels(): Promise<Referentiels & { instancesBrutes: Brut[] }> {
  const instancesBrutes = liste(await api("GET /governance/instances", {} as never));
  const [personnes, entites, moi] = await Promise.all([
    lireListe("GET /users").then((l) => l.map((u) => ({ id: id(u), nom: nom(u) }))),
    api("GET /entities")
      .then((r) => r.map((e) => ({ id: e._id, nom: e.name })))
      .catch(() => [] as Personne[]),
    lireMoi(),
  ]);
  return {
    instancesBrutes,
    personnes,
    entites,
    moi,
    aujourdhui: new Date().toISOString().slice(0, 10),
    instances: instancesBrutes.map((i) => ({ id: id(i), nom: texte(premier(i, "name", "code")) })),
  };
}

export type InstancesApi = Referentiels & { liste: Brut[]; invitesAnciens: Brut[]; invitesSansConvocation: Brut[] };
export async function getInstancesApi(): Promise<LectureModule<InstancesApi>> {
  return lireModule(async () => {
    const r = await referentiels();
    // Invités externes sans mandat (users.read) et sans convocation (governance.instance.manage) depuis 30 jours.
    const [invitesAnciens, invitesSansConvocation] = await Promise.all([lireListe("GET /governance/guests/stale"), lireListe("GET /governance/instance-docs/stale-guests")]);
    // Membres et séances de chaque instance, pour les cartes de la liste.
    const enrichies = await Promise.all(
      r.instancesBrutes.map(async (i) => {
        const p = { params: { id: id(i) } };
        const [composition, seances] = await Promise.all([
          (api("GET /governance/instances/{id}/composition", p as never) as Promise<unknown>).catch(() => null),
          lireListe("GET /governance/instances/{id}/meetings", p),
        ]);
        const c = objet(composition);
        return { ...i, membres: Array.isArray(composition) ? composition : liste(c.members ?? c), seances } as Brut;
      }),
    );
    return { ...r, liste: enrichies, invitesAnciens, invitesSansConvocation };
  });
}

export type SeancesApi = Referentiels & { seances: Brut[]; pv: Brut[] };
export async function getSeancesApi(): Promise<LectureModule<SeancesApi>> {
  return lireModule(async () => {
    const r = await referentiels();
    const [parInstance, pv] = await Promise.all([
      Promise.all(
        r.instancesBrutes.map((i) =>
          lireListe("GET /governance/instances/{id}/meetings", { params: { id: id(i) } }).then((l) => l.map((s): Brut => ({ ...s, instanceId: id(i), instanceNom: texte(i.name) }))),
        ),
      ),
      lireListe("GET /governance/minutes"),
    ]);
    const seances = parInstance.flat().sort((a, b) => texte(b.startAt).localeCompare(texte(a.startAt)));
    return { ...r, seances, pv };
  });
}

export type DecisionsApi = Referentiels & { decisions: Brut[] };
export async function getDecisionsApi(): Promise<LectureModule<DecisionsApi>> {
  return lireModule(async () => {
    const r = await referentiels();
    // Le registre répond { decisions: [...] } (avec empreinte), ou une liste nue.
    const registre = await (api("GET /governance/decisions", {} as never) as Promise<unknown>).catch(() => null);
    const decisions = Array.isArray(registre) ? (registre as Brut[]) : liste(objet(registre).decisions ?? registre);
    return { ...r, decisions };
  });
}

export type DelegationsApi = Referentiels & { delegations: Brut[]; catalogue: Brut[] };
export async function getDelegationsApi(): Promise<LectureModule<DelegationsApi>> {
  return lireModule(async () => {
    const r = await referentiels();
    const [delegations, catalogue] = await Promise.all([lireListe("GET /governance/delegations"), lireListe("GET /governance/delegations/catalog")]);
    return { ...r, delegations, catalogue };
  });
}

export type PolitiquesApi = Omit<Referentiels, "instances" | "moi"> & { politiques: Brut[]; enVigueur: Brut[]; aLire: Brut[]; groupes: Brut[] };
export async function getPolitiquesApi(): Promise<LectureModule<PolitiquesApi>> {
  return lireModule(async () => {
    const politiques = liste(await api("GET /policies", {} as never));
    const [enVigueur, aLire, groupes, personnes, entites] = await Promise.all([
      lireListe("GET /policies/in-force"),
      lireListe("GET /policies/to-read"),
      lireListe("GET /policies/groups"),
      lireListe("GET /users").then((l) => l.map((u) => ({ id: id(u), nom: nom(u) }))),
      api("GET /entities")
        .then((r) => r.map((e) => ({ id: e._id, nom: e.name })))
        .catch(() => [] as Personne[]),
    ]);
    return { politiques, enVigueur, aLire, groupes, personnes, entites, aujourdhui: new Date().toISOString().slice(0, 10) };
  });
}
