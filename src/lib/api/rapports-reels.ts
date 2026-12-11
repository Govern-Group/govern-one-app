import "server-only";
import { connection } from "next/server";
import { cache } from "react";
import { api } from "@/lib/server/backend";
import type { UserView } from "@/types/api.gen";
import { SECTIONS_RAPPORT } from "@/features/rapports/libelles";
import { getOptionsCreationRisque } from "./risques-reels";

/*
 * Rapports (`/reports`, `/report-templates`, `/report-schedules`, E09-05 à E09-12).
 * Lecture tolérante : les réponses de ces routes ne sont pas typées dans l’OpenAPI.
 */

type Brut = Record<string, unknown>;
const texte = (v: unknown) => (typeof v === "string" ? v : "");
const liste = (v: unknown) => (Array.isArray(v) ? v : ((v as { items?: unknown[] } | null)?.items ?? [])) as Brut[];
const p2 = (n: number) => String(n).padStart(2, "0");

function dateFr(v: unknown) {
  const s = texte(v);
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s.split("-").reverse().join("/");
  const d = new Date(s);
  return s && !Number.isNaN(d.getTime()) ? d.toLocaleDateString("fr-FR") : "";
}

function horodatageFr(v: unknown) {
  const d = new Date(texte(v));
  return Number.isNaN(d.getTime()) ? "" : `${dateFr(v)} à ${p2(d.getHours())}:${p2(d.getMinutes())}`;
}

export type ModeleRapportReel = { cle: string; titre: string; type: string; sections: string[]; version: string };

/** Bloc de contenu d’un rapport (instantané). */
export type SectionContenu = { cle: string; titre: string; texte: string; lignes: { libelle: string; valeur: string; detail?: string }[] };

export type RapportReel = {
  id: string;
  reference: string;
  titre: string;
  modele: string;
  modeleVersion: string;
  type: string;
  /** draft, submitted, approved, frozen, returned… */
  statut: string;
  periode: string;
  entite: string;
  langue: string;
  auteur: string;
  creeLe: string;
  instantaneLe: string;
  empreinte: string;
  /** Erratum d’un rapport figé, ou traduction. */
  lien: "" | "erratum" | "traduction";
  /** Corrigé depuis par un erratum. */
  remplace: boolean;
  circuit: { libelle: string; auteur: string; date: string; commentaire: string }[];
  contenu: SectionContenu[];
};

export type PlanificationReelle = {
  id: string;
  reference: string;
  modele: string;
  entite: string;
  periodicite: string;
  heure: string;
  jour: string;
  /** Nombre de destinataires (l’API ne renvoie pas leurs adresses). */
  destinataires: number;
  /** active, paused (suspendue, motif tracé). */
  statut: string;
  motif: string;
  echecs: number;
  prochaine: string;
};

export type RapportsReels = {
  modeles: ModeleRapportReel[];
  rapports: RapportReel[];
  planifications: PlanificationReelle[];
  options: { entites: { id: string; libelle: string }[]; destinataires: { email: string; nom: string }[]; modules: string[]; indicateurs: { cle: string; libelle: string }[] };
  aujourdHui: string;
  debutMois: string;
};

const CIRCUIT: Record<string, string> = {
  generated: "Généré",
  created: "Généré",
  refreshed: "Instantané rafraîchi",
  submitted: "Soumis à validation",
  approved: "Validé",
  returned: "Renvoyé",
  rejected: "Renvoyé",
  frozen: "Figé et signé",
  erratum: "Erratum préparé",
  translation: "Traduction préparée",
  refresh: "Instantané rafraîchi",
  submit: "Soumis à validation",
  approve: "Validé",
  return: "Renvoyé",
  freeze: "Figé et signé",
};

const NIVEAUX: Record<string, string> = { critical: "Critique", high: "Élevé", medium: "Modéré", low: "Faible" };
const FEUX: Record<string, string> = { green: "Vert", amber: "Ambre", orange: "Ambre", red: "Rouge" };

