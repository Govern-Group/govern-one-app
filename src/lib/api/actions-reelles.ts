import "server-only";
import { connection } from "next/server";
import { api } from "@/lib/server/backend";
import type { UserView } from "@/types/api.gen";
import type { ActionOperationnelle, EchangeAction, PreuveJointe, MesActions, NatureObjet, OngletFile, PrioriteFile, SuiviFile, TonEcheance } from "@/types/actions";
import { getOptionsCreationRisque, getRisquesReels } from "./risques-reels";
import { getTRequete } from "@/i18n/serveur";
import type { Traducteur } from "@/i18n/langues";

/*
 * « Mes actions » (`/actions/me`, E07) : file personnelle du plan d’actions transverse.
 * Lecture tolérante : les réponses de ces routes ne sont pas typées dans l’OpenAPI.
 */

type Brut = Record<string, unknown>;
const texte = (v: unknown) => (typeof v === "string" ? v : "");
const num = (v: unknown) => (typeof v === "number" ? v : 0);
const liste = (v: unknown) => (Array.isArray(v) ? v : ((v as { items?: unknown[] } | null)?.items ?? [])) as Brut[];
const JOUR = 86_400_000;

const p2 = (n: number) => String(n).padStart(2, "0");
const jjmmaaaa = (d: Date) => `${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()}`;
function dateFr(v: unknown) {
  const s = texte(v);
  if (!s) return "";
  const d = /^\d{4}-\d{2}-\d{2}$/.test(s) ? new Date(`${s}T00:00:00`) : new Date(s);
  return Number.isNaN(d.getTime()) ? "" : jjmmaaaa(d);
}
function horodatageFr(v: unknown) {
  const d = new Date(texte(v));
  return Number.isNaN(d.getTime()) ? "" : `${jjmmaaaa(d)} à ${p2(d.getHours())}:${p2(d.getMinutes())}`;
}
const initiales = (nom: string) =>
  nom
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((m) => m[0]?.toUpperCase())
    .join("") || "?";

const PRIORITE: Record<string, PrioriteFile> = { critical: "critique", high: "haute", medium: "moyenne", low: "basse" };

export const STATUTS_ACTION: Record<string, string> = {
  draft: "Brouillon",
  open: "Ouverte",
  "in-progress": "En cours",
  blocked: "Bloquée",
  "pending-validation": "Clôture à viser",
  closing: "Clôture à viser",
  "closure-requested": "Clôture à viser",
  closed: "Clôturée",
  done: "Clôturée",
  validated: "Clôturée",
  cancelled: "Annulée",
};
const TERMINE = new Set(["closed", "done", "validated", "cancelled"]);
const A_VISER = new Set(["pending-validation", "closing", "closure-requested"]);

/** Description : texte simple ou bloc riche `{ text }`. */
function description(v: unknown) {
  if (typeof v === "string") return v;
  const o = (v ?? {}) as Brut;
  return texte(o.text ?? o.plain ?? o.markdown);
}

function objetRattache(origine: Brut, nomRisque: (id: string) => { reference: string; libelle: string } | null) {
  const type = texte(origine.type);
  const id = texte(origine.id);
  if (type === "risk" || type === "risk-plan") {
    const r = nomRisque(id);
    const ref = r?.reference ?? "Risque";
    return {
      nature: "risque" as NatureObjet,
      pictogramme: "🛡️",
      libelle: `Risque ${ref}`,
      precision: r ? `(${r.libelle})` : undefined,
      libelleDetail: r ? `${ref} · ${r.libelle}` : "Risque du registre",
      href: id ? `/risques/${id}` : "/risques",
    };
  }
  if (type === "incident") return { nature: "deficience" as NatureObjet, pictogramme: "⚠️", libelle: "Incident", libelleDetail: "Incident du registre", href: "/risques/incidents" };
  if (type === "deficiency" || type === "control")
    return { nature: "deficience" as NatureObjet, pictogramme: "⚠️", libelle: "Déficience", libelleDetail: "Déficience de contrôle", href: "/controle-interne/tests" };
  if (type === "finding" || type === "audit" || type === "recommendation")
    return { nature: "recommandation" as NatureObjet, pictogramme: "📋", libelle: "Recommandation d’audit", libelleDetail: "Recommandation d’audit", href: "/audits/recommandations" };
  if (type === "injunction") return { nature: "injonction" as NatureObjet, pictogramme: "🏛️", libelle: "Injonction", libelleDetail: "Injonction du superviseur", href: "/audits/recommandations" };
  if (type === "obligation") return { nature: "obligation" as NatureObjet, pictogramme: "⚖️", libelle: "Obligation", libelleDetail: "Obligation réglementaire", href: "/plan-conformite" };
  return { nature: "politique" as NatureObjet, pictogramme: "📌", libelle: "Action libre", libelleDetail: "Action sans objet rattaché", href: "/actions" };
}

