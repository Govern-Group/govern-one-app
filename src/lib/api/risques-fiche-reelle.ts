import "server-only";
import { api } from "@/lib/server/backend";
import type { RiskView, UserView } from "@/types/api.gen";
import { getIdentiteConnectee } from "./session";
import { STATUTS_RISQUE } from "./risques-reels";

/*
 * Compléments réels de la fiche risque : modification, statut, cotation en attente,
 * signaux de réévaluation, exigences liées (`/risks/{id}/links`), appétence.
 */

type Brut = Record<string, unknown>;
const texte = (v: unknown) => (typeof v === "string" ? v : "");
const liste = (v: unknown) => (Array.isArray(v) ? v : ((v as { items?: unknown[] } | null)?.items ?? [])) as Brut[];
const dateHeure = (v: unknown) => (texte(v) ? new Date(texte(v)).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" }) : "");

const NIVEAU: Record<string, string> = { low: "Faible", moderate: "Modéré", high: "Élevé", critical: "Critique" };
const CAUSE_SIGNAL: Record<string, string> = {
  incident: "Incident rattaché",
  kri: "Indicateur (KRI) au rouge",
  "kri-red": "Indicateur (KRI) au rouge",
  control: "Contrôle défaillant",
  deficiency: "Déficience de contrôle",
  appetite: "Dépassement d’appétence",
  regulatory: "Évolution réglementaire",
};

export type CotationEnAttente = { id: string; seq: number; inherent: string; residuel: string; justification: string; auteur: string; le: string; moi: boolean };
export type SignalRisque = { id: string; cause: string; detail: string; le: string };
export type LienRisque = { id: string; type: string; cible: string; titre: string; detail: string; le: string };

export type ComplementsFiche = {
  riskId: string;
  reference: string;
  statut: RiskView["status"];
  statutLibelle: string;
  /** Valeurs actuelles, pour le formulaire de modification. */
  valeurs: { title: string; cause: string; event: string; consequence: string; categoryCode: string; processId: string; ownerId: string };
  options: {
    categories: { value: string; label: string }[];
    processus: { value: string; label: string }[];
    proprietaires: { value: string; label: string }[];
    obligations: { value: string; label: string }[];
  };
  enAttente: CotationEnAttente | null;
  /** Cotations proposées par une migration de méthode, à confirmer. */
  proposees: { id: string; inherent: string; residuel: string; le: string; critique: boolean }[];
  /** Cotation officielle portant un montant (reconvertible). */
  montantOfficiel: { id: string; montant: string; reconversion: string } | null;
  signaux: SignalRisque[];
  liens: LienRisque[];
  appetence: { libelle: string; statut: string; seuil: string; depassement: boolean };
  peut: { ecrire: boolean; valider: boolean };
};

export async function getComplementsFiche(id: string): Promise<ComplementsFiche> {
  const [moi, risque, cotations, signaux, liens, appetence, categories, processus, utilisateurs, obligations] = await Promise.all([
    getIdentiteConnectee(),
    api("GET /risks/{id}", { params: { id } }) as Promise<RiskView & Brut>,
    (api("GET /risks/{id}/assessments", { params: { id } }) as Promise<unknown>).then(liste).catch(() => [] as Brut[]),
    (api("GET /risks/{id}/signals", { params: { id } }) as Promise<unknown>).then(liste).catch(() => [] as Brut[]),
    (api("GET /risks/{id}/links", { params: { id } }) as Promise<unknown>).then(liste).catch(() => [] as Brut[]),
    (api("GET /risks/{id}/appetite", { params: { id } }) as Promise<unknown>).catch(() => null) as Promise<Brut | null>,
    (api("GET /risks/categories") as Promise<unknown>).catch(() => null) as Promise<Brut | null>,
    (api("GET /risks/processes") as Promise<unknown>).then(liste).catch(() => [] as Brut[]),
    api("GET /users").catch(() => [] as UserView[]),
    (api("GET /regulatory/obligations") as Promise<unknown>).catch(() => null) as Promise<Brut | null>,
  ]);
  const nom = (uid: unknown) => utilisateurs.find((u) => u._id === texte(uid))?.name ?? "–";
  const moiId = utilisateurs.find((u) => u.email === moi.email)?._id ?? "";
  const listeObligations = (Array.isArray(obligations?.obligations) ? obligations.obligations : []) as Brut[];
  const titreObligation = (cle: string) => {
    const o = listeObligations.find((x) => texte(x.key) === cle);
    return o ? `${texte(o.article)} · ${texte(o.title)}` : cle;
  };
  const couple = (c: unknown) => {
    const x = (c ?? {}) as Brut;
    return `${x.likelihood}×${x.impact} ${NIVEAU[texte(x.level)] ?? ""}`.trim();
  };
  const attente = cotations.find((c) => c.status === "pending");
  const officielle = cotations.find((c) => c.official === true && c.amount !== null && c.amount !== undefined);
  const montant = (v: unknown) => {
    const a = (v ?? null) as Brut | number | null;
    if (typeof a === "number") return a.toLocaleString("fr-FR");
    if (a && typeof a.value === "number") return `${a.value.toLocaleString("fr-FR")} ${texte(a.currency)}`.trim();
    return "";
  };
  const seuil = (appetence?.threshold ?? null) as Brut | number | null;

  return {
    riskId: id,
    reference: risque.reference,
    statut: risque.status,
    statutLibelle: STATUTS_RISQUE[risque.status]?.libelle ?? risque.status,
    valeurs: {
      title: risque.title,
      cause: risque.cause ?? "",
      event: risque.event ?? "",
      consequence: risque.consequence ?? "",
      categoryCode: risque.categoryCode ?? "",
      processId: risque.processId ?? "",
      ownerId: risque.ownerId ?? "",
    },
    options: {
      categories: (Array.isArray(categories?.categories) ? (categories.categories as Brut[]) : [])
        .filter((c) => c.selectable !== false && c.status !== "disabled" && c.status !== "inactive")
        .map((c) => ({ value: texte(c.code), label: texte(c.label) || texte(c.code) })),
      processus: processus.filter((p) => p.active !== false).map((p) => ({ value: texte(p._id ?? p.id), label: texte(p.name ?? p.label) })),
      proprietaires: utilisateurs.filter((u) => u.status === "active").map((u) => ({ value: u._id, label: u.name })),
      obligations: listeObligations
        .filter((o) => !liens.some((l) => texte(l.targetId) === texte(o.key)))
        .map((o) => ({ value: texte(o.key), label: `${texte(o.article)} · ${texte(o.title)} (${texte((o.pack as Brut | undefined)?.key)})` })),
    },
    enAttente: attente
      ? {
          id: texte(attente.id),
          seq: Number(attente.seq) || 0,
          inherent: couple(attente.inherent),
          residuel: couple(attente.residual),
          justification: texte(attente.justification),
          auteur: nom(attente.createdBy),
          le: dateHeure(attente.createdAt),
          moi: texte(attente.createdBy) === moiId,
        }
      : null,
    proposees: cotations
      .filter((c) => texte(c.migrationId) && c.official !== true && !["validated", "refused", "withdrawn", "superseded"].includes(texte(c.status)))
      .map((c) => ({
        id: texte(c.id ?? c._id),
        inherent: couple(c.inherent),
        residuel: couple(c.residual),
        le: dateHeure(c.createdAt),
        critique: texte((c.inherent as Brut | undefined)?.level) === "critical" || texte((c.residual as Brut | undefined)?.level) === "critical",
      })),
    montantOfficiel: officielle ? { id: texte(officielle.id ?? officielle._id), montant: montant(officielle.amount), reconversion: texte(officielle.restateReason) } : null,
    signaux: signaux
      .filter((s) => s.status === "open")
      .map((s) => {
        const d = (s.detail ?? {}) as Brut;
        return {
          id: texte(s.id ?? s._id),
          cause: CAUSE_SIGNAL[texte(s.cause)] ?? texte(s.cause),
          detail: texte(d.reference) || texte(d.label) || texte(d.message),
          le: dateHeure(s.createdAt),
        };
      }),
    liens: liens
      .filter((l) => !l.removedAt && l.status !== "removed")
      .map((l) => ({
        id: texte(l.id ?? l._id),
        type: l.targetType === "control" ? "Contrôle" : "Obligation",
        cible: texte(l.targetId),
        titre: l.targetType === "obligation" ? titreObligation(texte(l.targetId)) : texte(l.targetTitle) || texte(l.targetId),
        detail: texte((l.target as Brut | undefined)?.title),
        le: dateHeure(l.createdAt),
      })),
    appetence: {
      libelle: texte(appetence?.label) || "Appétence non lue",
      statut: texte(appetence?.status),
      seuil: seuil === null ? "" : typeof seuil === "number" ? String(seuil) : texte((seuil as Brut).level) || JSON.stringify(seuil),
      depassement: Boolean(appetence?.breach),
    },
    peut: { ecrire: moi.permissions.includes("risks.write"), valider: moi.permissions.includes("risks.validate") },
  };
}