/** Bloc de contenu (`blocks[].data`) : texte, indicateurs, risques ou actions en retard. */
function versSection(s: Brut, k: number): SectionContenu {
  const type = texte(s.type ?? s.key);
  const d = (s.data ?? s) as Brut;
  const indicateurs = liste(d.indicators).map((i) => ({
    libelle: texte(i.label) || texte(i.key),
    valeur: i.value == null ? "–" : `${typeof i.value === "number" && !Number.isInteger(i.value) ? i.value.toFixed(1).replace(".", ",") : String(i.value)}${texte(i.unit) === "%" ? " %" : ""}`,
    detail: [FEUX[texte(i.status)], dateFr(i.date)].filter(Boolean).join(" · "),
  }));
  const risques = liste(d.risks).map((r) => ({
    libelle: `${texte(r.reference)} · ${texte(r.title)}`,
    valeur: r.score == null ? "" : String(r.score),
    detail: NIVEAUX[texte(r.level)] ?? texte(r.level),
  }));
  const actions = liste(d.actions).map((x) => ({
    libelle: `${texte(x.reference)} · ${texte(x.title)}`,
    valeur: x.overdueDays != null ? `${String(x.overdueDays)} j de retard` : dateFr(x.dueDate),
    detail: texte(x.ownerName ?? x.owner),
  }));
  const autres = liste(d.items ?? d.rows).map((x) => ({ libelle: texte(x.label ?? x.title ?? x.reference ?? x.key), valeur: x.value == null ? "" : String(x.value), detail: "" }));
  return {
    cle: `${type || "section"}-${k}`,
    titre: texte(s.title) || SECTIONS_RAPPORT[type] || type,
    texte: texte(d.text) || (type === "actions-overdue" && d.count === 0 ? "Aucune action en retard à la date de l’instantané." : texte(d.message ?? d.notice)),
    lignes: [...indicateurs, ...risques, ...actions, ...autres],
  };
}

