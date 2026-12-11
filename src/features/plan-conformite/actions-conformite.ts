"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, ErreurApi, libelleErreur } from "@/lib/server/backend";
import { deposerFichierPreuve, TAILLE_MAX_PREUVE } from "@/lib/server/depot-preuve";
import type { ObjetLie } from "@/lib/api/plan-conformite-reel";
import { executerSpec, lecture, type SpecOperation } from "@/lib/server/operations";
import type { EtatOperation } from "@/features/risques/operation";

const v = (form: FormData, n: string) => String(form.get(n) ?? "").trim();

/**
 * Cible d’une évaluation ou d’une dérogation, au format que l’API valide réellement
 * (le Swagger décrit à tort `TargetDto`) : `{ type: "requirement" | "obligation", code, frameworkKey? }`.
 */
const cible = (form: FormData) => {
  const exigence = v(form, "requirementKey");
  return {
    target: {
      type: exigence ? "requirement" : "obligation",
      code: exigence || v(form, "obligationKey"),
      ...(v(form, "frameworkKey") ? { frameworkKey: v(form, "frameworkKey") } : {}),
    },
  };
};

const SPECS: Record<string, SpecOperation> = {
  "referentiel-archiver": {
    route: "POST /compliance/frameworks/{key}/archive",
    params: ["key"],
    corps: { reason: "s" },
    motifs: ["reason"],
    ok: "Référentiel archivé ; les évaluations passées sont conservées.",
  },
  evaluer: {
    route: "POST /compliance/assessments",
    corps: { entityId: "s", status: "s", justification: "s", evidenceIds: "l", controlIds: "l" },
    calcul: cible,
    requis: ["entityId", "status", "justification"],
    ok: "Évaluation enregistrée.",
    erreurs: { EVIDENCE_REQUIRED: "« Conforme » exige une preuve valide ou un contrôle efficace." },
  },
  "na-decider": {
    route: "POST /compliance/assessments/{id}/na-decision",
    params: ["id"],
    corps: { approve: "b", reason: "s", instance: "s" },
    ok: "Décision sur la non-applicabilité enregistrée.",
    erreurs: { SOD_VIOLATION: "Vous avez demandé cette non-applicabilité : une autre personne doit décider." },
  },
  "derogation-demander": {
    route: "POST /compliance/derogations",
    corps: { entityId: "s", reason: "s", compensatingMeasure: "s", from: "s", until: "s" },
    calcul: cible,
    requis: ["entityId", "compensatingMeasure", "from", "until"],
    motifs: ["reason"],
    ok: "Dérogation demandée : elle doit être approuvée par une autre personne.",
  },
  "derogation-decider": {
    route: "POST /compliance/derogations/{id}/decision",
    params: ["id"],
    corps: { approve: "b", reason: "s", instance: "s" },
    ok: "Décision sur la dérogation enregistrée.",
    erreurs: { SOD_VIOLATION: "Vous avez demandé cette dérogation : une autre personne doit décider." },
  },
};

/** Point d’entrée unique des opérations de Conformité (champ caché `op`). */
export async function operationConformite(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  return executerSpec(SPECS[v(form, "op")], etat, form, "/plan-conformite");
}

/** Détail et historique d’une évaluation. */
export async function lireEvaluation(id: string) {
  return lecture(async () => (await api("GET /compliance/assessments/{id}", { params: { id } } as never)) as Record<string, unknown>);
}

export type EtatTeleversement = { erreur?: string; ok?: string; deposees?: ObjetLie[] };

/**
 * Téléverse une ou plusieurs pièces comme preuves de l’entité évaluée (`POST /evidence`), depuis la fenêtre
 * « Joindre des preuves ». Rend les preuves déposées pour qu’elles soient aussitôt affichées et cochées.
 */
