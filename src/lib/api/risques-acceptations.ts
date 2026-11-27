import "server-only";
import { connection } from "next/server";
import { api } from "@/lib/server/backend";
import type { UserView } from "@/types/api.gen";
import type { AcceptationRisque, AcceptationsRisque } from "@/types/risques-acceptations";

/* Acceptations d'un risque (`GET /risks/{id}/acceptances`) — lecture tolérante : réponse non typée dans l'OpenAPI. */

type Brut = Record<string, unknown>;
const texte = (v: unknown) => (typeof v === "string" ? v : "");
const dateFr = (v: unknown) => (typeof v === "string" && v ? new Date(v).toLocaleDateString("fr-FR") : "");

function versAcceptation(a: Brut, nom: (id: string) => string): AcceptationRisque {
  const approbateur = texte(a.approvedBy ?? a.approverId);
  const residuel = a.residual as { level?: string } | undefined;
  return {
    id: texte(a._id ?? a.id),
    statut: texte(a.status) || "requested",
    justification: texte(a.justification),
    fin: dateFr(a.endDate),
    niveau: texte(a.level ?? a.residualLevel ?? residuel?.level) || null,
    demandeur: nom(texte(a.requestedBy ?? a.createdBy)),
    demandeLe: dateFr(a.requestedAt ?? a.createdAt),
    approbateur: approbateur ? nom(approbateur) : null,
    approuveLe: dateFr(a.approvedAt) || null,
    motifRevocation: texte(a.closeReason ?? a.revokeReason ?? a.reason) || null,
  };
}

const enCours = (a: AcceptationRisque) => a.statut === "requested" || a.statut === "approved";

export async function getAcceptationsRisque(riskId: string): Promise<AcceptationsRisque> {
  await connection(); // la date de fin maximale dépend du jour
  const [brut, risque, utilisateurs] = await Promise.all([
    api("GET /risks/{id}/acceptances", { params: { id: riskId } }) as Promise<unknown>,
    api("GET /risks/{id}", { params: { id: riskId } }),
    api("GET /users").catch(() => [] as UserView[]),
  ]);
  const nom = (id: string) => utilisateurs.find((u) => u._id === id)?.name ?? "—";
  const liste = (Array.isArray(brut) ? brut : ((brut as { items?: unknown[] })?.items ?? [])) as Brut[];
  const acceptations = liste.map((a) => versAcceptation(a, nom));
  const evaluation = (risque as typeof risque & { assessment?: { residual?: { level?: string } } | null }).assessment;
  const fin = new Date();
  fin.setFullYear(fin.getFullYear() + 1);
  return {
    riskId,
    statutRisque: risque.status,
    niveauResiduel: evaluation?.residual?.level ?? null,
    courante: acceptations.find(enCours) ?? null,
    historique: acceptations.filter((a) => !enCours(a)),
    finMax: fin.toISOString().slice(0, 10),
  };
}
