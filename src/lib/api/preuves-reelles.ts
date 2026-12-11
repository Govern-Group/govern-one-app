import "server-only";
import { connection } from "next/server";
import { cache } from "react";
import { api } from "@/lib/server/backend";
import type { UserView } from "@/types/api.gen";
import type { KpiPreuves } from "@/types/preuves";
import { getOptionsCreationRisque, getRisquesReels } from "./risques-reels";

/*
 * Coffre des preuves (`/evidence`, `/legal-holds`, E08).
 * Lecture tolérante : les réponses de ces routes ne sont pas typées dans l’OpenAPI.
 */

type Brut = Record<string, unknown>;
const texte = (v: unknown) => (typeof v === "string" ? v : "");
const num = (v: unknown) => (typeof v === "number" ? v : 0);
const liste = (v: unknown) => (Array.isArray(v) ? v : ((v as { items?: unknown[] } | null)?.items ?? [])) as Brut[];
const p2 = (n: number) => String(n).padStart(2, "0");
const JOUR = 86_400_000;

function dateFr(v: unknown) {
  const s = texte(v);
  if (!s) return "";
  const d = /^\d{4}-\d{2}-\d{2}$/.test(s) ? new Date(`${s}T00:00:00`) : new Date(s);
  return Number.isNaN(d.getTime()) ? "" : `${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()}`;
}

export type TypeLien = "action" | "risk" | "control" | "obligation" | "requirement" | "decision" | "policy";

export const LIBELLES_LIEN: Record<TypeLien, string> = {
  action: "Actions",
  risk: "Risques",
  control: "Contrôles",
  obligation: "Obligations",
  requirement: "Exigences",
  decision: "Décisions",
  policy: "Politiques",
};

export type LienPreuve = { type: TypeLien; id: string; libelle: string; href: string | null };

/** État de validité : `sans-echeance` explicite, `valide`, `a-renouveler` (≤ 30 j), `expiree`, ou `non-fixee`. */
export type EtatValidite = "sans-echeance" | "valide" | "a-renouveler" | "expiree" | "non-fixee";

export type PreuveReelle = {
  id: string;
  reference: string;
  nom: string;
  typeFichier: string;
  taille: string;
  sha256: string;
  depotLe: string;
  deposePar: string;
  entite: string;
  entityId: string;
  classification: "internal" | "confidential";
  /** Qualification courante (type de preuve, période, source, date de capture). */
  qualification: { type: string; source: string; debut: string; fin: string; capture: string; description: string };
  aQualifier: boolean;
  validite: { etat: EtatValidite; fin: string; finIso: string };
  liens: LienPreuve[];
  doublonDe: string | null;
  gelee: boolean;
};

export type GelReel = { id: string; motif: string; origine: string; poseLe: string; posePar: string; objets: number; levee: string | null };

export type CoffrePreuves = {
  kpis: KpiPreuves[];
  preuves: PreuveReelle[];
  gels: GelReel[];
  /** Les gels ne sont lisibles qu’avec `evidence.manage`. */
  gelsLisibles: boolean;
  stockage: { pourcentage: number; libelle: string; maxOctets: number };
  options: {
    entites: { id: string; libelle: string }[];
    cibles: { type: TypeLien; id: string; libelle: string }[];
  };
  aujourdHui: string;
};

const taille = (o: number) => (!o ? "–" : o < 1024 * 1024 ? `${Math.max(1, Math.round(o / 1024))} Ko` : `${(o / (1024 * 1024)).toFixed(1)} Mo`);

function typeFichier(nom: string, contentType: string) {
  const ext = nom.split(".").pop()?.toUpperCase() ?? "";
  if (ext && ext.length <= 4 && ext !== nom.toUpperCase()) return ext;
  return contentType.split("/").pop()?.toUpperCase() ?? "Fichier";
}