function echeance(dueIso: string, aujourdHui: number, termine: boolean, tr: Traducteur): { libelle: string; ton: TonEcheance } {
  if (!dueIso) return { libelle: tr("Sans échéance"), ton: "normale" };
  const ecart = Math.round((new Date(`${dueIso}T00:00:00`).getTime() - aujourdHui) / JOUR);
  if (termine) return { libelle: tr("Échéance {d}", { d: dateFr(dueIso) }), ton: "normale" };
  if (ecart < 0) return { libelle: tr("Retard {n} j", { n: -ecart }), ton: "retard" };
  if (ecart === 0) return { libelle: tr("Aujourd’hui"), ton: "imminente" };
  if (ecart <= 7) return { libelle: tr("Dans {n} j", { n: ecart }), ton: "imminente" };
  if (ecart <= 30) return { libelle: tr("Dans {n} j", { n: ecart }), ton: "alerte" };
  return { libelle: tr("Dans {n} j", { n: ecart }), ton: "normale" };
}

function suivi(a: Brut, statut: string): SuiviFile {
  if (statut === "draft" || a.draft === true) return { type: "statut", libelle: "Brouillon à publier" };
  if (a.accepted === false) return { type: "statut", libelle: "À accepter" };
  if (statut === "blocked") return { type: "escalade", libelle: "Bloquée" };
  if (A_VISER.has(statut)) return { type: "preuve", libelle: "Clôture à viser" };
  if (TERMINE.has(statut)) return { type: "statut", libelle: STATUTS_ACTION[statut] ?? statut };
  return { type: "progression", libelle: `${STATUTS_ACTION[statut] ?? "En cours"} (${num(a.progress)} %)`, valeur: num(a.progress), ton: statut === "in-progress" ? "secondary" : "primary" };
}

function echanges(d: Brut, nom: (id: string) => string, tr: Traducteur): EchangeAction[] {
  const points = liste(d.updates).map((u) => ({
    t: texte(u.at ?? u.createdAt ?? u.date),
    e: {
      auteur: nom(texte(u.by ?? u.authorId ?? u.userId)),
      date: horodatageFr(u.at ?? u.createdAt ?? u.date),
      message: [texte(u.text ?? u.message), typeof u.progress === "number" ? `(${tr("{n} %", { n: u.progress })})` : ""].filter(Boolean).join(" "),
    },
  }));
  const reports = liste(d.postponements).map((r) => ({
    t: texte(r.at ?? r.createdAt),
    e: {
      auteur: nom(texte(r.by ?? r.requestedBy)),
      date: horodatageFr(r.at ?? r.createdAt),
      message: r.from
        ? tr("Échéance reportée du {de} au {a} : {motif}", { de: dateFr(r.from), a: dateFr(r.to ?? r.dueDate), motif: texte(r.reason) })
        : tr("Échéance reportée au {a} : {motif}", { a: dateFr(r.to ?? r.dueDate), motif: texte(r.reason) }),
    },
  }));
  const cloture = (d.closure ?? null) as Brut | null;
  const proposition = cloture
    ? [{ t: texte(cloture.at), e: { auteur: nom(texte(cloture.by)), date: horodatageFr(cloture.at), message: tr("Clôture proposée : {s}", { s: texte(cloture.summary) }) } }]
    : [];
  const motifs = liste(d.statusHistory)
    .filter((h) => texte(h.reason))
    .map((h) => ({
      t: texte(h.at),
      e: { auteur: nom(texte(h.by)), date: horodatageFr(h.at), message: `${tr(STATUTS_ACTION[texte(h.to)] ?? texte(h.to))} : ${texte(h.reason)}` },
    }));
  const validation = (d.validation ?? null) as Brut | null;
  const visa = validation
    ? [
        {
          t: texte(validation.at ?? validation.decidedAt),
          e: {
            auteur: nom(texte(validation.by ?? validation.validatedBy)),
            date: horodatageFr(validation.at ?? validation.decidedAt),
            message: validation.accept === false || validation.accepted === false ? tr("Clôture refusée : {m}", { m: texte(validation.reason) }) : tr("Clôture visée."),
            validateur: true,
          },
        },
      ]
    : [];
  return [...points, ...reports, ...proposition, ...motifs, ...visa].sort((x, y) => x.t.localeCompare(y.t)).map((x) => x.e);
}

