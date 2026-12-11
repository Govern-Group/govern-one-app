"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, ErreurApi, libelleErreur } from "@/lib/server/backend";
import type { EtatOperation } from "@/features/risques/operation";

/*
 * Pilotage (E09) : fiche d’un indicateur (versions, historique, courbe, enregistrements),
 * nouvelle version de formule, aperçu de recalcul, comparaison d’instantanés,
 * vue personnalisée du tableau de bord et filtres enregistrés.
 */

type Brut = Record<string, unknown>;
const texte = (v: unknown) => (typeof v === "string" ? v : "");
const nombre = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);
const liste = (v: unknown) => (Array.isArray(v) ? v : ((v as { items?: unknown[] } | null)?.items ?? [])) as Brut[];
const champ = (form: FormData, nom: string) => String(form.get(nom) ?? "").trim();

const MESSAGES: Record<string, string> = {
  WIDGET_LIMIT: "12 indicateurs au plus dans votre vue.",
  FILTER_LIMIT: "20 filtres enregistrés au plus : supprimez-en un.",
  DATES_INVALIDES: "Dates incohérentes : la première doit précéder la seconde.",
  INDICATEUR_ABSENT: "Indicateur absent d’au moins un des deux instantanés.",
  SNAPSHOT_IMMUTABLE: "Un instantané est immuable.",
  PREVIEW_REQUIRED: "Aperçu du recalcul absent ou périmé.",
};

function echec(e: unknown, etat: EtatOperation): EtatOperation {
  unstable_rethrow(e);
  const code = e instanceof ErreurApi ? e.code : undefined;
  return { erreur: (code && MESSAGES[code]) || libelleErreur(e), envoi: etat.envoi };
}

const reussite = (etat: EtatOperation, ok: string): EtatOperation => {
  revalidatePath("/accueil");
  return { ok, envoi: (etat.envoi ?? 0) + 1 };
};

/* ------------------------------------------------------------------ */
/* Fiche d’un indicateur                                               */
/* ------------------------------------------------------------------ */

export type VersionIndicateur = { version: number; metric: string; sens: string; vert: number | null; rouge: number | null; le: string; motif: string };
export type PointIndicateur = { date: string; valeur: number | null; statut: string; version: number | null; trou: boolean };
export type DetailIndicateur = {
  erreur?: string;
  cle: string;
  libelle: string;
  unite: string;
  versions: VersionIndicateur[];
  historique: PointIndicateur[];
  courbe: PointIndicateur[];
  enregistrements: { total: number; page: number; pages: number; lignes: { reference: string; libelle: string; detail: string }[] };
};

function versionDepuis(v: Brut): VersionIndicateur {
  const s = (v.thresholds ?? {}) as Brut;
  return {
    version: Number(v.version) || 0,
    metric: texte(v.metric),
    sens: texte(v.direction),
    vert: nombre(s.green),
    rouge: nombre(s.red),
    le: texte(v.at),
    motif: texte(v.reason),
  };
}

const point = (p: Brut): PointIndicateur => ({
  date: texte(p.date),
  valeur: nombre(p.value),
  statut: texte(p.status),
  version: nombre(p.version),
  trou: p.gap === true,
});

/** Un enregistrement du détail d’un indicateur, quel que soit son module (action, risque, preuve…). */
function ligneDrill(r: Brut) {
  const reference = texte(r.reference ?? r.ref ?? r.code ?? r.id ?? r._id);
  const libelle = texte(r.title ?? r.label ?? r.name ?? r.filename) || reference;
  const detail = [texte(r.status), texte(r.dueDate ?? r.dueAt ?? r.expiresAt ?? r.date).slice(0, 10)].filter(Boolean).join(" • ");
  return { reference, libelle, detail };
}

/** Lecture à la demande (ouverture de la fiche) : versions, 90 jours d’historique, 12 mois de courbe, enregistrements. */
export async function lireDetailIndicateur(cle: string, entityId: string, page = 1): Promise<DetailIndicateur> {
  const vide: DetailIndicateur = { cle, libelle: cle, unite: "", versions: [], historique: [], courbe: [], enregistrements: { total: 0, page: 1, pages: 1, lignes: [] } };
  try {
    const depuis = new Date(Date.now() - 90 * 86_400_000).toISOString().slice(0, 10);
    const [kpi, historique, courbe, drill] = await Promise.all([
      api("GET /kpis/{key}", { params: { key: cle } }) as Promise<unknown>,
      (api("GET /kpis/{key}/history", { params: { key: cle }, query: { entityId, from: depuis } }) as Promise<unknown>).then(liste).catch(() => [] as Brut[]),
      (api("GET /kpi-snapshots/curve", { query: { key: cle, months: 12, entityId } }) as Promise<unknown>).catch(() => null),
      (api("GET /kpis/{key}/drill", { params: { key: cle }, query: { page, entityId } }) as Promise<unknown>).catch(() => null),
    ]);
    const k = (kpi ?? {}) as Brut;
    const r = ((drill as Brut | null)?.records ?? {}) as Brut;
    return {
      cle,
      libelle: texte(k.label) || cle,
      unite: texte(k.unit ?? (k.catalog as Brut | undefined)?.unit),
      versions: liste(k.versions).map(versionDepuis).reverse(),
      historique: historique.map(point).reverse(),
      courbe: liste((courbe as Brut | null)?.points).map(point),
      enregistrements: {
        total: Number(r.total) || 0,
        page: Number(r.page) || 1,
        pages: Number(r.pages) || 1,
        lignes: liste(r.items).map(ligneDrill),
      },
    };
  } catch (e) {
    unstable_rethrow(e);
    return { ...vide, erreur: libelleErreur(e) };
  }
}