/** Lu une fois par requête (bouton d’en-tête et coffre). */
export const getCoffrePreuves = cache(async (): Promise<CoffrePreuves> => {
  await connection(); // états de validité relatifs au jour de la requête
  const [brut, gelsBrut, stockage, utilisateurs, options, risques, actions] = await Promise.all([
    api("GET /evidence") as Promise<unknown>,
    (api("GET /legal-holds") as Promise<unknown>).then((g) => ({ lisible: true, gels: liste(g) })).catch(() => ({ lisible: false, gels: [] as Brut[] })),
    (api("GET /storage") as Promise<unknown>).catch(() => null),
    api("GET /users").catch(() => [] as UserView[]),
    getOptionsCreationRisque(),
    getRisquesReels().catch(() => []),
    (api("GET /actions") as Promise<unknown>).then(liste).catch(() => [] as Brut[]),
  ]);

  const preuvesBrutes = liste(brut);
  const details = await Promise.all(preuvesBrutes.map((p) => (api("GET /evidence/{id}", { params: { id: texte(p.id ?? p._id) } }) as Promise<unknown>).then((d) => d as Brut).catch(() => p)));

  const nom = (id: string) => (id ? (utilisateurs.find((u) => u._id === id)?.name ?? "Utilisateur") : "–");
  const nomEntite = (id: string) => options.entites.find((e) => e.id === id)?.libelle ?? "–";
  const libelleLien = (type: TypeLien, id: string): LienPreuve => {
    if (type === "risk") {
      const r = risques.find((x) => x.id === id);
      return { type, id, libelle: r ? `${r.reference ?? "Risque"} · ${r.libelle}` : "Risque", href: `/risques/${id}` };
    }
    if (type === "action") {
      const a = actions.find((x) => texte(x.id ?? x._id) === id);
      return { type, id, libelle: a ? `${texte(a.reference)} · ${texte(a.title)}` : "Action", href: "/actions" };
    }
    return { type, id, libelle: `${LIBELLES_LIEN[type] ?? type} · ${id.slice(-6)}`, href: null };
  };

  // Objets gelés (gels actifs) : une preuve est gelée si elle-même ou un objet lié l’est (propagation).
  const geles = new Set(
    gelsBrut.gels
      .filter((g) => !g.liftedAt && texte(g.status) !== "lifted")
      .flatMap((g) => liste(g.objects))
      .map((o) => `${texte(o.type)}:${texte(o.id)}`),
  );

  // Registre des gels illisible (permission) : vérification preuve par preuve, propagation comprise.
  const verifies = gelsBrut.lisible
    ? null
    : new Map(
        await Promise.all(
          details.map(async (p) => {
            const id = texte(p.id ?? p._id);
            const r = (await (api("GET /legal-holds/check", { query: { type: "evidence", id } }) as Promise<unknown>).catch(() => null)) as Brut | null;
            return [id, r?.held === true] as const;
          }),
        ),
      );

  const maintenant = new Date();
  const aujourdHui = new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate()).getTime();

  const preuves: PreuveReelle[] = details.map((p) => {
    const id = texte(p.id ?? p._id);
    const meta = (p.metadata ?? {}) as Brut;
    const finIso = texte(p.validUntil).slice(0, 10);
    const ecart = finIso ? Math.round((new Date(`${finIso}T00:00:00`).getTime() - aujourdHui) / JOUR) : null;
    const etat: EtatValidite = p.noExpiry === true ? "sans-echeance" : ecart === null ? "non-fixee" : ecart < 0 ? "expiree" : ecart <= 30 ? "a-renouveler" : "valide";
    const liens = liste(p.links).map((l) => libelleLien(texte(l.type) as TypeLien, texte(l.id)));
    const nomFichier = texte(p.name) || "Preuve";
    return {
      id,
      reference: texte(p.reference) || id,
      nom: nomFichier,
      typeFichier: typeFichier(nomFichier, texte(p.contentType)),
      taille: taille(num(p.size)),
      sha256: texte(p.sha256),
      depotLe: dateFr(p.receivedAt ?? p.createdAt),
      deposePar: nom(texte(p.uploadedBy)),
      entite: nomEntite(texte(p.entityId)),
      entityId: texte(p.entityId),
      classification: meta.classification === "confidential" ? "confidential" : "internal",
      qualification: {
        type: texte(meta.type),
        source: texte(meta.source),
        debut: texte(meta.periodFrom).slice(0, 10),
        fin: texte(meta.periodTo).slice(0, 10),
        capture: texte(meta.capturedAt).slice(0, 10),
        description: texte(meta.description),
      },
      aQualifier: liste(p.markers).length > 0 ? (p.markers as unknown[]).includes("à qualifier") : !meta.type,
      validite: { etat, fin: dateFr(finIso), finIso },
      liens,
      doublonDe: texte(p.duplicateOf) || null,
      gelee: verifies ? verifies.get(id) === true : geles.has(`evidence:${id}`) || liens.some((l) => geles.has(`${l.type}:${l.id}`)),
    };
  });
  preuves.sort((a, b) => b.reference.localeCompare(a.reference));

  const usage = ((stockage as Brut | null)?.usage ?? {}) as Brut;
  const max = num((stockage as Brut | null)?.maxUploadBytes);
  const octets = num(usage.bytes);
  const aQualifier = preuves.filter((p) => p.aQualifier).length;
  const aRenouveler = preuves.filter((p) => p.validite.etat === "a-renouveler" || p.validite.etat === "expiree").length;
  const sansLien = preuves.filter((p) => !p.liens.length).length;
  const gelsActifs = gelsBrut.gels.filter((g) => !g.liftedAt && texte(g.status) !== "lifted");

  return {
    kpis: [
      { libelle: "Preuves déposées", icone: "inventory_2", ton: "primary", valeur: String(preuves.length), unite: "pièces", note: `${taille(octets)} stockés, empreinte SHA-256 à chaque dépôt` },
      { libelle: "À qualifier", icone: "edit_note", ton: "secondary-alt", valeur: String(aQualifier), unite: "pièces", note: "Type, source et date de capture à renseigner" },
      { libelle: "À renouveler", icone: "event_busy", ton: "tertiary", valeur: String(aRenouveler), unite: "≤ 30 jours", note: "Validité échue ou proche de son terme" },
      {
        libelle: "Gels de conservation",
        icone: "lock_clock",
        ton: "secondary",
        valeur: gelsBrut.lisible ? String(gelsActifs.length) : "–",
        unite: "actifs",
        note: sansLien ? `${sansLien} preuve(s) sans objet lié` : "Toutes les preuves sont liées",
      },
    ],
    preuves,
    gels: gelsActifs.map((g) => ({
      id: texte(g.id ?? g._id),
      motif: texte(g.reason),
      origine: texte(g.origin),
      poseLe: dateFr(g.createdAt ?? g.at),
      posePar: nom(texte(g.createdBy ?? g.by)),
      objets: liste(g.objects).length,
      levee: g.liftRequest ? "Levée demandée" : null,
    })),
    gelsLisibles: gelsBrut.lisible,
    stockage: { pourcentage: 0, libelle: taille(octets), maxOctets: max || 25 * 1024 * 1024 },
    options: {
      entites: options.entites,
      cibles: [
        ...actions
          .filter((a) => !["closed", "cancelled"].includes(texte(a.status)))
          .map((a) => ({ type: "action" as TypeLien, id: texte(a.id ?? a._id), libelle: `${texte(a.reference)} · ${texte(a.title)}` })),
        ...risques.map((r) => ({ type: "risk" as TypeLien, id: r.id, libelle: `${r.reference ?? "Risque"} · ${r.libelle}` })),
      ],
    },
    aujourdHui: `${maintenant.getFullYear()}-${p2(maintenant.getMonth() + 1)}-${p2(maintenant.getDate())}`,
  };
});