export const getRapportsReels = cache(async (): Promise<RapportsReels> => {
  await connection();
  const [modelesBruts, rapportsBruts, planifsBrutes, options, utilisateurs, moi, kpis] = await Promise.all([
    (api("GET /report-templates") as Promise<unknown>).then(liste).catch(() => [] as Brut[]),
    (api("GET /reports") as Promise<unknown>).then(liste).catch(() => [] as Brut[]),
    (api("GET /report-schedules") as Promise<unknown>).then(liste).catch(() => [] as Brut[]),
    getOptionsCreationRisque(),
    api("GET /users").catch(() => [] as UserView[]),
    (api("GET /users/me") as Promise<unknown>).catch(() => null),
    (api("GET /kpis") as Promise<unknown>).then(liste).catch(() => [] as Brut[]),
  ]);
  const details = await Promise.all(rapportsBruts.map((r) => (api("GET /reports/{id}", { params: { id: texte(r.id ?? r._id) } }) as Promise<unknown>).then((d) => d as Brut).catch(() => r)));
  details.sort((a, b) => texte(b.createdAt).localeCompare(texte(a.createdAt)));

  const nom = (id: string) => (id ? (utilisateurs.find((u) => u._id === id)?.name ?? "Utilisateur") : "–");
  const nomEntite = (id: string) => options.entites.find((e) => e.id === id)?.libelle ?? "–";

  const modeles: ModeleRapportReel[] = modelesBruts.map((m) => {
    const courante = (m.current ?? (Array.isArray(m.versions) ? (m.versions as Brut[]).at(-1) : null) ?? m) as Brut;
    return {
      cle: texte(m.key),
      titre: texte(m.title ?? courante.title),
      type: texte(m.kind ?? courante.kind),
      sections: (Array.isArray(courante.sections) ? courante.sections : Array.isArray(m.sections) ? m.sections : []).map((s) =>
        typeof s === "string" ? s : texte((s as Brut).type ?? (s as Brut).key),
      ),
      version: String(courante.version ?? m.version ?? ""),
    };
  });

  const rapports: RapportReel[] = details.map((r) => {
    const snapshot = (r.snapshot ?? r.content ?? {}) as Brut;
    const periode = (r.period ?? {}) as Brut;
    const sections = liste(r.blocks ?? snapshot.sections ?? r.sections);
    const historique = liste(r.history ?? r.workflow ?? r.circuit ?? r.events);
    const signature = (r.frozen ?? r.signature ?? {}) as Brut;
    return {
      id: texte(r.id ?? r._id),
      reference: texte(r.reference),
      titre: texte(r.title) || texte(r.templateKey),
      modele: modeles.find((m) => m.cle === texte(r.templateKey))?.titre ?? texte(r.templateKey),
      modeleVersion: String(r.templateVersion ?? ""),
      type: texte(r.kind),
      statut: texte(r.status) || "draft",
      periode: `${dateFr(periode.from ?? r.from)} → ${dateFr(periode.to ?? r.to)}`,
      entite: nomEntite(texte(r.entityId)),
      langue: texte(r.language).toUpperCase(),
      auteur: nom(texte(r.createdBy ?? r.author ?? r.authorId)),
      creeLe: horodatageFr(r.createdAt ?? r.generatedAt),
      instantaneLe: horodatageFr(r.dataAsOf ?? snapshot.at ?? r.refreshedAt),
      empreinte: texte(signature.sha256 ?? signature.pdfSha256 ?? signature.hash ?? r.sha256),
      lien: texte(r.erratumOf) ? "erratum" : texte(r.translationOf) ? "traduction" : "",
      remplace: !!r.supersededBy,
      circuit: historique.map((h) => {
        const action = texte(h.action ?? h.type ?? h.event ?? h.to);
        return {
          libelle: CIRCUIT[action] ?? (action || "Étape"),
          auteur: nom(texte(h.by ?? h.userId ?? h.actor)),
          date: horodatageFr(h.at ?? h.date),
          commentaire: texte(h.comment ?? h.reason),
        };
      }),
      contenu: sections.map(versSection),
    };
  });

  const maintenant = new Date();
  const modules = Array.isArray((moi as Brut | null)?.modules) ? ((moi as Brut).modules as string[]) : [];
  return {
    modeles,
    rapports,
    planifications: planifsBrutes.map((p) => {
      const regle = (p.rule ?? p) as Brut;
      const nb = typeof p.recipients === "number" ? p.recipients : Array.isArray(p.recipients) ? p.recipients.length : 0;
      return {
        id: texte(p.id ?? p._id),
        reference: texte(p.reference),
        modele: modeles.find((m) => m.cle === texte(p.templateKey))?.titre ?? texte(p.templateKey),
        entite: nomEntite(texte(p.entityId)),
        periodicite: texte(regle.periodicity),
        heure: texte(regle.time),
        jour: regle.dayOfWeek != null ? `jour ${String(regle.dayOfWeek)}` : regle.dayOfMonth != null ? (regle.dayOfMonth === 31 ? "le dernier jour" : `le ${String(regle.dayOfMonth)}`) : "",
        destinataires: nb,
        statut: texte(p.status) || "active",
        motif: texte(p.suspendedReason) || (texte(p.status) === "paused" ? texte(liste(p.history).findLast((h) => texte(h.action) === "pause")?.reason) : ""),
        echecs: typeof p.consecutiveFailures === "number" ? p.consecutiveFailures : 0,
        prochaine: horodatageFr(p.nextRunAt),
      };
    }),
    options: {
      entites: options.entites,
      destinataires: utilisateurs.filter((u) => u.status === "active").map((u) => ({ email: u.email, nom: u.name })),
      modules,
      indicateurs: kpis.filter((x) => texte(x.status) !== "retired").map((x) => ({ cle: texte(x.key), libelle: texte(x.label) || texte(x.key) })),
    },
    aujourdHui: `${maintenant.getFullYear()}-${p2(maintenant.getMonth() + 1)}-${p2(maintenant.getDate())}`,
    debutMois: `${maintenant.getFullYear()}-${p2(maintenant.getMonth() + 1)}-01`,
  };
});
