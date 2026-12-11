import { connection } from "next/server";
import { api } from "@/lib/server/backend";
import { type Restructuration, RestructurationsApi } from "./restructurations-api";

type Brut = Record<string, unknown>;
const texte = (v: unknown) => (typeof v === "string" ? v : "");
const liste = (v: unknown) => (Array.isArray(v) ? v : ((v as { items?: unknown[] } | null)?.items ?? [])) as Brut[];
const jour = (v: unknown) => (texte(v) ? new Date(texte(v)).toLocaleDateString("fr-FR") : "");

/** Restructurations de votre périmètre (`GET /restructurings`), avec les entités et vos droits. */
export async function Restructurations() {
  await connection();
  const [brut, entites, utilisateurs, moi] = await Promise.all([
    (api("GET /restructurings") as Promise<unknown>).catch(() => null),
    api("GET /entities").catch(() => []),
    api("GET /users").catch(() => []),
    (api("GET /users/me") as Promise<unknown>).catch(() => null) as Promise<Brut | null>,
  ]);
  if (brut === null) return null;
  const nomEntite = (id: unknown) => entites.find((e) => e._id === texte(id))?.name ?? texte(id);
  const noms = (v: unknown) => (Array.isArray(v) ? v.map(nomEntite).join(", ") : v ? nomEntite(v) : "");
  const droits = (Array.isArray(moi?.permissions) ? moi.permissions : []) as string[];
  const restructurations: Restructuration[] = liste(brut).map((r) => {
    const nouvelle = (r.newTarget ?? null) as Brut | null;
    return {
      id: texte(r.id ?? r._id),
      type: texte(r.type),
      statut: texte(r.status),
      sources: noms(r.sourceIds),
      cibles: nouvelle ? `${texte(nouvelle.name)} (nouvelle)` : noms(r.targetIds ?? r.targetId),
      dateEffet: jour(r.effectiveDate),
      motif: texte(r.reason),
      demandeur: utilisateurs.find((u) => u._id === texte(r.requestedBy ?? r.createdBy))?.name ?? "",
      demandeurId: texte(r.requestedBy ?? r.createdBy),
      demandeLe: jour(r.createdAt),
    };
  });
  return (
    <RestructurationsApi
      restructurations={restructurations}
      entites={entites.filter((e) => e.status === "active").map((e) => ({ id: e._id, libelle: e.name }))}
      moi={texte(moi?.id ?? moi?._id)}
      peutProposer={droits.includes("entities.restructure")}
      peutApprouver={droits.includes("entities.restructure-approve")}
    />
  );
}
