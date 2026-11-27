import "server-only";
import { connection } from "next/server";
import { api } from "@/lib/server/backend";
import { getCoffrePreuves } from "./preuves-reelles";
import { getOptionsCreationRisque, getRisquesReels } from "./risques-reels";

/*
 * Packs réglementaires (`/regulatory`, E10 / E11) : catalogue publié, activation par entité,
 * obligations applicables (lecture seule) et liens vers les objets de l’organisation.
 * Lecture tolérante : les réponses de ces routes ne sont pas typées dans l’OpenAPI.
 */

type Brut = Record<string, unknown>;
const texte = (v: unknown) => (typeof v === "string" ? v : "");
const liste = (v: unknown) => (Array.isArray(v) ? v : ((v as { items?: unknown[] } | null)?.items ?? [])) as Brut[];
const dateFr = (v: unknown) => {
  const s = texte(v);
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s.split("-").reverse().join("/");
  const d = new Date(s);
  return s && !Number.isNaN(d.getTime()) ? d.toLocaleDateString("fr-FR") : "";
};

export type PackReel = {
  cle: string;
  titre: string;
  juridiction: string;
  perimetre: string;
  /** prod, beta… */
  maturite: string;
  versionApplicable: string;
  aVenir: { version: string; date: string }[];
  /** Entités pour lesquelles le pack est activé. */
  actifPour: { id: string; libelle: string }[];
  /** Entités dont la juridiction relève du pack (activables). */
  activables: { id: string; libelle: string }[];
};

export type TypeObjetObligation = "risk" | "action" | "evidence";

export type ObligationReelle = {
  cle: string;
  reference: string;
  titre: string;
  description: string;
  pack: string;
  version: string;
  entityId: string;
  entite: string;
  /** Politique attendue par l’obligation. */
  politiqueAttendue: boolean;
  /** critical, high, medium, low. */
  criticite: string;
  frequence: string;
  acteur: string;
  preuvesAttendues: string[];
  controlesTypes: string[];
  source: { titre: string; reference: string; url: string } | null;
  /** Entités auxquelles l’obligation s’applique. */
  entites: { id: string; libelle: string }[];
  liens: { type: string; id: string; libelle: string }[];
};

export type PacksReels = {
  packs: PackReel[];
  obligations: ObligationReelle[];
  date: string;
  entites: { id: string; libelle: string; juridiction: string }[];
  /** Objets de l’Édition qu’on peut relier à une obligation. */
  objets: { type: TypeObjetObligation; id: string; libelle: string }[];
};

const LIBELLES_OBJET: Record<string, string> = { risk: "Risque", action: "Action", evidence: "Preuve", policy: "Politique", control: "Contrôle", requirement: "Exigence", decision: "Décision" };

/** Juridiction de l’entité couverte par celle du pack : pays identique, ou pack universel / communautaire. */
function couvre(juridictionPack: string, juridictionEntite: string) {
  const p = juridictionPack.toUpperCase();
  const e = juridictionEntite.toUpperCase();
  if (!p || p === e || ["INTL", "UNIVERSAL", "*"].includes(p)) return true;
  const UEMOA = ["BJ", "BF", "CI", "GW", "ML", "NE", "SN", "TG"];
  const CEMAC = ["CM", "CF", "TD", "CG", "GQ", "GA"];
  return (p === "UEMOA" && UEMOA.includes(e)) || (p === "CEMAC" && CEMAC.includes(e));
}

