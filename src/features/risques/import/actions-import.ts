"use server";

import { createHash } from "node:crypto";
import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, ErreurApi, libelleErreur } from "@/lib/server/backend";
import type { ConfirmImportDto } from "@/types/api.gen";

/*
 * Import du registre (CSV ou XLSX, 5 Mo, 5 000 lignes) : téléversement par fragments de 512 Ko,
 * association des colonnes, aperçu sans écriture, puis confirmation transactionnelle.
 */

type Brut = Record<string, unknown>;
const texte = (v: unknown) => (typeof v === "string" ? v : "");
const champ = (form: FormData, nom: string) => String(form.get(nom) ?? "").trim();

const TAILLE_MAX = 5 * 1024 * 1024;
const FRAGMENT = 512 * 1024;

export type ChampImport = { cle: string; libelle: string; requis: boolean };
export type LigneApercu = { ligne: number; statut: "valid" | "warning" | "error"; messages: string[]; titre: string };
export type EtatImport = {
  erreur?: string;
  ok?: string;
  envoi?: number;
  /** Fichier déjà importé dans les 7 jours : renvoyer avec `force`. */
  dejaImporte?: boolean;
  importId?: string;
  fichier?: string;
  lignes?: number;
  entetes?: string[];
  champs?: ChampImport[];
  mapping?: Record<string, string>;
  apercu?: { valides: number; avertissements: number; erreurs: number; doublons: number; lignes: LigneApercu[] };
  termine?: { crees: number; ignores: number };
};

const MESSAGES: Record<string, string> = {
  DEJA_IMPORTE: "Ce fichier a déjà été importé ces 7 derniers jours. Cochez « Importer quand même » pour le reprendre.",
  FICHIER_TROP_GROS: "Fichier trop volumineux : 5 Mo au plus.",
  FORMAT_NON_SUPPORTE: "Format non supporté : CSV ou XLSX sans macro.",
  TROP_DE_LIGNES: "Trop de lignes : 5 000 au plus par import.",
  MAPPING_INCOMPLET: "Associez une colonne à chaque champ obligatoire.",
};

function echec(e: unknown, etat: EtatImport): EtatImport {
  unstable_rethrow(e);
  const code = e instanceof ErreurApi ? e.code : undefined;
  const statut = e instanceof ErreurApi ? e.statut : 0;
  const message = (code && MESSAGES[code]) || (statut === 413 ? MESSAGES.FICHIER_TROP_GROS : statut === 415 ? MESSAGES.FORMAT_NON_SUPPORTE : libelleErreur(e));
  return { ...etat, erreur: message, dejaImporte: code === "DEJA_IMPORTE" || etat.dejaImporte, ok: undefined };
}

const liste = (v: unknown) => (Array.isArray(v) ? v : []) as unknown[];

/** Champs cibles : `fields` (chaînes ou objets) ou les clés du mapping proposé. */
function champsDepuis(r: Brut): ChampImport[] {
  const bruts = liste(r.fields ?? r.targets ?? r.targetFields);
  const champs = bruts.map((f) => {
    if (typeof f === "string") return { cle: f, libelle: f, requis: false };
    const o = f as Brut;
    return { cle: texte(o.key ?? o.field ?? o.name), libelle: texte(o.label) || texte(o.key ?? o.field ?? o.name), requis: o.required === true };
  });
  const lus = champs.filter((c) => c.cle);
  return lus.length ? lus : CHAMPS_GABARIT;
}

/** Colonnes du gabarit officiel (`GET /risks/imports/template`), l’API ne listant pas ses champs. */
const CHAMPS_GABARIT: (ChampImport & { entete: string })[] = [
  { cle: "title", libelle: "Intitulé", entete: "Intitulé", requis: true },
  { cle: "cause", libelle: "Cause", entete: "Cause", requis: true },
  { cle: "event", libelle: "Événement", entete: "Événement", requis: true },
  { cle: "consequence", libelle: "Conséquence", entete: "Conséquence", requis: true },
  { cle: "categoryCode", libelle: "Catégorie", entete: "Catégorie", requis: true },
  { cle: "entity", libelle: "Entité", entete: "Entité", requis: true },
  { cle: "process", libelle: "Processus", entete: "Processus", requis: true },
  { cle: "ownerEmail", libelle: "Propriétaire (e-mail)", entete: "Propriétaire (e-mail)", requis: true },
];

/** Association proposée : en-tête identique à celui du gabarit, ou à la clé du champ. */
function mappingPropose(entetes: string[], champs: ChampImport[]): Record<string, string> {
  const norme = (s: string) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z]/g, "");
  const m: Record<string, string> = {};
  for (const c of champs) {
    const cible = [c.cle, c.libelle, (c as { entete?: string }).entete ?? ""].map(norme);
    const h = entetes.find((x) => cible.includes(norme(x)));
    if (h) m[c.cle] = h;
  }
  return m;
}

function mappingDepuis(v: unknown): Record<string, string> {
  if (!v || typeof v !== "object") return {};
  return Object.fromEntries(Object.entries(v as Brut).filter(([, x]) => typeof x === "string") as [string, string][]);
}

