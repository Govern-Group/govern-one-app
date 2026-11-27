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

export type SessionReelle = { id: string; courante: boolean; appareil: string; icone: string; ouverte: string; activite: string; expire: string; mfa: boolean };

export type ProfilReel = {
  identite: IdentiteConnectee;
  compte: CompteUtilisateur | null;
  langue: string;
  mfa: { active: boolean; activeLe: string; codesRestants: number; avant: string; enRetard: boolean };
  sessions: SessionReelle[];
  /** `null` : journal non consultable (permission `audit-log.read` absente). */
  activite: { date: string; libelle: string; detail: string; refuse: boolean }[] | null;
  indicateurs: { libelle: string; valeur: string; href: string }[];
};

/** Appareil lisible à partir de l’User-Agent (navigateur et système). */
function appareil(ua: string): { libelle: string; icone: string } {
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
  return { libelle: `${navigateur} sur ${systeme}`, icone: mobile ? "smartphone" : /iPad|Tablet/.test(ua) ? "tablet" : "computer" };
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
};

function libelleEvenement(e: Brut): { libelle: string; detail: string } {
  const action = texte(e.action);
  const cible = (e.target ?? {}) as Brut;
  const verbe = (action.split(".").at(-1) ?? action).toLowerCase().replace(/-/g, "_");
  const objet = OBJETS[texte(cible.type)] ?? (texte(cible.type) || action.split(".")[0]);
  const acte = VERBES[verbe] ?? verbe.replace(/[-_]/g, " ");
  return {
    libelle: `${objet.charAt(0).toUpperCase()}${objet.slice(1)} — ${acte}`,
    detail: [texte(cible.reference), texte(e.reason)].filter(Boolean).join(" · "),
  };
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
