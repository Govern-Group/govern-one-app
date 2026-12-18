import "server-only";
import { unstable_rethrow } from "next/navigation";
import { api, ErreurApi, libelleErreur } from "@/lib/server/backend";

/*
 * Registre de rétention et listes de purge (`/retention/*`).
 * L’API ne décrit pas la forme de ses réponses : la lecture accepte les noms de champs usuels
 * et retombe sur des valeurs neutres plutôt que d’échouer.
 */

type Brut = Record<string, unknown>;

export type UniteDuree = "days" | "months" | "years";
export type EvenementDepart = "creation" | "closure" | "end-of-validity" | "last-modification";

export type Avis = { nature: "counsel" | "internal-decision" | null; libelle: string; date: string | null };

export type Politique = {
  duree: { valeur: number; unite: UniteDuree } | null;
  depart: EvenementDepart | null;
  avis: Avis | null;
  dateEffet: string | null;
  proposeePar: string | null;
  proposeeLe: string | null;
};

export type StatutType = "lecture-seule" | "non-configure" | "a-approuver" | "non-confirmee" | "programmee" | "en-vigueur";

export type TypeRetention = {
  cle: string;
  libelle: string;
  lectureSeule: boolean;
  enVigueur: Politique | null;
  enAttente: Politique | null;
  statut: StatutType;
};

export type StatutListe = "a-valider" | "grace" | "purgee" | "expiree" | "annulee" | "autre";

export type ObjetPurge = { id: string; type: string; eligibleDepuis: string | null; exclu: boolean; motifExclusion: string | null; exclusPar: string | null };

export type ListePurge = {
  id: string;
  libelle: string;
  produiteLe: string | null;
  produitePar: string | null;
  statut: StatutListe;
  statutBrut: string;
  nombre: number;
  valideePar: string | null;
  valideeLe: string | null;
  purgeLe: string | null;
  empreinte: string | null;
  objets: ObjetPurge[];
  parType: { type: string; nombre: number }[];
};

export type Retention =
  | { acces: "refuse"; message: string }
  | { acces: "ok"; types: TypeRetention[]; listes: ListePurge[] | null; detail: ListePurge | null; erreurListes: string | null };

/** Libellés des types connus, quand l’API ne fournit pas le sien. */
const LIBELLES_TYPES: Record<string, string> = {
  evidence: "Preuves",
  documents: "Documents",
  actions: "Actions",
  risks: "Risques",
  controls: "Contrôles",
  incidents: "Incidents",
  audits: "Audits",
  minutes: "Procès-verbaux",
  meetings: "Réunions",
  "audit-log": "Journal d’audit",
  "audit-logs": "Journal d’audit",
  whistleblowing: "Signalements",
  reports: "Rapports",
  policies: "Politiques",
};

const objet = (v: unknown): Brut | null => (v && typeof v === "object" && !Array.isArray(v) ? (v as Brut) : null);
const texte = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v.trim() : typeof v === "number" ? String(v) : null);
const premier = (o: Brut | null, ...cles: string[]): unknown => {
  if (!o) return undefined;
  for (const c of cles) if (o[c] !== undefined && o[c] !== null) return o[c];
  return undefined;
};
const tableau = (v: unknown): unknown[] => (Array.isArray(v) ? v : (objet(v) && (premier(objet(v), "items", "data", "results") as unknown[])) || []);
/** Nom d’une personne, qu’elle arrive en texte ou en objet `{ name }`. */
const personne = (v: unknown): string | null => texte(v) ?? texte(premier(objet(v), "name", "fullName", "email", "id", "_id"));

function lirePolitique(v: unknown): Politique | null {
  const p = objet(v);
  if (!p) return null;
  const d = objet(premier(p, "duration", "retention"));
  const valeur = Number(premier(d, "value", "amount"));
  const unite = texte(premier(d, "unit")) as UniteDuree | null;
  const a = objet(premier(p, "advice", "opinion"));
  const libelleAvis = texte(premier(a, "label", "reference", "title")) ?? texte(premier(p, "advice"));
  return {
    duree: Number.isFinite(valeur) && valeur > 0 && unite ? { valeur, unite } : null,
    depart: (texte(premier(p, "startEvent", "start")) as EvenementDepart | null) ?? null,
    avis: libelleAvis ? { nature: (texte(premier(a, "kind")) as Avis["nature"]) ?? null, libelle: libelleAvis, date: texte(premier(a, "date")) } : null,
    dateEffet: texte(premier(p, "effectiveDate", "effectiveFrom", "effectiveAt")),
    proposeePar: personne(premier(p, "proposedBy", "proposedByName", "createdBy", "author")),
    proposeeLe: texte(premier(p, "proposedAt", "createdAt")),
  };
}

function lireType(v: unknown): TypeRetention | null {
  const o = objet(v);
  const cle = texte(premier(o, "key", "type", "id", "_id"));
  if (!o || !cle) return null;
  const libelleApi = premier(o, "label", "name", "title");
  const libelle = texte(libelleApi) ?? texte(premier(objet(libelleApi), "fr")) ?? LIBELLES_TYPES[cle] ?? cle;
  const statutApi = (texte(premier(o, "status", "state")) ?? "").toLowerCase();
  const lectureSeule = Boolean(premier(o, "readOnly", "readonly", "locked", "platformManaged")) || statutApi.includes("read");
  const enAttente = lirePolitique(premier(o, "pending", "pendingPolicy", "proposed", "proposal"));
  // La politique en vigueur peut venir dans `policy`, `current`… ou à plat dans le type lui-même.
  let enVigueur = lirePolitique(premier(o, "policy", "current", "activePolicy", "active"));
  if (!enVigueur && premier(o, "duration")) enVigueur = lirePolitique(o);
  const aujourdHui = new Date().toISOString().slice(0, 10);
  const statut: StatutType = lectureSeule
    ? "lecture-seule"
    : enAttente
      ? "a-approuver"
      : !enVigueur?.duree
        ? "non-configure"
        : !enVigueur.avis
          ? "non-confirmee"
          : enVigueur.dateEffet && enVigueur.dateEffet.slice(0, 10) > aujourdHui
            ? "programmee"
            : "en-vigueur";
  return { cle, libelle, lectureSeule, enVigueur, enAttente, statut };
}