/** Étape 1 : téléverser le fichier et lire ses en-têtes. */
export async function televerserImport(etat: EtatImport, form: FormData): Promise<EtatImport> {
  const fichier = form.get("fichier");
  if (!(fichier instanceof File) || fichier.size === 0) return { erreur: "Choisissez un fichier CSV ou XLSX.", envoi: etat.envoi };
  if (fichier.size > TAILLE_MAX) return { erreur: MESSAGES.FICHIER_TROP_GROS, envoi: etat.envoi };
  const octets = Buffer.from(await fichier.arrayBuffer());
  const sha256 = createHash("sha256").update(octets).digest("hex");
  try {
    const debut = (await api("POST /risks/imports", {
      body: { name: fichier.name, size: fichier.size, sha256, kind: "risks", ...(form.get("force") === "on" ? { force: true } : {}) },
    })) as Brut;
    const importId = texte(debut.id ?? debut._id ?? debut.importId);
    const taille = Number(debut.chunkSize) || FRAGMENT;
    for (let i = 0, n = 0; i < octets.length; i += taille, n++) {
      await api("PUT /risks/imports/{importId}/chunks/{index}", {
        params: { importId, index: n },
        headers: { "Content-Type": "application/octet-stream" },
        corpsBrut: octets.subarray(i, i + taille),
      });
    }
    const fin = (await api("POST /risks/imports/{importId}/complete", { params: { importId } })) as Brut;
    const entetes = liste(fin.headers ?? fin.columns).map(String);
    const champs = champsDepuis(fin).map(({ cle, libelle, requis }) => ({ cle, libelle, requis }));
    const lu = mappingDepuis(fin.mapping ?? fin.suggestedMapping ?? fin.proposedMapping);
    return {
      envoi: (etat.envoi ?? 0) + 1,
      importId,
      fichier: fichier.name,
      lignes: Number((fin.counters as Brut | undefined)?.rows ?? fin.rows) || undefined,
      entetes,
      champs,
      mapping: Object.keys(lu).length ? lu : mappingPropose(entetes, champsDepuis(fin)),
    };
  } catch (e) {
    return echec(e, { envoi: etat.envoi });
  }
}

/** Étape 2 : associer les colonnes et produire l’aperçu (aucune écriture). */
export async function apercuImport(etat: EtatImport, form: FormData): Promise<EtatImport> {
  const importId = etat.importId;
  if (!importId) return { erreur: "Téléversez d’abord un fichier.", envoi: etat.envoi };
  const mapping: Record<string, string> = {};
  for (const c of etat.champs ?? []) {
    const v = champ(form, `col-${c.cle}`);
    if (v) mapping[c.cle] = v;
  }
  const manquants = (etat.champs ?? []).filter((c) => c.requis && !mapping[c.cle]);
  if (manquants.length) return { ...etat, erreur: `Associez une colonne à : ${manquants.map((c) => c.libelle).join(", ")}.`, mapping };
  try {
    await api("PUT /risks/imports/{importId}/mapping", { params: { importId }, body: { mapping } });
    const p = (await api("POST /risks/imports/{importId}/preview", { params: { importId } })) as Brut;
    const resume = (p.summary ?? p.counts ?? p) as Brut;
    const lignes = liste(p.rows ?? p.lines ?? p.items).map((x) => {
      const l = x as Brut;
      const messages = liste(l.messages ?? l.errors ?? l.warnings).map((m) =>
        typeof m === "string" ? m : [texte((m as Brut).field), texte((m as Brut).message ?? (m as Brut).code)].filter(Boolean).join(" : "),
      );
      const statut = texte(l.status ?? l.level);
      return {
        ligne: Number(l.row ?? l.line ?? l.index) || 0,
        statut: (statut === "error" || statut === "warning" ? statut : "valid") as LigneApercu["statut"],
        messages,
        titre: texte((l.values as Brut | undefined)?.title ?? l.title),
      };
    });
    const compte = (cle: string, statut: string) => Number(resume[cle]) || lignes.filter((l) => l.statut === statut).length;
    return {
      ...etat,
      erreur: undefined,
      mapping,
      apercu: {
        valides: compte("valid", "valid"),
        avertissements: compte("warning", "warning") || Number(resume.warnings) || 0,
        erreurs: compte("error", "error") || Number(resume.errors) || 0,
        doublons: Number(resume.duplicates) || 0,
        lignes,
      },
    };
  } catch (e) {
    return echec(e, { ...etat, mapping });
  }
}

/** Étape 3 : confirmer (transactionnel) ; lignes en erreur ignorées en mode « valides seulement ». */
export async function confirmerImport(etat: EtatImport, form: FormData): Promise<EtatImport> {
  const importId = etat.importId;
  if (!importId) return { erreur: "Téléversez d’abord un fichier.", envoi: etat.envoi };
  const mode = (champ(form, "mode") || "all") as ConfirmImportDto["mode"];
  const duplicates = (champ(form, "duplicates") || "skip") as ConfirmImportDto["duplicates"];
  const justification = champ(form, "justification");
  if (duplicates === "create" && justification.length < 20) return { ...etat, erreur: "Justification des doublons : 20 caractères au moins." };
  try {
    const r = (await api("POST /risks/imports/{importId}/confirm", {
      params: { importId },
      body: { mode, duplicates, ...(duplicates === "create" ? { justification } : {}) },
    })) as Brut;
    revalidatePath("/risques", "layout");
    const crees = Number(r.created ?? r.imported ?? (r.summary as Brut | undefined)?.created) || 0;
    const ignores = Number(r.skipped ?? r.ignored ?? (r.summary as Brut | undefined)?.skipped) || 0;
    return { ...etat, erreur: undefined, termine: { crees, ignores }, ok: `${crees} risque(s) importé(s)${ignores ? `, ${ignores} ligne(s) ignorée(s)` : ""}.` };
  } catch (e) {
    return echec(e, etat);
  }
}
