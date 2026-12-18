import "server-only";
import { unstable_rethrow } from "next/navigation";
import { api } from "@/lib/server/backend";
import type { EntityView, RoleView, UserView } from "@/types/api.gen";
import type { AnnuaireUtilisateurs, CompteUtilisateur, HabilitationModule, ReferentielsAdministration } from "@/types/administration";
import { getTRequete } from "@/i18n/serveur";

export type { ReferentielsAdministration };

/*
 * Annuaire de l'organisation lu dans l'API (`/users`, `/roles`, `/entities`).
 * L'API ne fournit ni MFA, ni dernière connexion, ni sessions des autres comptes :
 * ces colonnes affichent une valeur neutre.
 */

const MODULES: Record<string, string> = {
  risks: "Risques",
  users: "Utilisateurs",
  roles: "Rôles",
  entities: "Entités",
  evidence: "Preuves",
  actions: "Actions",
  regulatory: "Réglementaire",
  reporting: "Rapports",
  audit: "Journal d’audit",
  "audit-log": "Journal d’audit",
  settings: "Paramètres",
  storage: "Stockage",
  "support-access": "Accès du support",
  audits: "Audit interne",
  compliance: "Conformité",
  consolidation: "Consolidation",
  controls: "Contrôle interne",
  ethics: "Éthique et alertes",
  governance: "Gouvernance",
  policies: "Politiques",
  relations: "Tiers",
  kpis: "Indicateurs",
  privacy: "Vie privée",
  ai: "Govern AI",
};

/** Matrice lecture / contribution / validation / administration déduite des permissions (`module.action`). */
function habilitations(permissions: string[]): HabilitationModule[] {
  const parModule = new Map<string, Set<string>>();
  for (const p of permissions) {
    const [module, action = ""] = p.split(".");
    if (!parModule.has(module!)) parModule.set(module!, new Set());
    parModule.get(module!)!.add(action);
  }
  return [...parModule.entries()].map(([module, actions]) => {
    const a = [...actions];
    const contient = (...mots: string[]) => a.some((x) => mots.some((m) => x.includes(m)));
    return {
      module: MODULES[module] ?? module,
      droits: {
        lecture: contient("read", "view", "export"),
        contribution: contient("write", "create", "update", "submit", "upload"),
        validation: contient("validate", "approve", "sign", "review"),
        admin: contient("manage", "admin", "configure", "delete"),
      },
    };
  });
}

function decouper(nom: string) {
  const mots = nom.trim().split(/\s+/);
  return {
    prenom: mots.length > 1 ? mots.slice(0, -1).join(" ") : nom,
    nom: mots.length > 1 ? mots[mots.length - 1]! : "",
    initiales:
      mots
        .slice(0, 2)
        .map((m) => m[0]?.toUpperCase() ?? "")
        .join("") || "?",
  };
}

const dateLongue = (iso: string) => new Date(iso).toLocaleDateString("fr-FR", { month: "long", year: "numeric" });

export async function getReferentielsAdministration(): Promise<ReferentielsAdministration> {
  const [roles, entites] = await Promise.all([api("GET /roles"), api("GET /entities")]);
  return {
    roles: roles.filter((r) => r.status === "active").map((r) => ({ id: r._id, libelle: r.name, description: r.description, systeme: r.system })),
    entites: entites
      .filter((e) => e.status === "active")
      .sort((a, b) => a.ancestors.length - b.ancestors.length)
      .map((e) => ({ id: e._id, libelle: e.name, racine: e.parentId === null })),
  };
}

