"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, appelBrut, ErreurApi, libelleErreur } from "@/lib/server/backend";
import type { EtatOperation } from "@/features/risques/operation";

/*
 * Suivi d’une obligation : risques liés (navigation inverse `/risks/linked`),
 * preuves attendues et leur état (`/evidence/expected`, US-E08-11), déclaration d’une preuve attendue.
 */

type Brut = Record<string, unknown>;
const texte = (v: unknown) => (typeof v === "string" ? v : "");
const liste = (v: unknown) => (Array.isArray(v) ? v : ((v as { items?: unknown[] } | null)?.items ?? [])) as Brut[];
const champ = (form: FormData, nom: string) => String(form.get(nom) ?? "").trim();
const dateFr = (v: unknown) => (texte(v) ? new Date(texte(v)).toLocaleDateString("fr-FR") : "");

const ETAT: Record<string, string> = { missing: "Manquante", valid: "Valide", "to-renew": "À renouveler", renew: "À renouveler", expiring: "À renouveler", expired: "Expirée" };

export type SuiviObligation = {
  erreur?: string;
  risques: { id: string; reference: string; titre: string }[];
  totalRisques: number;
  attendues: { id: string; libelle: string; frequence: string; etat: string; etatCle: string; preuve: string; echeance: string }[];
};

export async function lireSuiviObligation(cle: string): Promise<SuiviObligation> {
  try {
    const [risques, attendues] = await Promise.all([
      appelBrut("GET /risks/linked", { query: { targetType: "obligation", targetId: cle } }).then(async (r) => ({ total: Number(r.headers.get("x-total-count")), corps: (await r.json()) as unknown })),
      (api("GET /evidence/expected", { query: { targetType: "obligation", targetId: cle } }) as Promise<unknown>).then(liste),
    ]);
    const items = liste(risques.corps);
    return {
      risques: items.map((r) => ({ id: texte(r.id ?? r._id), reference: texte(r.reference), titre: texte(r.title) })),
      totalRisques: Number.isFinite(risques.total) && risques.total > 0 ? risques.total : items.length,
      attendues: attendues.map((a) => {
        const cleEtat = texte(a.state ?? a.status);
        const preuve = (a.evidence ?? a.latest ?? null) as Brut | null;
        return {
          id: texte(a.id ?? a._id),
          libelle: texte(a.label),
          frequence: texte(a.frequency),
          etat: ETAT[cleEtat] ?? (cleEtat || "–"),
          etatCle: cleEtat,
          preuve: preuve ? texte(preuve.title ?? preuve.name ?? preuve.filename ?? preuve.reference) : "",
          echeance: dateFr(a.dueDate ?? a.nextDue ?? a.expiresAt ?? preuve?.validUntil),
        };
      }),
    };
  } catch (e) {
    unstable_rethrow(e);
    return { erreur: libelleErreur(e), risques: [], totalRisques: 0, attendues: [] };
  }
}

/** Déclarer une preuve attendue pour l’obligation (libellé, fréquence de renouvellement, entité). */
export async function declarerPreuveAttendue(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const targetId = champ(form, "targetId");
  const entityId = champ(form, "entityId");
  const label = champ(form, "label");
  const frequency = champ(form, "frequency") as "once";
  if (label.length < 3) return { erreur: "Libellé : 3 caractères au moins.", envoi: etat.envoi };
  if (!entityId) return { erreur: "Choisissez l’entité.", envoi: etat.envoi };
  try {
    await api("POST /evidence/expected", { body: { targetType: "obligation", targetId, entityId, label, frequency } });
    revalidatePath("/packs");
    return { ok: "Preuve attendue déclarée : son état est suivi (manquante tant qu’aucune preuve n’est liée).", envoi: (etat.envoi ?? 0) + 1 };
  } catch (e) {
    unstable_rethrow(e);
    const code = e instanceof ErreurApi ? e.code : undefined;
    return { erreur: code === "DEJA_ATTENDUE" ? "Cette preuve est déjà attendue." : libelleErreur(e), envoi: etat.envoi };
  }
}