function statutListe(brut: string): StatutListe {
  const s = brut.toLowerCase();
  if (/cancel/.test(s)) return "annulee";
  if (/expir/.test(s)) return "expiree";
  if (/purg|execut|complet|done/.test(s)) return "purgee";
  if (/grace|validated|scheduled/.test(s)) return "grace";
  if (/pending|draft|valid|open|ready|produc|generat/.test(s)) return "a-valider";
  return "autre";
}

function lireObjet(v: unknown): ObjetPurge | null {
  const o = objet(v);
  const id = texte(o ? premier(o, "objectId", "id", "_id", "ref", "reference") : v);
  if (!id) return null;
  const exclusion = objet(premier(o, "exclusion"));
  return {
    id,
    type: texte(premier(o, "typeKey", "type", "kind")) ?? "",
    eligibleDepuis: texte(premier(o, "eligibleSince", "eligibleAt", "eligibleFrom")),
    exclu: Boolean(premier(o, "excluded", "isExcluded")) || Boolean(exclusion),
    motifExclusion: texte(premier(o, "exclusionReason", "reason")) ?? texte(premier(exclusion, "reason")),
    exclusPar: personne(premier(o, "excludedBy")) ?? personne(premier(exclusion, "by", "excludedBy")),
  };
}

function lireListe(v: unknown): ListePurge | null {
  const o = objet(v);
  const id = texte(premier(o, "id", "_id", "listId"));
  if (!o || !id) return null;
  const statutBrut = texte(premier(o, "status", "state")) ?? "";
  const objets = tableau(premier(o, "objects", "items", "entries")).map(lireObjet).filter((x): x is ObjetPurge => x !== null);
  const compteurs = premier(o, "counts", "counters", "byType");
  const parType = Array.isArray(compteurs)
    ? compteurs.map((c) => ({ type: texte(premier(objet(c), "type", "typeKey", "key")) ?? "", nombre: Number(premier(objet(c), "count", "total")) || 0 }))
    : Object.entries(objet(compteurs) ?? {})
        .filter(([, n]) => typeof n === "number")
        .map(([type, n]) => ({ type, nombre: n as number }));
  const validation = objet(premier(o, "validation"));
  return {
    id,
    libelle: texte(premier(o, "period", "month", "label", "name")) ?? "",
    produiteLe: texte(premier(o, "producedAt", "generatedAt", "createdAt")),
    produitePar: personne(premier(o, "producedBy", "createdBy")),
    statut: statutListe(statutBrut),
    statutBrut,
    nombre: Number(premier(o, "objectCount", "count", "total", "size")) || objets.length || parType.reduce((s, c) => s + c.nombre, 0),
    valideePar: personne(premier(o, "validatedBy")) ?? personne(premier(validation, "by", "validatedBy")),
    valideeLe: texte(premier(o, "validatedAt")) ?? texte(premier(validation, "at", "validatedAt")),
    purgeLe: texte(premier(o, "graceUntil", "graceEndsAt", "purgeAt", "executeAt", "purgedAt", "executedAt")),
    empreinte: texte(premier(o, "hash", "fingerprint", "sha256", "digest")),
    objets,
    parType,
  };
}

/** Registre, listes de purge et, si demandé, le détail d’une liste. Un refus de droits n’est pas une erreur. */
export async function getRetention(idListe?: string): Promise<Retention> {
  let types: TypeRetention[];
  try {
    const brut = await api("GET /retention/types");
    types = tableau(brut)
      .map(lireType)
      .filter((x): x is TypeRetention => x !== null);
  } catch (e) {
    unstable_rethrow(e);
    if (e instanceof ErreurApi && (e.statut === 403 || e.statut === 404)) return { acces: "refuse", message: libelleErreur(e) };
    throw e;
  }
  let listes: ListePurge[] | null = null;
  let erreurListes: string | null = null;
  try {
    listes = tableau(await api("GET /retention/purge-lists"))
      .map(lireListe)
      .filter((x): x is ListePurge => x !== null)
      .sort((a, b) => (b.produiteLe ?? "").localeCompare(a.produiteLe ?? ""));
  } catch (e) {
    unstable_rethrow(e);
    erreurListes = libelleErreur(e);
  }
  let detail: ListePurge | null = null;
  if (idListe && listes?.some((l) => l.id === idListe)) {
    try {
      detail = lireListe(await api("GET /retention/purge-lists/{id}", { params: { id: idListe } }));
    } catch (e) {
      unstable_rethrow(e);
      detail = listes.find((l) => l.id === idListe) ?? null;
    }
  }
  return { acces: "ok", types, listes, detail, erreurListes };
}

/** Nombre d’objets qui deviendraient éligibles à la date d’effet (aucune suppression). */
export async function lireApercu(cle: string, dateEffet: string): Promise<number | null> {
  const brut = objet(await api("GET /retention/types/{key}/preview", { params: { key: cle }, query: { effectiveDate: dateEffet } }));
  const n = Number(premier(brut, "eligible", "eligibleCount", "count", "total", "objects"));
  if (Number.isFinite(n)) return n;
  const liste = premier(brut, "objects", "items");
  return Array.isArray(liste) ? liste.length : null;
}
