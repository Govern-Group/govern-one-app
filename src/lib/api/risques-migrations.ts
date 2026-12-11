import "server-only";
import { api, modeApi } from "@/lib/server/backend";
import { getTRequete } from "@/i18n/serveur";

/*
 * Migrations de méthode d’évaluation (`/risks/method-migrations`) : une version approuvée remplace la précédente,
 * les cotations faites avec l’ancienne sont converties par une table de correspondance des niveaux,
 * prévisualisées (7 jours), confirmées par un approbateur distinct, puis chaque cotation proposée est confirmée.
 */

type Brut = Record<string, unknown>;
const texte = (v: unknown) => (typeof v === "string" ? v : "");
const nombre = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);
export const listeBrute = (v: unknown) => (Array.isArray(v) ? v : ((v as { items?: unknown[] } | null)?.items ?? [])) as Brut[];
const dateFr = (v: unknown) => (texte(v) ? new Date(texte(v)).toLocaleDateString("fr-FR") : "");

export const NIVEAU: Record<string, string> = { low: "Faible", moderate: "Modéré", high: "Élevé", critical: "Critique" };
export const STATUT_MIGRATION: Record<string, string> = {
  previewed: "Aperçu",
  preview: "Aperçu",
  pending: "À confirmer",
  confirmed: "Confirmée",
  running: "En cours d’exécution",
  completed: "Exécutée",
  done: "Exécutée",
  withdrawn: "Retirée",
  expired: "Aperçu périmé",
  failed: "Échec",
};

export type SourceMigration = { cle: string; version: number; libelle: string; probabilite: string[]; impact: string[] };

export type EntiteMigrable = {
  entiteId: string;
  entite: string;
  cle: string;
  /** Méthode en vigueur (cible de la migration). */
  cible: { version: number; probabilite: string[]; impact: string[] } | null;
  /** Versions remplacées, sources possibles d’une migration. */
  sources: SourceMigration[];
  aMigrer: number;
};

export type MigrationMethode = {
  id: string;
  statut: string;
  statutLibelle: string;
  entite: string;
  depuis: string;
  vers: string;
  demandeLe: string;
  demandeur: string;
  demandeurId: string;
  expire: string;
  impact: { total: number | null; hausses: number | null; baisses: number | null; stables: number | null; proposees: number | null; confirmees: number | null };
};

const echelle = (v: unknown) => listeBrute(v).map((e) => texte(e.label));

export function versMigration(m: Brut, entites: Map<string, string>, nom: (id: string) => string): MigrationMethode {
  const de = (m.from ?? m.source ?? {}) as Brut;
  const a = (m.to ?? m.target ?? {}) as Brut;
  const i = (m.impact ?? m.summary ?? m.counts ?? {}) as Brut;
  const statut = texte(m.status);
  return {
    id: texte(m.id ?? m._id),
    statut,
    statutLibelle: STATUT_MIGRATION[statut] ?? statut,
    entite: entites.get(texte(m.entityId)) ?? "",
    depuis: `v${de.version ?? m.fromVersion ?? "?"}`,
    vers: `v${a.version ?? m.toVersion ?? "?"}`,
    demandeLe: dateFr(m.createdAt ?? m.requestedAt),
    demandeur: nom(texte(m.requestedBy ?? m.createdBy)),
    demandeurId: texte(m.requestedBy ?? m.createdBy),
    expire: dateFr(m.expiresAt ?? m.previewExpiresAt),
    impact: {
      total: nombre(i.total ?? i.risks),
      hausses: nombre(i.up ?? i.raised ?? i.increased),
      baisses: nombre(i.down ?? i.lowered ?? i.decreased),
      stables: nombre(i.stable ?? i.unchanged),
      proposees: nombre(i.proposed ?? m.proposedCount),
      confirmees: nombre(i.confirmed ?? m.confirmedCount),
    },
  };
}

export type Migrations = { entites: EntiteMigrable[]; migrations: MigrationMethode[]; moi: string; peutMigrer: boolean; peutApprouver: boolean; peutCoter: boolean };

export async function getMigrationsMethode(): Promise<Migrations | null> {
  const tr = await getTRequete();
  if (!modeApi()) return null;
  const [methodes, migrations, utilisateurs, moi] = await Promise.all([
    (api("GET /risks/methods") as Promise<unknown>).then(listeBrute),
    (api("GET /risks/method-migrations") as Promise<unknown>).then(listeBrute).catch(() => [] as Brut[]),
    api("GET /users").catch(() => []),
    (api("GET /users/me") as Promise<unknown>).catch(() => null) as Promise<Brut | null>,
  ]);
  const droits = (Array.isArray(moi?.permissions) ? moi.permissions : []) as string[];
  const entites = new Map(methodes.map((m) => [texte(m.entityId), texte(m.name)]));
  const nom = (id: string) => (utilisateurs as { _id: string; name: string }[]).find((u) => u._id === id)?.name ?? "–";
  // Seules les entités à méthode propre portent des versions ; les sources sont les versions remplacées.
  const propres = methodes.filter((m) => texte(m.mode) === "own");
  const avecVersions = await Promise.all(
    propres.map(async (m) => {
      const cle = texte(m.key);
      const versions = await (api("GET /parameter-sets/{key}/versions", { params: { key: cle } }) as Promise<unknown>).then(listeBrute).catch(() => [] as Brut[]);
      const active = versions.find((v) => v.status === "active");
      const valeurs = (v: Brut | undefined) => ((v?.values ?? {}) as Brut) || {};
      return {
        entiteId: texte(m.entityId),
        entite: texte(m.name),
        cle,
        cible: active ? { version: Number(active.version), probabilite: echelle(valeurs(active).likelihood), impact: echelle(valeurs(active).impact) } : null,
        sources: versions
          .filter((v) => v.status === "superseded")
          .sort((x, y) => Number(y.version) - Number(x.version))
          .map((v) => ({
            cle,
            version: Number(v.version),
            libelle: v.effectiveFrom ? tr("Version {v} (en vigueur le {d})", { v: String(v.version), d: dateFr(v.effectiveFrom) }) : tr("Version {v}", { v: String(v.version) }),
            probabilite: echelle(valeurs(v).likelihood),
            impact: echelle(valeurs(v).impact),
          })),
        aMigrer: Number(m.toMigrate) || 0,
      } satisfies EntiteMigrable;
    }),
  );
  return {
    entites: avecVersions,
    migrations: migrations.map((m) => versMigration(m, entites, nom)),
    moi: texte(moi?.id ?? moi?._id),
    peutMigrer: droits.includes("risks.method.migrate"),
    peutApprouver: droits.includes("risks.method.approve"),
    peutCoter: droits.includes("risks.assess"),
  };
}
