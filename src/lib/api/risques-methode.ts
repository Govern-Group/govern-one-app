import "server-only";
import { api, modeApi } from "@/lib/server/backend";
import { methodesEvaluation } from "@/mocks/data/risques-methode";
import type { ParamVersionView } from "@/types/api.gen";
import type { DimensionImpact, EchelonMethode, MethodeEntite, MethodesEvaluation, NiveauMethode, VersionMethode } from "@/types/risques-methode";

/*
 * Méthode d'évaluation des risques par entité (`GET /risks/methods`) et versions du jeu de paramètres
 * `risk-method.<entité>` (`/parameter-sets/…`) : échelles, matrice, critères d'impact, approbations.
 */

type MethodeApi = {
  entityId: string;
  name: string;
  parentId: string | null;
  key: string;
  mode: "own" | "inherited" | "none";
  sourceEntityId: string | null;
  activeVersion: number | null;
  draftVersion: number | null;
  toMigrate: number;
};

const echelons = (v: unknown): EchelonMethode[] => (Array.isArray(v) ? v.map((e: { label?: string; definition?: string }) => ({ libelle: e.label ?? "", definition: e.definition ?? "" })) : []);

export function versVersion(v: ParamVersionView): VersionMethode {
  const val = v.values as Record<string, unknown>;
  return {
    cle: v.setKey,
    version: v.version,
    statut: v.status,
    avertissement: typeof val.notice === "string" ? val.notice : null,
    probabilite: echelons(val.likelihood),
    impact: echelons(val.impact),
    matrice: Array.isArray(val.matrix) ? (val.matrix as NiveauMethode[][]) : [],
    criteres: (val.criteria ?? {}) as Partial<Record<DimensionImpact, string[]>>,
    empreinte: v.valuesHash,
    dateEffet: v.effectiveFrom,
    motif: v.reason,
    approbationsRequises: v.requiredApprovals,
    approbations: v.approvals.length,
    gabarit: v.authorId === "system",
    brut: val,
  };
}

async function lireVersion(cle: string, version: number | null): Promise<VersionMethode | null> {
  if (version === null) return null;
  const v = await api("GET /parameter-sets/{key}/versions/{version}", { params: { key: cle, version: String(version) } }).catch(() => null);
  return v ? versVersion(v) : null;
}

/** Une réponse « méthode » de l’API (version de jeu, ou valeurs nues) lue comme une version. */
function versVersionSouple(r: unknown): VersionMethode | null {
  const x = (r ?? null) as Record<string, unknown> | null;
  if (!x) return null;
  if (x.values && x.setKey) return versVersion(x as unknown as ParamVersionView);
  const values = ((x.values ?? x.method ?? x) as Record<string, unknown>) || {};
  return versVersion({
    setKey: String(x.key ?? x.setKey ?? ""),
    version: Number(x.version ?? x.activeVersion ?? 0),
    status: "active",
    values,
    valuesHash: String(x.valuesHash ?? ""),
    effectiveFrom: (x.effectiveFrom as string | null) ?? null,
    reason: null,
    requiredApprovals: 0,
    approvals: [],
    authorId: "system",
  } as unknown as ParamVersionView);
}

/** Méthode en vigueur d’une entité qui hérite de celle d’une entité parente. */
async function lireEffective(entityId: string): Promise<VersionMethode | null> {
  return api("GET /risks/methods/effective", { query: { entityId } as never })
    .then(versVersionSouple)
    .catch(() => null);
}

/** Gabarit 5×5 de départ (niveaux de sortie fixes, six dimensions d’impact). */
async function lireGabarit(): Promise<VersionMethode | null> {
  return api("GET /risks/methods/template")
    .then(versVersionSouple)
    .catch(() => null);
}

async function getMethodesReelles(): Promise<MethodesEvaluation> {
  const [methodes, moi] = await Promise.all([api("GET /risks/methods") as Promise<MethodeApi[]>, api("GET /users/me")]);
  const nom = (id: string | null) => methodes.find((m) => m.entityId === id)?.name ?? null;
  const entites: MethodeEntite[] = await Promise.all(
    methodes.map(async (m) => {
      const [active, brouillon, heritee] = await Promise.all([
        lireVersion(m.key, m.activeVersion),
        lireVersion(m.key, m.draftVersion),
        m.mode === "inherited" ? lireEffective(m.entityId) : Promise.resolve(null),
      ]);
      return {
        entiteId: m.entityId,
        entite: m.name,
        racine: m.parentId === null,
        mode: m.mode,
        sourceEntite: nom(m.sourceEntityId),
        versionActive: m.activeVersion,
        versionBrouillon: m.draftVersion,
        aMigrer: m.toMigrate,
        active,
        brouillon,
        cle: m.key,
        heritee,
      };
    }),
  );
  const gabarit = entites.some((e) => e.mode === "none") ? await lireGabarit() : null;
  return { entites, peutApprouver: moi.permissions.includes("risks.method.approve"), gabarit };
}

export async function getMethodesEvaluation(): Promise<MethodesEvaluation> {
  return modeApi() ? getMethodesReelles() : methodesEvaluation;
}