const nomPreuve = (p: Brut) => texte(p.fileName ?? p.filename ?? p.name ?? p.title) || "Preuve";

function versPreuve(p: Brut): PreuveJointe {
  const nom = nomPreuve(p);
  const taille = num(p.size ?? p.sizeBytes ?? (p.file as Brut | undefined)?.size);
  const empreinte = texte(p.sha256 ?? p.hash ?? p.checksum);
  const expiree = p.expired === true || texte(p.status) === "expired";
  return {
    nom,
    icone: /.pdf$/i.test(nom) ? "picture_as_pdf" : /.(xlsx?|csv)$/i.test(nom) ? "table_chart" : /.(png|jpe?g|heic)$/i.test(nom) ? "image" : "description",
    taille: !taille ? "–" : taille < 1024 * 1024 ? `${Math.max(1, Math.round(taille / 1024))} Ko` : `${(taille / (1024 * 1024)).toFixed(1)} Mo`,
    mention: expiree ? "Expirée" : empreinte ? `SHA-256 ${empreinte.slice(0, 12)}…` : "Déposée",
    certifiee: !expiree && !!empreinte,
  };
}

export async function getMesActionsReelles(): Promise<MesActions> {
  const tr = await getTRequete();
  await connection(); // échéances relatives au jour de la requête
  const [file, utilisateurs, moi, risques] = await Promise.all([
    api("GET /actions/me") as Promise<unknown>,
    api("GET /users").catch(() => [] as UserView[]),
    api("GET /users/me").catch(() => null),
    getRisquesReels().catch(() => []),
  ]);
  const monId = (moi as { _id?: string; id?: string } | null)?._id ?? (moi as { id?: string } | null)?.id ?? "";
  const clotureesBrut = monId
    ? await Promise.all(["closed", "cancelled"].map((status) => (api("GET /actions", { query: { ownerId: monId, status } }) as Promise<unknown>).then(liste).catch(() => [] as Brut[])))
    : [];

  const f = (file ?? {}) as Brut;
  const onglets = new Map<string, { brut: Brut; onglets: Set<OngletFile>; aValider: boolean }>();
  const ranger = (items: Brut[], onglet: OngletFile, aValider = false) => {
    for (const a of items) {
      const id = texte(a.id ?? a._id);
      if (!id) continue;
      const e = onglets.get(id) ?? { brut: a, onglets: new Set<OngletFile>(), aValider: false };
      e.onglets.add(onglet);
      e.aValider ||= aValider;
      onglets.set(id, e);
    }
  };
  ranger(liste(f.toAccept), "a-faire");
  ranger(liste(f.drafts), "a-faire");
  ranger(liste(f.mine), "a-faire");
  ranger(liste(f.overdue), "en-retard");
  ranger(liste(f.toValidate), "a-valider", true);
  ranger(clotureesBrut.flat(), "cloturees");

  const ids = [...onglets.keys()];
  const [details, preuves] = await Promise.all([
    Promise.all(ids.map((id) => (api("GET /actions/{id}", { params: { id } }) as Promise<unknown>).then((d) => [id, d as Brut] as const).catch(() => [id, {} as Brut] as const))),
    Promise.all(
      ids.map((id) => (api("GET /evidence", { query: { linkedType: "action", linkedId: id } }) as Promise<unknown>).then((p) => [id, liste(p)] as const).catch(() => [id, [] as Brut[]] as const)),
    ),
  ]);
  const detailParId = new Map(details);
  const preuvesParId = new Map(preuves);

  const nom = (id: string) => (id ? (utilisateurs.find((u) => u._id === id)?.name ?? "Utilisateur") : "–");
  const nomRisque = (id: string) => {
    const r = risques.find((x) => x.id === id);
    return r ? { reference: r.reference ?? r.id, libelle: r.libelle } : null;
  };
  const maintenant = new Date();
  const aujourdHui = new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate()).getTime();

  const actions: ActionOperationnelle[] = [...onglets.values()].map(({ brut, onglets: ongletsAction, aValider }) => {
    const id = texte(brut.id ?? brut._id);
    const a = { ...brut, ...(detailParId.get(id) ?? {}) } as Brut;
    const statut = texte(a.status) || "open";
    const termine = TERMINE.has(statut);
    const due = texte(a.dueDate).slice(0, 10);
    const ech = echeance(due, aujourdHui, termine, tr);
    if (!termine && ech.ton === "retard") ongletsAction.add("en-retard");
    if (termine) {
      ongletsAction.clear();
      ongletsAction.add("cloturees");
    }
    const priorite = PRIORITE[texte(a.priority)] ?? "moyenne";
    const titre = texte(a.title) || "Action sans titre";
    const responsable = nom(texte(a.ownerId));
    const valideur = (a.validation as Brut | null)?.by ? nom(texte((a.validation as Brut).by)) : "Responsable conformité";
    const premier = liste(a.statusHistory)[0];
    return {
      id: texte(a.reference) || id,
      onglets: [...ongletsAction],
      objet: objetRattache((a.origin ?? {}) as Brut, nomRisque),
      priorite,
      titre,
      titreCourt: titre,
      echeanceLibelle: ech.libelle,
      echeance: dateFr(due) || "–",
      tonEcheance: ech.ton,
      responsable,
      suivi: suivi(a, statut),
      critique: priorite === "critique" && !termine,
      detail: {
        executant: { initiales: initiales(responsable), libelle: responsable },
        validateur: { initiales: initiales(valideur), libelle: valideur },
        description: description(a.description),
        avancement: Math.max(0, Math.min(100, num(a.progress))),
        debut: dateFr(premier?.at ?? a.createdAt) || "–",
        referentielPreuves: num(a.postponed) ? `${num(a.postponed)} report(s) d’échéance` : "Échéance initiale tenue",
        aideDepot: "PDF, DOCX, XLSX ou ZIP · joints à la proposition de clôture.",
        preuves: (preuvesParId.get(id) ?? []).map(versPreuve),
        echanges: echanges(a, nom, tr),
        hash: "",
      },
      api: {
        id,
        statut,
        statutLibelle: STATUTS_ACTION[statut] ?? statut,
        accepte: a.accepted !== false,
        brouillon: statut === "draft" || a.draft === true,
        responsable: !!monId && texte(a.ownerId) === monId,
        aValider,
        echeanceIso: due,
        reports: num(a.postponed),
        entityId: texte(a.entityId),
        preuves: (preuvesParId.get(id) ?? []).map((p) => ({ id: texte(p.id ?? p._id), nom: nomPreuve(p) })),
      },
    };
  });

  const ordre = { retard: 0, imminente: 1, alerte: 2, normale: 3 } as const;
  actions.sort((x, y) => ordre[x.tonEcheance] - ordre[y.tonEcheance] || x.echeance.split("/").reverse().join().localeCompare(y.echeance.split("/").reverse().join()));

  const actives = actions.filter((a) => !a.onglets.includes("cloturees") && !a.api?.aValider);
  const compte = (o: OngletFile) => actions.filter((a) => a.onglets.includes(o)).length;
  const cloturees = compte("cloturees");
  const imminentes = actives.filter((a) => a.tonEcheance === "imminente").length;
  const enRetard = actives.filter((a) => a.tonEcheance === "retard").length;
  const taux = actives.length + cloturees ? Math.round((cloturees / (actives.length + cloturees)) * 100) : 0;

  return {
    kpis: {
      aMaCharge: { valeur: actives.length, prioritaires: actives.filter((a) => a.priorite === "critique" || a.priorite === "haute").length },
      enAttenteVisa: { valeur: compte("a-valider"), circuit: "Visa de clôture (séparation des tâches)" },
      echeancesImminentes: { valeur: imminentes, alerte: enRetard ? tr("{n} action(s) déjà en retard", { n: enRetard }) : tr("Aucune action en retard") },
      completion: { valeur: taux, libelle: tr("{n} %", { n: taux }), variation: tr("{n} clôturée(s)", { n: cloturees }) },
    },
    compteurs: { "a-faire": compte("a-faire"), "a-valider": compte("a-valider"), "en-retard": compte("en-retard"), cloturees },
    derniereSynchro: `${p2(maintenant.getHours())}:${p2(maintenant.getMinutes())}`,
    dateReference: jjmmaaaa(maintenant),
    actions,
  };
}

export type ChoixNouvelleAction = { entites: { id: string; libelle: string }[]; responsables: { id: string; libelle: string }[]; aujourdHui: string };

/** Listes de la modale « Nouvelle action » (entités, responsables actifs). */
export async function getChoixNouvelleAction(): Promise<ChoixNouvelleAction> {
  await connection();
  const options = await getOptionsCreationRisque();
  const d = new Date();
  return { entites: options.entites, responsables: options.proprietaires, aujourdHui: `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}` };
}