export async function televerserPreuves(form: FormData): Promise<EtatTeleversement> {
  const entityId = v(form, "entityId");
  const fichiers = form.getAll("fichiers").filter((f): f is File => f instanceof File && f.size > 0);
  if (!entityId) return { erreur: "Entité évaluée inconnue." };
  if (!fichiers.length) return { erreur: "Choisissez au moins un fichier." };
  const tropGros = fichiers.find((f) => f.size > TAILLE_MAX_PREUVE);
  if (tropGros) return { erreur: `« ${tropGros.name} » dépasse 25 Mo.` };
  const deposees: ObjetLie[] = [];
  let doublons = 0;
  try {
    for (const fichier of fichiers) {
      const { id, doublon } = await deposerFichierPreuve(fichier, entityId);
      if (doublon) doublons++;
      deposees.push({
        id,
        libelle: fichier.name,
        reference: "",
        genre: (/\.([a-z0-9]{2,5})$/i.exec(fichier.name)?.[1] ?? "").toUpperCase(),
        date: new Date().toISOString().slice(0, 10),
        etat: "unset",
        cle: false,
      });
    }
  } catch (e) {
    unstable_rethrow(e);
    const code = e instanceof ErreurApi ? e.code : undefined;
    const erreur = code === "FORMAT_REFUSE" ? "Format refusé : PDF, PNG, JPEG, HEIC, DOCX, XLSX, CSV ou TXT uniquement." : libelleErreur(e);
    // Les pièces déjà déposées avant l’erreur restent utilisables.
    return { erreur, deposees };
  }
  revalidatePath("/plan-conformite");
  revalidatePath("/preuves");
  const n = deposees.length;
  return { ok: `${n > 1 ? `${n} preuves téléversées` : "Preuve téléversée"}${doublons ? " (déjà présente : preuve existante réutilisée)" : ""}.`, deposees };
}

/** Ligne du rapport d’import : numéro de ligne du fichier, code, erreurs (vide si la ligne est valide). */
export type LigneImport = { ligne: number; code: string; erreurs: string[] };
export type ResultatImport = { erreur?: string; total?: number; valides?: number; rejetees?: number; rapport?: LigneImport[]; importe?: boolean; cle?: string };

/** Clé de référentiel : majuscules, chiffres et tirets (« iso 27001 » → « ISO-27001 »). */
const normaliserCle = (x: string) => x.trim().toUpperCase().replace(/[^A-Z0-9]+/g, "-").replace(/^-+|-+$/g, "");

/**
 * Import d’un référentiel CSV (`POST /compliance/frameworks/import`), tout ou rien.
 * `simulation` : contrôle ligne par ligne sans rien enregistrer (dryRun).
 * `origin` (source et droits d’usage, E06-10) est exigé à la création ; la Swagger le décrit à tort par `kind`.
 * Réponse de l’API : { total, ok, rejected, report: [{ row, code, errors }], imported, dryRun }.
 */
export async function importerReferentiel(form: FormData, simulation: boolean): Promise<ResultatImport> {
  const fichier = form.get("fichier");
  if (!(fichier instanceof File) || !fichier.size) return { erreur: "Joignez le fichier CSV du référentiel." };
  const key = normaliserCle(v(form, "key"));
  if (!key || !v(form, "label") || !v(form, "title") || !v(form, "publisher")) return { erreur: "Renseignez la clé, la version, l’intitulé et l’éditeur." };
  if (v(form, "originSource") && !v(form, "originAttribution")) return { erreur: "Indiquez la mention d’attribution de la source." };
  const origine = v(form, "originSource")
    ? { origin: { source: v(form, "originSource"), license: v(form, "originLicense"), restitution: v(form, "originRestitution"), attribution: v(form, "originAttribution") } }
    : {};
  const body = {
    key,
    label: v(form, "label"),
    ...(v(form, "title") ? { title: v(form, "title") } : {}),
    ...(v(form, "publisher") ? { publisher: v(form, "publisher") } : {}),
    csv: await fichier.text(),
    dryRun: simulation,
    ...origine,
  };
  try {
    const o = ((await api("POST /compliance/frameworks/import", { body } as never)) ?? {}) as Record<string, unknown>;
    const n = (x: unknown) => (typeof x === "number" ? x : 0);
    const rapport = (Array.isArray(o.report) ? (o.report as Record<string, unknown>[]) : []).map((l) => ({
      ligne: n(l.row),
      code: typeof l.code === "string" ? l.code : "",
      erreurs: Array.isArray(l.errors) ? l.errors.map(String) : [],
    }));
    if (!simulation) {
      revalidatePath("/plan-conformite", "layout");
    }
    return { total: n(o.total), valides: n(o.ok), rejetees: n(o.rejected), rapport, importe: o.imported === true, cle: key };
  } catch (e) {
    unstable_rethrow(e);
    return { erreur: libelleErreur(e) };
  }
}