function versCompte(u: UserView, roles: RoleView[], entites: EntityView[], moiId: string): CompteUtilisateur {
  const role = (id: string) => roles.find((r) => r._id === id);
  const entite = (id: string | null) => (id ? (entites.find((e) => e._id === id)?.name ?? "Entité inconnue") : "Toute l’organisation");
  const premiere = u.assignments[0];
  const nomsEntites = [...new Set(u.assignments.map((a) => entite(a.entityId)))];
  const permissions = [...new Set(u.assignments.flatMap((a) => role(a.roleId)?.permissions ?? []))];
  const admin = u.assignments.some((a) => role(a.roleId)?.key === "org-admin");
  const actif = u.status === "active";
  return {
    id: u._id,
    ...decouper(u.name),
    email: u.email,
    matricule: u._id.slice(-6).toUpperCase(),
    rolePrincipal: premiere ? (role(premiere.roleId)?.name ?? "Rôle inconnu") : "Aucun rôle",
    famille: null,
    entites: nomsEntites.length ? nomsEntites.slice(0, 2) : ["Aucune affectation"],
    entitesSupplementaires: nomsEntites.length > 2 ? `+${nomsEntites.length - 2}` : undefined,
    perimetres: [],
    mfa: { methode: "totp", libelle: "Selon la politique" },
    derniereConnexion: { libelle: "–" },
    statut: actif ? { code: "actif", libelle: "Actif" } : { code: "suspendu", libelle: u.status === "suspended" ? "Suspendu" : "Désactivé" },
    avatar: !actif ? "inactif" : admin ? "primaire" : "neutre",
    api: {
      roleId: premiere?.roleId ?? "",
      entityId: premiere?.entityId ?? null,
      inherit: premiere?.inherit ?? true,
      moi: u._id === moiId,
      roleIds: u.assignments.map((a) => a.roleId),
      entityIds: u.assignments.map((a) => a.entityId),
      managerId: String((u as unknown as { managerId?: string }).managerId ?? ""),
      actif,
      // `suspendedAt` et `suspensionReason` sont typés « object » par l’OpenAPI (date et texte facultatifs).
      ...(u.status === "suspended" ? { suspension: { depuis: String(u.suspendedAt ?? u.updatedAt), motif: String(u.suspensionReason ?? "").trim() || null } } : {}),
    },
    profil: {
      badge: premiere ? (role(premiere.roleId)?.name ?? "") : "Sans rôle",
      membreDepuis: dateLongue(u.createdAt),
      creeLe: u.createdAt,
      conformite: u.assignments.length ? `${u.assignments.length} affectation${u.assignments.length > 1 ? "s" : ""}` : "Aucun droit",
      dateSod: new Date(u.updatedAt).toLocaleDateString("fr-FR"),
      perimetre: {
        entite: premiere ? entite(premiere.entityId) : "Aucune affectation",
        portee: premiere ? (premiere.entityId === null ? "Toute l’organisation" : premiere.inherit ? "Entité et entités filles" : "Entité seule") : "",
        modules: habilitations(permissions),
      },
      mandats: u.assignments.slice(1).map((a) => ({
        entite: entite(a.entityId),
        portee: role(a.roleId)?.name ?? "",
        droits: [{ libelle: a.inherit ? "Hérite aux filles" : "Entité seule", accorde: true }],
      })),
      sessions: [],
    },
  };
}

export async function getAnnuaireReel(): Promise<AnnuaireUtilisateurs> {
  const tr = await getTRequete();
  const [utilisateurs, suspendus, roles, entites, moi, referentiels] = await Promise.all([
    api("GET /users"),
    // Suspendus : réservés à `users.manage` (403 sinon) ; sans ce droit, l’onglet reste vide.
    api("GET /users", { query: { status: "suspended" } }).catch((e) => {
      unstable_rethrow(e);
      return [] as UserView[];
    }),
    api("GET /roles"),
    api("GET /entities"),
    api("GET /users/me"),
    getReferentielsAdministration(),
  ]);
  referentiels.utilisateurs = utilisateurs.filter((u) => u.status === "active").map((u) => ({ id: u._id, libelle: u.name }));
  const comptes = [...utilisateurs, ...suspendus.filter((s) => !utilisateurs.some((u) => u._id === s._id))].map((u) => versCompte(u, roles, entites, moi.id));
  // Effectif et mise en place : membres actifs seulement (les suspendus ont leur onglet).
  const membres = comptes.filter((c) => c.statut.code !== "suspendu");
  const avecRole = membres.filter((c) => c.rolePrincipal !== "Aucun rôle").length;
  return {
    totalMembres: membres.length,
    onboarding: {
      etapesFaites: Math.min(3, 1 + (membres.length > 1 ? 1 : 0) + (entites.length > 1 ? 1 : 0)),
      etapesTotal: 3,
      statut: membres.length > 1 ? "Équipe constituée" : "À démarrer",
      detail: tr("{m} membre(s), {r} avec un rôle, {e} entité(s).", { m: membres.length, r: avecRole, e: entites.length }),
      avancement: Math.round((Math.min(3, 1 + (membres.length > 1 ? 1 : 0) + (entites.length > 1 ? 1 : 0)) / 3) * 100),
    },
    comptes,
    referentiels,
    pagination: { lignesParPage: [25, 50, 100], pages: Math.max(1, Math.ceil(comptes.length / 25)) },
  };
}
