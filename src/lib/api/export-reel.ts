import "server-only";
import { connection } from "next/server";
import { api } from "@/lib/server/backend";
import type { UserView } from "@/types/api.gen";
import { getIdentiteConnectee } from "./session";

/*
 * Export complet et réversibilité (`/exports`) ; stockage de l’organisation (`/storage`).
 * Lecture tolérante : ces réponses ne sont pas typées dans l’OpenAPI.
 */

type Brut = Record<string, unknown>;
const texte = (v: unknown) => (typeof v === "string" ? v : "");
const nombre = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0);
const liste = (v: unknown) => (Array.isArray(v) ? v : ((v as { items?: unknown[] } | null)?.items ?? [])) as Brut[];
const p2 = (n: number) => String(n).padStart(2, "0");
const horodatage = (v: unknown) => {
  const d = new Date(texte(v));
  return Number.isNaN(d.getTime()) ? "" : `${d.toLocaleDateString("fr-FR")} à ${p2(d.getHours())}:${p2(d.getMinutes())}`;
};

/** Taille lisible (o, Ko, Mo, Go). */
export function taille(octets: number) {
  if (octets < 1024) return `${octets} o`;
  const unites = ["Ko", "Mo", "Go", "To"];
  let v = octets / 1024;
  let k = 0;
  while (v >= 1024 && k < unites.length - 1) {
    v /= 1024;
    k++;
  }
  return `${v.toFixed(v < 10 ? 1 : 0).replace(".", ",")} ${unites[k]}`;
}

export type ExportReel = {
  id: string;
  reference: string;
  /** pending, running, ready, incomplete, blocked, expired… */
  statut: string;
  demandeLe: string;
  demandePar: string;
  termineLe: string;
  expireLe: string;
  volumes: { type: string; attendu: number; exporte: number }[];
  lots: { numero: number; taille: string; empreinte: string }[];
  tailleTotale: string;
  motif: string;
};

export type ExportsReels = {
  exports: ExportReel[];
  stockage: { bucket: string; objets: number; volume: string; maxDepot: string; dossiers: { prefixe: string; objets: number; volume: string }[] } | null;
  peutExporter: boolean;
  mfaActive: boolean;
};

const TYPES: Record<string, string> = {
  users: "Utilisateurs",
  roles: "Rôles",
  entities: "Entités",
  risks: "Risques",
  actions: "Actions",
  evidence: "Preuves",
  files: "Fichiers",
  reports: "Rapports",
  "audit-logs": "Journal d’audit",
  auditLogs: "Journal d’audit",
  kpis: "Indicateurs",
  incidents: "Incidents",
  settings: "Paramètres",
};

function versExport(e: Brut, nom: (id: string) => string): ExportReel {
  const volumesBruts = (e.volumes ?? e.counts ?? e.objects ?? {}) as Brut | Brut[];
  const volumes = Array.isArray(volumesBruts)
    ? volumesBruts.map((v) => ({ type: TYPES[texte(v.type)] ?? texte(v.type), attendu: nombre(v.expected), exporte: nombre(v.exported) }))
    : Object.entries(volumesBruts).map(([type, v]) => ({
        type: TYPES[type] ?? type,
        attendu: typeof v === "number" ? v : nombre((v as Brut).expected),
        exporte: typeof v === "number" ? v : nombre((v as Brut).exported),
      }));
  const lots = liste(e.batches ?? e.parts ?? e.lots);
  const octets = lots.reduce((s, l) => s + nombre(l.size ?? l.bytes), 0) || nombre(e.size ?? e.bytes);
  return {
    id: texte(e.id ?? e._id),
    reference: texte(e.reference),
    statut: texte(e.status) || "pending",
    demandeLe: horodatage(e.createdAt ?? e.requestedAt),
    demandePar: nom(texte(e.requestedBy ?? e.createdBy)),
    termineLe: horodatage(e.completedAt ?? e.readyAt),
    expireLe: horodatage(e.expiresAt),
    volumes,
    lots: lots.map((l, k) => ({ numero: nombre(l.index ?? l.part) || k + 1, taille: taille(nombre(l.size ?? l.bytes)), empreinte: texte(l.sha256 ?? l.hash) })),
    tailleTotale: octets ? taille(octets) : "",
    motif: texte(e.reason ?? e.error ?? e.blockedReason),
  };
}

export async function getExportsReels(): Promise<ExportsReels> {
  await connection();
  const moi = await getIdentiteConnectee();
  const peutExporter = moi.permissions.includes("settings.manage");
  const peutStockage = moi.permissions.includes("storage.read");
  const [liste_, stockage, objets, utilisateurs, mfa] = await Promise.all([
    peutExporter ? (api("GET /exports") as Promise<unknown>).then(liste).catch(() => [] as Brut[]) : Promise.resolve([] as Brut[]),
    peutStockage ? ((api("GET /storage") as Promise<unknown>).catch(() => null) as Promise<Brut | null>) : Promise.resolve(null),
    peutStockage ? ((api("GET /storage/objects") as Promise<unknown>).catch(() => null) as Promise<Brut | null>) : Promise.resolve(null),
    api("GET /users").catch(() => [] as UserView[]),
    (api("GET /users/me/mfa") as Promise<unknown>).catch(() => null) as Promise<Brut | null>,
  ]);
  const details = await Promise.all(liste_.map((e) => (api("GET /exports/{id}", { params: { id: texte(e.id ?? e._id) } }) as Promise<unknown>).then((d) => d as Brut).catch(() => e)));
  const nom = (id: string) => (id ? (utilisateurs.find((u) => u._id === id)?.name ?? "Utilisateur") : "–");

  const parDossier = new Map<string, { objets: number; octets: number }>();
  for (const o of liste((objets as Brut | null)?.objects)) {
    const prefixe = texte(o.key).split("/")[0] || "(racine)";
    const d = parDossier.get(prefixe) ?? { objets: 0, octets: 0 };
    d.objets++;
    d.octets += nombre(o.size);
    parDossier.set(prefixe, d);
  }
  const usage = (stockage?.usage ?? {}) as Brut;

  return {
    exports: details.map((e) => versExport(e, nom)).sort((a, b) => b.demandeLe.localeCompare(a.demandeLe)),
    stockage: stockage
      ? {
          bucket: texte(stockage.bucket),
          objets: nombre(usage.objects),
          volume: taille(nombre(usage.bytes)),
          maxDepot: taille(nombre(stockage.maxUploadBytes)),
          dossiers: [...parDossier.entries()].map(([prefixe, d]) => ({ prefixe, objets: d.objets, volume: taille(d.octets) })),
        }
      : null,
    peutExporter,
    mfaActive: mfa?.enabled === true,
  };
}