export async function getPacksReels(): Promise<PacksReels> {
  await connection(); // obligations applicables à la date du jour
  const [brut, obligationsBrutes, entitesBrutes, options, risques, actions, preuves] = await Promise.all([
    api("GET /regulatory/packs") as Promise<unknown>,
    (api("GET /regulatory/obligations") as Promise<unknown>).catch(() => null),
    (api("GET /entities") as Promise<unknown>).then(liste).catch(() => [] as Brut[]),
    getOptionsCreationRisque(),
    getRisquesReels().catch(() => []),
    (api("GET /actions") as Promise<unknown>).then(liste).catch(() => [] as Brut[]),
    getCoffrePreuves().catch(() => null),
  ]);

  const entites = entitesBrutes
    .filter((e) => texte(e.status) !== "archived")
    .map((e) => ({ id: texte(e._id ?? e.id), libelle: options.entites.find((x) => x.id === texte(e._id ?? e.id))?.libelle ?? texte(e.name), juridiction: texte(e.jurisdiction) }));
  const nomEntite = (id: string) => entites.find((e) => e.id === id)?.libelle ?? id;

  const objets: PacksReels["objets"] = [
    ...risques.map((r) => ({ type: "risk" as const, id: r.id, libelle: `${r.reference ?? "Risque"} — ${r.libelle}` })),
    ...actions.map((a) => ({ type: "action" as const, id: texte(a.id ?? a._id), libelle: `${texte(a.reference)} — ${texte(a.title)}` })),
    ...(preuves?.preuves ?? []).map((p) => ({ type: "evidence" as const, id: p.id, libelle: `${p.reference} — ${p.nom}` })),
  ];
  const libelleObjet = (type: string, id: string) => objets.find((o) => o.type === type && o.id === id)?.libelle ?? `${LIBELLES_OBJET[type] ?? type} · ${id.slice(-6)}`;

  const packs: PackReel[] = liste(brut).map((p) => {
    const juridiction = texte(p.jurisdiction);
    const actifPour = (Array.isArray(p.activeFor) ? p.activeFor : []).map((a) => {
      const id = typeof a === "string" ? a : texte((a as Brut).entityId ?? (a as Brut).id);
      return { id, libelle: nomEntite(id) };
    });
    return {
      cle: texte(p.key),
      titre: texte(p.title),
      juridiction,
      perimetre: texte(p.scope),
      maturite: texte(p.maturity),
      versionApplicable: p.applicableVersion == null ? "—" : String(p.applicableVersion),
      aVenir: liste(p.upcoming).map((u) => ({ version: String(u.version ?? ""), date: dateFr(u.effectiveFrom ?? u.from ?? u.date) })),
      actifPour,
      activables: entites.filter((e) => couvre(juridiction, e.juridiction) && !actifPour.some((a) => a.id === e.id)).map((e) => ({ id: e.id, libelle: e.libelle })),
    };
  });

  const o = (obligationsBrutes ?? {}) as Brut;
  const obligations: ObligationReelle[] = liste(Array.isArray(obligationsBrutes) ? obligationsBrutes : o.obligations).map((x) => {
    const ids = Array.isArray(x.entityIds) ? (x.entityIds as string[]) : texte(x.entityId) ? [texte(x.entityId)] : [];
    const entityId = ids[0] ?? "";
    const pack = (typeof x.pack === "object" && x.pack ? x.pack : {}) as Brut;
    const source = (x.source ?? null) as Brut | null;
    return {
      cle: texte(x.key ?? x.id),
      reference: texte(x.article ?? x.reference ?? x.ref) || texte(x.key),
      titre: texte(x.title ?? x.label ?? x.name),
      description: texte(x.statement ?? x.text ?? x.description ?? x.summary),
      pack: texte(pack.key) || texte(x.packKey ?? x.pack),
      version: pack.version != null ? String(pack.version) : x.packVersion != null ? String(x.packVersion) : "",
      entityId,
      entite: entityId ? nomEntite(entityId) : "",
      politiqueAttendue: x.expectsPolicy === true || x.policyExpected === true || x.expectedPolicy === true,
      criticite: texte(x.criticality),
      frequence: texte(x.frequency),
      acteur: texte(x.actor),
      preuvesAttendues: (Array.isArray(x.evidence) ? x.evidence : []).filter((e): e is string => typeof e === "string"),
      controlesTypes: liste(x.controls)
        .map((c) => texte(c.title) || texte(c.key))
        .filter(Boolean),
      source: source ? { titre: texte(source.title), reference: texte(source.officialReference), url: texte(source.url) } : null,
      entites: ids.map((id) => ({ id, libelle: nomEntite(id) })),
      liens: liste(x.links).map((l) => {
        const type = texte(l.objectType ?? l.type);
        const id = texte(l.objectId ?? l.id);
        return { type, id, libelle: libelleObjet(type, id) };
      }),
    };
  });

  return { packs, obligations, date: dateFr(o.at) || dateFr(new Date().toISOString()), entites, objets };
}
