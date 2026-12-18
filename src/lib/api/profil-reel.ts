import "server-only";
import { connection } from "next/server";
import { api } from "@/lib/server/backend";
import type { CompteUtilisateur } from "@/types/administration";
import { getMesActionsReelles } from "./actions-reelles";
import { getAnnuaireReel } from "./administration-reels";
import { getIdentiteConnectee, type IdentiteConnectee } from "./session";

/*
 * Profil de l’utilisateur connecté (`/users/me`, `/users/me/mfa`, `/users/me/sessions`, `/audit-logs`).
 * L’API ne permet pas (encore) de modifier ses informations ni ses préférences : lecture seule.
 */

type Brut = Record<string, unknown>;
const texte = (v: unknown) => (typeof v === "string" ? v : "");
const p2 = (n: number) => String(n).padStart(2, "0");
const horodatage = (v: unknown) => {
  const d = new Date(texte(v));
  return Number.isNaN(d.getTime()) ? "" : `${d.toLocaleDateString("fr-FR")} à ${p2(d.getHours())}:${p2(d.getMinutes())}`;
};

export type SessionReelle = { id: string; courante: boolean; appareil: string; navigateur: string; systeme: string; icone: string; ouverte: string; activite: string; expire: string; mfa: boolean };

export type ProfilReel = {
  identite: IdentiteConnectee;
  compte: CompteUtilisateur | null;
  langue: string;
  /** Date de création du compte (ISO), mise en forme selon la langue de l’interface. */
  creeLe: string;
  mfa: { active: boolean; activeLe: string; codesRestants: number; avant: string; enRetard: boolean };
  sessions: SessionReelle[];
  /** `null` : journal non consultable (permission `audit-log.read` absente). */
  activite: { date: string; libelle: string; detail: string; refuse: boolean }[] | null;
  indicateurs: { libelle: string; valeur: string; href: string }[];
  /** `null` : journal non consultable. */
  journal: JournalProfil | null;
};

/** Appareil lisible à partir de l’User-Agent (navigateur et système). */
function appareil(ua: string): { libelle: string; navigateur: string; systeme: string; icone: string } {
  const systeme = /Windows/.test(ua)
    ? "Windows"
    : /Mac OS X/.test(ua) && !/iPhone|iPad/.test(ua)
      ? "macOS"
      : /iPhone|iPad/.test(ua)
        ? "iOS"
        : /Android/.test(ua)
          ? "Android"
          : /Linux/.test(ua)
            ? "Linux"
            : "Appareil inconnu";
  const navigateur = /Claude\//.test(ua)
    ? "Application Claude"
    : /Edg\//.test(ua)
      ? "Edge"
      : /Firefox\//.test(ua)
        ? "Firefox"
        : /Chrome\//.test(ua)
          ? "Chrome"
          : /Safari\//.test(ua)
            ? "Safari"
            : "Navigateur";
  const mobile = /iPhone|Android.*Mobile/.test(ua);
  return { libelle: `${navigateur} sur ${systeme}`, navigateur, systeme, icone: mobile ? "smartphone" : /iPad|Tablet/.test(ua) ? "tablet" : "computer" };
}

const OBJETS: Record<string, string> = {
  action: "Action",
  risk: "Risque",
  evidence: "Preuve",
  report: "Rapport",
  "report-template": "Modèle de rapport",
  "report-schedule": "Planification",
  kpi: "Indicateur",
  entity: "Entité",
  user: "Utilisateur",
  role: "Rôle",
  session: "Session",
  pack: "Pack",
  "regulatory-pack": "Pack",
  obligation: "Obligation",
  incident: "Incident",
  campaign: "Campagne",
  "risk-map": "Cartographie des risques",
  "risk-method": "Méthode de cotation",
  "legal-hold": "Gel juridique",
  dashboard: "Tableau de bord",
  "governance-instance": "Instance de gouvernance",
  "decision-rule": "Règle de décision",
  "decision-category": "Catégorie de décision",
  "delegation-import": "Délégations",
  "minutes-import": "Procès-verbaux",
  "decision-import": "Décisions",
};

const VERBES: Record<string, string> = {
  created: "création",
  updated: "modification",
  deleted: "suppression",
  archived: "archivage",
  paused: "suspension",
  resumed: "reprise",
  submitted: "soumission",
  approved: "validation",
  rejected: "refus",
  returned: "renvoi",
  frozen: "gel",
  generated: "génération",
  refreshed: "rafraîchissement",
  published: "publication",
  closed: "clôture",
  cancelled: "annulation",
  activated: "activation",
  deactivated: "désactivation",
  linked: "liaison",
  uploaded: "dépôt",
  downloaded: "téléchargement",
  login: "connexion",
  logout: "déconnexion",
  revoked: "fermeture",
  revoked_all: "fermeture des autres sessions",
  measured: "mesure",
  qualified: "qualification",
  postponed: "report",
  moved: "déplacement",
  invited: "invitation",
  viewed: "consultation",
  map_viewed: "consultation",
  versioned: "nouvelle version",
  exported: "export",
  enrolled: "enrôlement",
  enabled: "activation",
  assigned: "affectation",
  add: "ajout",
  added: "ajout",
  remove: "retrait",
  removed: "retrait",
  imported: "reprise",
  drafted: "rédaction",
  settings_changed: "modification des réglages",
  category_created: "création de catégorie",
  guest_invited: "invitation d’un invité",
};