/** Nouvelle version de formule (seuils, sens) : motivée, les mesures passées gardent leur version. */
export async function nouvelleVersionIndicateur(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const key = champ(form, "key");
  const reason = champ(form, "reason");
  const direction = champ(form, "direction") === "up" ? "up" : "down";
  const vert = Number(champ(form, "green").replace(",", "."));
  const rouge = Number(champ(form, "red").replace(",", "."));
  if (reason.length < 20) return { erreur: "Motif : 20 caractères au moins.", envoi: etat.envoi };
  if (!Number.isFinite(vert) || !Number.isFinite(rouge)) return { erreur: "Indiquez les seuils vert et rouge.", envoi: etat.envoi };
  if (direction === "down" ? vert > rouge : vert < rouge)
    return {
      erreur: direction === "down" ? "Plus bas est meilleur : le seuil vert doit être inférieur ou égal au rouge." : "Plus haut est meilleur : le seuil vert doit être supérieur ou égal au rouge.",
      envoi: etat.envoi,
    };
  try {
    await api("POST /kpis/{key}/versions", { params: { key }, body: { reason, direction, thresholds: { green: vert, red: rouge } } });
    return reussite(etat, "Nouvelle version enregistrée : elle s’applique aux prochaines mesures.");
  } catch (e) {
    return echec(e, etat);
  }
}

export type ApercuRecalcul = { erreur?: string; id?: string; touchees?: number; ecarts: { date: string; avant: number | null; apres: number | null }[]; expire?: string };

/** Aperçu du recalcul de l’historique (aucune série créée) ; l’approbation revient à une autre personne, avec MFA. */
export async function apercuRecalcul(cle: string): Promise<ApercuRecalcul> {
  try {
    const r = ((await api("POST /kpi-snapshots/recompute/{key}/preview", { params: { key: cle } })) ?? {}) as Brut;
    return {
      id: texte(r.id ?? r._id ?? r.previewId),
      touchees: nombre(r.affected ?? r.touched ?? r.count) ?? undefined,
      ecarts: liste(r.top ?? r.largest ?? r.deltas ?? r.differences).map((d) => ({
        date: texte(d.date),
        avant: nombre(d.before ?? d.original ?? d.old),
        apres: nombre(d.after ?? d.recomputed ?? d.new),
      })),
      expire: texte(r.expiresAt ?? r.validUntil),
    };
  } catch (e) {
    unstable_rethrow(e);
    const code = e instanceof ErreurApi ? e.code : undefined;
    return { erreur: (code && MESSAGES[code]) || libelleErreur(e), ecarts: [] };
  }
}

/** Approuver le recalcul (personne distincte, MFA récente) : une série « recalculée » est ajoutée à côté de l’originale. */
export async function approuverRecalcul(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  try {
    await api("POST /kpi-snapshots/recompute/{id}/approve", { params: { id: champ(form, "previewId") } });
    return reussite(etat, "Recalcul approuvé : la série « recalculée » est ajoutée à côté de l’originale, qui reste inchangée.");
  } catch (e) {
    return echec(e, etat);
  }
}

/* ------------------------------------------------------------------ */
/* Instantanés                                                         */
/* ------------------------------------------------------------------ */

export type Comparaison = {
  erreur?: string;
  d1?: { date: string; valeur: number | null };
  d2?: { date: string; valeur: number | null };
  ecart?: number | null;
  ecartRelatif?: number | null;
  comparable?: boolean;
  note?: string;
};