/** Nœud de la chaîne obligation → risques → contrôles → tests → preuves, lu de façon tolérante. */
export type NoeudChaine = { type: string; libelle: string; detail: string; enfants: NoeudChaine[] };
export type ChaineObligation = { erreur?: string; message?: string; noeuds: NoeudChaine[] };

const TYPES: Record<string, string> = {
  risks: "Risque",
  controls: "Contrôle",
  tests: "Test",
  evidence: "Preuve",
  evidences: "Preuve",
  actions: "Action",
  policies: "Politique",
  expectedEvidence: "Preuve attendue",
};

function versNoeuds(brut: unknown, type: string, profondeur = 0): NoeudChaine[] {
  if (profondeur > 6) return [];
  return liste(brut).map((x) => {
    const enfants = Object.entries(x)
      .filter(([, v]) => Array.isArray(v) && v.some((e) => e && typeof e === "object"))
      .flatMap(([k, v]) => versNoeuds(v, TYPES[k] ?? k, profondeur + 1));
    const etat = texte(x.status ?? x.state ?? x.result);
    const empreinte = texte(x.sha256 ?? x.hash);
    return {
      type,
      libelle: [texte(x.reference ?? x.key), texte(x.title ?? x.name ?? x.label)].filter(Boolean).join(" · ") || texte(x.id ?? x._id),
      detail: [etat, texte(x.version) || (typeof x.version === "number" ? `v${x.version}` : ""), empreinte && `SHA-256 ${empreinte.slice(0, 12)}…`].filter(Boolean).join(" • "),
      enfants,
    };
  });
}

/** Chaîne en vigueur à une date (fin du jour dans le fuseau de l’entité), en lecture seule. */
export async function lireChaineObligation(cle: string, date: string, entityId: string): Promise<ChaineObligation> {
  try {
    const query = { ...(date ? { date } : {}), ...(entityId ? { entityId } : {}) };
    const r = ((await api("GET /obligations/{key}/chain", { params: { key: cle }, query: query as never })) ?? {}) as Brut;
    const enfants = Object.entries(r)
      .filter(([, v]) => Array.isArray(v))
      .flatMap(([k, v]) => versNoeuds(v, TYPES[k] ?? k));
    // Racine : l’obligation dans sa version à la date ; modules hors Édition signalés.
    const ob = (r.obligation ?? null) as Brut | null;
    const absents = Object.entries((r.modules ?? {}) as Record<string, boolean>)
      .filter(([, actif]) => actif === false)
      .map(([m]) => (TYPES[m] ?? m).toLowerCase() + "s");
    const message = [
      texte(r.message ?? r.notice ?? r.warning),
      absents.length ? `Hors de votre Édition : ${absents.join(", ")}.` : "",
      texte(r.firstActivation) ? `Pack activé le ${dateFr(r.firstActivation)}.` : "",
    ]
      .filter(Boolean)
      .join(" ");
    const noeuds = ob
      ? [
          {
            type: "Obligation",
            libelle: [texte(ob.key), texte(ob.title)].filter(Boolean).join(" · "),
            detail: [ob.version ? `v${ob.version}` : "", texte(ob.sha256) && `SHA-256 ${texte(ob.sha256).slice(0, 12)}…`].filter(Boolean).join(" • "),
            enfants,
          },
        ]
      : enfants;
    return { message, noeuds };
  } catch (e) {
    unstable_rethrow(e);
    if (e instanceof ErreurApi && e.code === "OBLIGATION_NON_ACTIVEE") return { erreur: "Le pack de cette obligation n’est pas activé pour cette entité à cette date.", noeuds: [] };
    return { erreur: libelleErreur(e), noeuds: [] };
  }
}