function libelleEvenement(e: Brut): { libelle: string; detail: string } {
  const action = texte(e.action);
  const cible = (e.target ?? {}) as Brut;
  const verbe = (action.split(".").at(-1) ?? action).toLowerCase().replace(/-/g, "_");
  const objet = OBJETS[texte(cible.type)] ?? (texte(cible.type) || action.split(".")[0]);
  const acte = VERBES[verbe] ?? verbe.replace(/[-_]/g, " ");
  return {
    libelle: `${objet.charAt(0).toUpperCase()}${objet.slice(1)} · ${acte}`,
    detail: [texte(cible.reference), texte(e.reason)].filter(Boolean).join(" · "),
  };
}

export type CategorieJournal = "consultation" | "modification" | "securite" | "administration" | "refus";

/** Opération du journal, libellée pour un humain ; les consultations consécutives identiques sont regroupées. */
export type OperationJournal = {
  /** Phrase traduisible (« Accès refusé ») ou acte seul (« Consultation »), complété par `objet`. */
  titre: string;
  objet?: string;
  detail: string;
  categorie: CategorieJournal;
  /** Heure, ou plage « 11:44 – 11:47 » pour un regroupement. */
  heure: string;
  /** Nombre d’opérations regroupées (1 si seule). */
  nombre: number;
  /** Début de l’empreinte de chaînage (hash SHA-256 de l’entrée). */
  empreinte: string;
};
export type JourJournal = { cle: string; titre: string; date: string; operations: OperationJournal[] };
export type JournalProfil = {
  jours: JourJournal[];
  /** Nombre d’opérations sur les 7 derniers jours, par catégorie. */
  semaine: Record<CategorieJournal, number> & { total: number };
  /** Continuité des empreintes sur les entrées lues (chaque entrée pointe vers la précédente). */
  chaine: { continue: boolean; entrees: number };
};

const OBJETS_ADMIN = new Set(["user", "role", "entity", "settings", "storage", "support-access", "organization", "tenant"]);
const CONSULTATIONS = new Set(["viewed", "map_viewed", "exported", "downloaded"]);

/** Libellé humain d’une entrée : cas parlants d’abord, sinon « Acte — objet ». */
function decrireEntree(e: Brut): { titre: string; objet?: string; detail: string; categorie: CategorieJournal } {
  const action = texte(e.action).toLowerCase();
  const cible = (e.target ?? {}) as Brut;
  const verbe = (action.split(".").at(-1) ?? action).replace(/-/g, "_");
  const type = texte(cible.type);
  const objet = OBJETS[type] ?? (type || action.split(".")[0] || "Opération");
  const reference = texte(cible.reference);
  const motif = texte(e.reason);
  const detail = [reference, motif].filter(Boolean).join(" · ");
  if (texte(e.outcome) === "denied") return { titre: "Accès refusé", detail: motif || reference || objet, categorie: "refus" };
  if (/mfa/.test(action)) {
    if (/reset/.test(verbe)) return { titre: "Double authentification réinitialisée", detail: motif || "", categorie: "securite" };
    if (/disable/.test(verbe)) return { titre: "Double authentification désactivée", detail, categorie: "securite" };
    return { titre: "Double authentification activée", detail, categorie: "securite" };
  }
  if (verbe === "revoked_all") return { titre: "Autres sessions fermées", detail: motif || "", categorie: "securite" };
  if (verbe === "revoked") return { titre: "Session fermée", detail, categorie: "securite" };
  if (verbe === "login") return { titre: "Connexion", detail, categorie: "securite" };
  if (verbe === "logout") return { titre: "Déconnexion", detail, categorie: "securite" };
  if (verbe === "granted") return { titre: "Droits accordés", detail: detail || objet, categorie: "administration" };
  const acte = VERBES[verbe] ?? verbe.replace(/_/g, " ");
  const titre = `${acte.charAt(0).toUpperCase()}${acte.slice(1)}`;
  const categorie: CategorieJournal = CONSULTATIONS.has(verbe) ? "consultation" : OBJETS_ADMIN.has(type) ? "administration" : "modification";
  return { titre, objet, detail, categorie };
}

const JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const cleJour = (d: Date) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;