/** Valeurs d’un indicateur à deux dates, écart absolu et relatif (périmètre réel ou constant). */
export async function comparerInstantanes(cle: string, d1: string, d2: string, mode: "real" | "constant"): Promise<Comparaison> {
  if (!d1 || !d2) return { erreur: "Choisissez deux instantanés." };
  try {
    const r = ((await api("GET /kpi-snapshots/compare", { query: { key: cle, d1, d2, mode } })) ?? {}) as Brut;
    const cote = (x: unknown, date: string) => {
      const o = (x ?? {}) as Brut;
      return { date: texte(o.date) || date, valeur: nombre(o.value ?? x) };
    };
    const diff = (r.delta ?? r.difference ?? {}) as Brut;
    return {
      d1: cote(r.d1 ?? r.from ?? r.first, d1),
      d2: cote(r.d2 ?? r.to ?? r.second, d2),
      ecart: nombre(diff.absolute ?? r.absolute ?? r.delta),
      ecartRelatif: nombre(diff.relative ?? r.relative),
      comparable: r.comparable !== false,
      note: texte(r.reason ?? r.note ?? r.message),
    };
  } catch (e) {
    unstable_rethrow(e);
    const code = e instanceof ErreurApi ? e.code : undefined;
    return { erreur: (code && MESSAGES[code]) || libelleErreur(e) };
  }
}

export type ContenuInstantane = { erreur?: string; indicateurs: { cle: string; libelle: string; valeur: number | null; statut: string }[]; entites: string[] };

/** Contenu d’un instantané, filtré à votre périmètre. */
export async function lireInstantane(id: string): Promise<ContenuInstantane> {
  try {
    const r = ((await api("GET /kpi-snapshots/{id}", { params: { id } })) ?? {}) as Brut;
    return {
      entites: liste(r.entities).map((e) => texte(e.name)),
      indicateurs: liste(r.indicators ?? r.kpis).map((i) => ({ cle: texte(i.key), libelle: texte(i.label) || texte(i.key), valeur: nombre(i.value), statut: texte(i.status) })),
    };
  } catch (e) {
    unstable_rethrow(e);
    return { erreur: libelleErreur(e), indicateurs: [], entites: [] };
  }
}

/* ------------------------------------------------------------------ */
/* Vue personnalisée et filtres                                        */
/* ------------------------------------------------------------------ */

/** Enregistrer ma vue : indicateurs cochés, dans l’ordre (12 au plus), et filtre actif. */
export async function enregistrerVue(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const widgets = form.getAll("widget").map(String).filter(Boolean);
  const filtre = champ(form, "filtre");
  if (!widgets.length) return { erreur: "Gardez au moins un indicateur.", envoi: etat.envoi };
  if (widgets.length > 12) return { erreur: MESSAGES.WIDGET_LIMIT, envoi: etat.envoi };
  try {
    await api("PUT /dashboard/view", { body: { widgets, activeFilterId: (filtre || null) as never } });
    return reussite(etat, "Votre vue est enregistrée.");
  } catch (e) {
    return echec(e, etat);
  }
}

/** Revenir à la vue par défaut du rôle (les filtres enregistrés sont conservés). */
export async function reinitialiserVue(etat: EtatOperation): Promise<EtatOperation> {
  try {
    await api("POST /dashboard/view/reset");
    return reussite(etat, "Vue par défaut de votre rôle rétablie.");
  } catch (e) {
    return echec(e, etat);
  }
}

/** Enregistrer un filtre (période, partage avec un rôle). */
export async function enregistrerFiltre(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const name = champ(form, "name");
  const from = champ(form, "from");
  const to = champ(form, "to");
  const role = champ(form, "shareWithRole");
  if (name.length < 3) return { erreur: "Nom du filtre : 3 caractères au moins.", envoi: etat.envoi };
  if (from && to && from > to) return { erreur: MESSAGES.DATES_INVALIDES, envoi: etat.envoi };
  try {
    await api("POST /dashboard/filters", { body: { name, from: (from || undefined) as never, to: (to || undefined) as never, ...(role ? { shareWithRole: role as "compliance-officer" } : {}) } });
    return reussite(etat, role ? "Filtre enregistré et partagé avec le rôle choisi." : "Filtre enregistré.");
  } catch (e) {
    return echec(e, etat);
  }
}

/** Appliquer un filtre : il devient le filtre actif de ma vue (indicateurs inchangés). */
export async function appliquerFiltre(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const id = champ(form, "id");
  const widgets = form.getAll("widget").map(String).filter(Boolean);
  try {
    if (id) await api("GET /dashboard/filters/{id}", { params: { id } });
    await api("PUT /dashboard/view", { body: { widgets, activeFilterId: (id || null) as never } });
    return reussite(etat, id ? "Filtre appliqué à votre tableau de bord." : "Filtre retiré.");
  } catch (e) {
    return echec(e, etat);
  }
}

/** Supprimer un de mes filtres. */
export async function supprimerFiltre(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  try {
    await api("DELETE /dashboard/filters/{id}", { params: { id: champ(form, "id") } });
    return reussite(etat, "Filtre supprimé.");
  } catch (e) {
    return echec(e, etat);
  }
}
