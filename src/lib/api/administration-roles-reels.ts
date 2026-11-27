import "server-only";
import { api } from "@/lib/server/backend";
import { modulesRbac, reglesSod } from "@/mocks/data/administration-roles";
import type { PermissionView, RoleView, UserView } from "@/types/api.gen";
import type { NiveauRisque } from "@/types/commun";
import type { Droit, IdModule, MatriceRole, PermissionCatalogue, RoleRbac, RolesPermissions } from "@/types/administration-roles";

/*
 * Rôles lus dans l'API (`/roles`, `/permissions`, `/users`).
 * La matrice de l'écran (8 domaines × 4 niveaux) est une vue agrégée des permissions fines du catalogue :
 * chaque module API est rangé dans un domaine, chaque permission dans un niveau selon son `kind`.
 * L'API ne fournit ni criticité, ni MFA par rôle, ni journal des droits, ni campagne de revue : valeurs neutres.
 */

/** Domaine de la matrice pour un module du catalogue API (inconnu : administration). */
const DOMAINE: Record<string, IdModule> = {
  regulatory: "packs",
  compliance: "packs",
  governance: "gouvernance",
  policies: "gouvernance",
  relations: "gouvernance",
  risks: "risques",
  controls: "controle-interne",
  actions: "controle-interne",
  audits: "audits",
  ethics: "anti-corruption",
  evidence: "preuves",
  storage: "preuves",
};

const NIVEAU: Record<PermissionView["kind"], Droit> = { read: "lecture", export: "lecture", write: "contribution", validate: "validation", admin: "admin" };

const domaine = (cleModule: string): IdModule => DOMAINE[cleModule] ?? "administration";

function matriceDe(permissions: string[], catalogue: PermissionCatalogue[]): MatriceRole {
  const m = Object.fromEntries(modulesRbac.map((d) => [d.id, { lecture: false, contribution: false, validation: false, admin: false }])) as MatriceRole;
  const accordees = new Set(permissions);
  for (const p of catalogue) if (accordees.has(p.cle)) m[p.domaine][p.droit] = true;
  return m;
}

function criticite(m: MatriceRole): NiveauRisque {
  if (m.administration.admin) return "critique";
  if (Object.values(m).some((d) => d.validation || d.admin)) return "eleve";
  if (Object.values(m).some((d) => d.contribution)) return "modere";
  return "faible";
}

function decouper(nom: string) {
  const mots = nom.trim().split(/\s+/);
  return {
    prenom: mots.length > 1 ? mots.slice(0, -1).join(" ") : nom,
    nom: mots.length > 1 ? mots[mots.length - 1]! : "",
    initiales:
      mots
        .slice(0, 2)
        .map((x) => x[0]?.toUpperCase() ?? "")
        .join("") || "?",
  };
}

export async function getRolesPermissionsReels(): Promise<RolesPermissions> {
  const [roles, catalogueApi, utilisateurs, entites, moi] = await Promise.all([
    api("GET /roles"),
    api("GET /permissions"),
    api("GET /users").catch(() => [] as UserView[]),
    api("GET /entities"),
    api("GET /users/me"),
  ]);

  const catalogue: PermissionCatalogue[] = catalogueApi.modules.flatMap((mod) =>
    mod.permissions.map((p) => ({ cle: p.key, libelle: p.label, domaine: domaine(mod.key), droit: NIVEAU[p.kind] ?? "lecture" })),
  );
  const actives = entites.filter((e) => e.status === "active").sort((a, b) => a.ancestors.length - b.ancestors.length);
  const nomEntite = (id: string | null) => (id === null ? "Toute l’organisation" : (actives.find((e) => e._id === id)?.name ?? "Entité archivée"));

  const versRole = (r: RoleView): RoleRbac => {
    const membres = utilisateurs.filter((u) => u.assignments.some((a) => a.roleId === r._id));
    const perimetre = [...new Set(membres.flatMap((u) => u.assignments.filter((a) => a.roleId === r._id).map((a) => nomEntite(a.entityId))))];
    const matrice = matriceDe(r.permissions, catalogue);
    return {
      id: r._id,
      code: r.key ?? "personnalise",
      libelle: r.name,
      description: r.description || "Rôle personnalisé.",
      type: r.system ? "systeme" : "personnalise",
      verrouille: r.system || undefined,
      externe: r.key === "auditor" || undefined,
      criticite: criticite(matrice),
      perimetre: perimetre.length ? perimetre : ["Non affecté"],
      membres: membres.length,
      titulaires: membres.slice(0, 3).map((u) => decouper(u.name)),
      mfa: "Selon la politique de l’organisation",
      derniereRevue: new Date(r.updatedAt).toLocaleDateString("fr-FR"),
      proprietaire: r.system ? "Govern One (rôle par défaut)" : "Administrateur de l’organisation",
      matrice,
    };
  };

  const liste = roles.filter((r) => r.status === "active").sort((a, b) => Number(b.system) - Number(a.system));
  const { prenom, nom, initiales } = decouper(moi.name);
  return {
    totalMembres: utilisateurs.length,
    membresAffectes: utilisateurs.filter((u) => u.assignments.length > 0).length,
    utilisateurCourant: { nom: `${prenom} ${nom}`.trim(), initiales },
    entites: actives.map((e) => e.name),
    modules: modulesRbac,
    roles: liste.map(versRole),
    reglesSod,
    derogations: [],
    journal: [],
    campagne: {
      libelle: "Aucune campagne de revue en cours",
      echeance: "—",
      avancement: 0,
      revus: 0,
      total: utilisateurs.length,
    },
    api: { rolesPersonnalises: catalogueApi.edition.customRoles, edition: catalogueApi.edition.name, catalogue },
  };
}
