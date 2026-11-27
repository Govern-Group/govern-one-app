import "server-only";
import { api } from "@/lib/server/backend";

/*
 * Appétit au risque (`/risks/appetite`), dépassements (`/risks/appetite/breaches`)
 * et risques critiques non couverts par un contrôle (`/risks/uncovered`).
 */

type Brut = Record<string, unknown>;
const texte = (v: unknown) => (typeof v === "string" ? v : "");
const liste = (v: unknown) => (Array.isArray(v) ? v : ((v as { items?: unknown[] } | null)?.items ?? [])) as Brut[];
const date = (v: unknown) => (texte(v) ? new Date(texte(v)).toLocaleDateString("fr-FR") : "");

const NIVEAU: Record<string, string> = { low: "Faible", moderate: "Modéré", high: "Élevé", critical: "Critique" };
const ETAT_DEPASSEMENT: Record<string, string> = { open: "Ouvert", treated: "Traité", closed: "Fermé" };

/** Seuil : niveau (`high`), score, ou objet `{ level | score }`. */
function seuil(v: unknown): string {
  if (v === null || v === undefined) return "";
  if (typeof v === "number") return `score ${v}`;
  if (typeof v === "string") return NIVEAU[v] ?? v;
  const o = v as Brut;
  if (o.level) return NIVEAU[texte(o.level)] ?? texte(o.level);
  if (o.score !== undefined) return `score ${String(o.score)}`;
  return "";
}

export type AppetenceReelle = {
  version: number | null;
  couvertes: number;
  total: number;
  categories: { code: string; libelle: string; seuil: string; enonce: string }[];
  depassements: { id: string; risqueId: string; reference: string; titre: string; niveau: string; seuil: string; etat: string; depuis: string; traitement: string }[];
  nonCouverts: { id: string; reference: string; titre: string; entite: string }[];
};

export async function getAppetenceReelle(entites: Map<string, string>): Promise<AppetenceReelle> {
  const [appetit, depassements, nonCouverts] = await Promise.all([
    (api("GET /risks/appetite") as Promise<unknown>).catch(() => null) as Promise<Brut | null>,
    (api("GET /risks/appetite/breaches") as Promise<unknown>).then(liste).catch(() => [] as Brut[]),
    (api("GET /risks/uncovered") as Promise<unknown>).then(liste).catch(() => [] as Brut[]),
  ]);
  return {
    version: typeof appetit?.version === "number" ? appetit.version : null,
    couvertes: Number(appetit?.covered) || 0,
    total: Number(appetit?.total) || 0,
    categories: liste(appetit?.categories).map((c) => ({ code: texte(c.code), libelle: texte(c.label) || texte(c.code), seuil: seuil(c.threshold), enonce: texte(c.statement) })),
    depassements: depassements.map((d) => {
      const r = (d.risk ?? {}) as Brut;
      const lien = (d.link ?? d.treatment ?? null) as Brut | null;
      return {
        id: texte(d.id ?? d._id),
        risqueId: texte(d.riskId ?? r.id ?? r._id),
        reference: texte(d.reference ?? r.reference),
        titre: texte(d.title ?? r.title),
        niveau: NIVEAU[texte(d.level ?? d.residualLevel)] ?? texte(d.level),
        seuil: seuil(d.threshold),
        etat: ETAT_DEPASSEMENT[texte(d.status)] ?? texte(d.status),
        depuis: date(d.openedAt ?? d.createdAt ?? d.detectedAt),
        traitement: lien ? (texte(lien.type) === "acceptance" ? "Acceptation" : "Plan de traitement") : "",
      };
    }),
    nonCouverts: nonCouverts.map((r) => ({
      id: texte(r.id ?? r._id),
      reference: texte(r.reference),
      titre: texte(r.title),
      entite: entites.get(texte(r.entityId)) ?? "",
    })),
  };
}