/** Journal personnel : opérations de l’utilisateur regroupées par jour, résumé sur 7 jours et continuité de la chaîne. */
function construireJournal(entrees: Brut[], userId: string): JournalProfil {
  const parSeq = [...entrees].sort((a, b) => Number(a.seq) - Number(b.seq));
  const continue_ = parSeq.every((e, k) => k === 0 || Number(e.seq) !== Number(parSeq[k - 1].seq) + 1 || texte(e.prevHash) === texte(parSeq[k - 1].hash));
  const miennes = entrees.filter((e) => texte((e.actor as Brut | null)?.userId) === userId);
  const maintenant = new Date();
  const aujourdhui = cleJour(maintenant);
  const hier = cleJour(new Date(maintenant.getTime() - 86_400_000));
  const limite = maintenant.getTime() - 7 * 86_400_000;
  const semaine = { consultation: 0, modification: 0, securite: 0, administration: 0, refus: 0, total: 0 };
  const jours: JourJournal[] = [];
  for (const e of miennes) {
    const d = new Date(texte(e.at));
    if (Number.isNaN(d.getTime())) continue;
    const { titre, objet, detail, categorie } = decrireEntree(e);
    if (d.getTime() >= limite) {
      semaine[categorie] += 1;
      semaine.total += 1;
    }
    const cle = cleJour(d);
    let jour = jours.at(-1);
    if (!jour || jour.cle !== cle)
      jours.push(
        (jour = {
          cle,
          titre: cle === aujourdhui ? "Aujourd’hui" : cle === hier ? "Hier" : `${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()}`,
          date: `${JOURS[d.getDay()]} ${d.getDate() === 1 ? "1er" : d.getDate()} ${MOIS[d.getMonth()]}`,
          operations: [],
        }),
      );
    const heure = `${p2(d.getHours())}:${p2(d.getMinutes())}`;
    const precedente = jour.operations.at(-1);
    // Entrées triées de la plus récente à la plus ancienne : on étend la plage vers le passé.
    if (precedente && categorie === "consultation" && precedente.categorie === "consultation" && precedente.titre === titre && precedente.objet === objet && precedente.detail === detail) {
      precedente.nombre += 1;
      precedente.heure = `${heure} – ${precedente.heure.split(" – ").at(-1)}`;
    } else jour.operations.push({ titre, objet, detail, categorie, heure, nombre: 1, empreinte: texte(e.hash).slice(0, 8) });
  }
  return { jours, semaine, chaine: { continue: continue_, entrees: parSeq.length } };
}

export async function getProfilReel(): Promise<ProfilReel> {
  await connection();
  const [identite, annuaire, moi, mfa, sessions, journal, actions] = await Promise.all([
    getIdentiteConnectee(),
    getAnnuaireReel().catch(() => null),
    api("GET /users/me") as Promise<unknown>,
    (api("GET /users/me/mfa") as Promise<unknown>).catch(() => null),
    (api("GET /users/me/sessions") as Promise<unknown>).catch(() => []),
    (api("GET /audit-logs", { query: { limit: 100 } }) as Promise<unknown>).catch(() => null),
    getMesActionsReelles().catch(() => null),
  ]);
  const m = (mfa ?? {}) as Brut;
  const userId = texte((moi as Brut).id);
  const avant = new Date(texte(m.enrollBefore));

  return {
    identite,
    compte: annuaire?.comptes.find((c) => c.api?.moi) ?? null,
    creeLe: texte((moi as Brut).createdAt),
    langue: texte((moi as Brut).language) === "en" ? "Anglais" : "Français",
    mfa: {
      active: m.enabled === true,
      activeLe: horodatage(m.enabledAt),
      codesRestants: typeof m.recoveryCodesLeft === "number" ? m.recoveryCodesLeft : 0,
      avant: horodatage(m.enrollBefore),
      enRetard: !Number.isNaN(avant.getTime()) && avant.getTime() < Date.now(),
    },
    sessions: (Array.isArray(sessions) ? (sessions as Brut[]) : []).map((s) => {
      const a = appareil(texte(s.userAgent));
      return {
        id: texte(s.id),
        courante: s.current === true,
        appareil: a.libelle,
        navigateur: a.navigateur,
        systeme: a.systeme,
        icone: a.icone,
        ouverte: horodatage(s.createdAt),
        activite: horodatage(s.lastSeenAt),
        expire: horodatage(s.expiresAt),
        mfa: s.mfaVerified === true,
      };
    }),
    activite: Array.isArray(journal)
      ? (journal as Brut[])
          .filter((e) => texte((e.actor as Brut | null)?.userId) === userId)
          .slice(0, 8)
          .map((e) => ({ date: horodatage(e.at), ...libelleEvenement(e), refuse: texte(e.outcome) === "denied" }))
      : null,
    journal: Array.isArray(journal) ? construireJournal(journal as Brut[], userId) : null,
    indicateurs: actions
      ? [
          { libelle: "Actions à ma charge", valeur: String(actions.kpis.aMaCharge.valeur), href: "/actions" },
          { libelle: "Clôtures à viser", valeur: String(actions.kpis.enAttenteVisa.valeur), href: "/actions" },
          { libelle: "Échéances imminentes", valeur: String(actions.kpis.echeancesImminentes.valeur), href: "/actions" },
          { libelle: "Taux de complétion", valeur: `${actions.kpis.completion.valeur} %`, href: "/actions" },
        ]
      : [],
  };
}
