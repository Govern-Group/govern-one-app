import "server-only";
import { cache } from "react";
import { api } from "@/lib/server/backend";
import type { EntityView, RoleView, UserView } from "@/types/api.gen";
import type { Devise, Entite, EntitesGroupe, PackEntite } from "@/types/administration-entites";
import type { FilialeId } from "@/types/commun";
import { getLangueRequete, getTRequete } from "@/i18n/serveur";
import { LOCALES } from "@/i18n/langues";

/*
 * Entités de l'organisation lues dans l'API (`/entities`).
 * L'API décrit l'arbre, la juridiction (ISO), la devise et le fuseau ; agrément, consolidation,
 * packs et paramètres avancés n'existent pas encore côté API : valeurs neutres.
 */

const UEMOA = ["BJ", "BF", "CI", "GW", "ML", "NE", "SN", "TG"];
const CEMAC = ["CM", "CF", "CG", "GA", "GQ", "TD"];

function zone(iso: string | null): { juridiction: Entite["juridiction"]; regulateur: string } {
  const code = (iso ?? "").toUpperCase();
  if (UEMOA.includes(code)) return { juridiction: "UEMOA", regulateur: `Commission Bancaire de l’UMOA (${code})` };
  if (CEMAC.includes(code)) return { juridiction: "CEMAC", regulateur: `COBAC (${code})` };
  // Autre pays : couche gestion seule (contenu universel). Le code ISO est affiché tel quel.
  return { juridiction: (code || "–") as Entite["juridiction"], regulateur: "–" };
}

export type JuridictionApi = { code: string; libelle: string; devise: string; fuseau: string };

/** Les pays couverts par le contenu réglementaire (formulaire de création). */
export async function getJuridictions(): Promise<JuridictionApi[]> {
  const brut = (await api("GET /entities/jurisdictions").catch(() => [])) as unknown;
  // Forme actuelle : { covered: [...], aainSelectable, managementOnlyRule } ; tolère un tableau nu.
  const b = brut as { covered?: unknown[]; jurisdictions?: unknown[] } | null;
  const liste = (Array.isArray(brut) ? brut : (b?.covered ?? b?.jurisdictions ?? [])) as Record<string, unknown>[];
  const texte = (v: unknown) => (typeof v === "string" ? v : "");
  return liste
    .map((j) => ({
      code: texte(j.code ?? j.iso ?? j.country).toUpperCase(),
      libelle: texte(j.name ?? j.label ?? j.nameFr ?? j.code),
      devise: texte(j.currency),
      fuseau: texte(j.timezone ?? (Array.isArray(j.timezones) ? j.timezones[0] : "")),
    }))
    .filter((j) => j.code);
}

/** Lecture unique par requête (bouton d'ajout et contenu de la page). */
export const getEntitesReelles = cache(async (): Promise<EntitesGroupe> => {
  const tr = await getTRequete();
  const locale = LOCALES[await getLangueRequete()];
  const [entites, utilisateurs, roles, packsBruts, juridictions] = await Promise.all([
    api("GET /entities"),
    api("GET /users").catch(() => [] as UserView[]),
    api("GET /roles").catch(() => [] as RoleView[]),
    (api("GET /regulatory/packs") as Promise<unknown>).catch(() => []),
    getJuridictions(),
  ]);
  type Brut = Record<string, unknown>;
  const texte = (v: unknown) => (typeof v === "string" ? v : "");
  const tableau = (v: unknown) => (Array.isArray(v) ? v : ((v as { items?: unknown[] } | null)?.items ?? [])) as Brut[];
  const horodatage = (v: unknown) => {
    const d = new Date(texte(v));
    return Number.isNaN(d.getTime()) ? "" : `${d.toLocaleDateString("fr-FR")} à ${d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}`;
  };
  const nomUtilisateur = (id: string) => (id ? (utilisateurs.find((u) => u._id === id)?.name ?? "Utilisateur") : "–");

  // Packs activés, par entité (`activeFor` du catalogue réglementaire).
  const packs = tableau(packsBruts).map((p) => ({
    id: texte(p.key),
    titre: texte(p.title) || texte(p.key),
    autorite: texte(p.jurisdiction),
    etat: (texte(p.maturity) === "beta" ? "beta" : "actif") as PackEntite["etat"],
    entites: (Array.isArray(p.activeFor) ? p.activeFor : []).map((a) => (typeof a === "string" ? a : texte((a as Brut).entityId ?? (a as Brut).id))),
  }));
  const actives = entites.filter((e) => e.status === "active").sort((a, b) => a.ancestors.length - b.ancestors.length);
  const historiques = new Map(
    await Promise.all(
      actives.map(async (e) => {
        const h = (await (api("GET /entities/{id}/history", { params: { id: e._id } }) as Promise<unknown>).catch(() => null)) as Brut | null;
        return [e._id, tableau(h?.history ?? h)] as const;
      }),
    ),
  );
  const nomEntite = (id: unknown) => entites.find((x) => x._id === id)?.name ?? "–";
  const racine = actives.find((e) => e.parentId === null);
  const adminIds = new Set(roles.filter((r) => r.key === "org-admin").map((r) => r._id));

  /** Utilisateurs dont une affectation couvre l'entité (toute l'organisation, l'entité, ou un ancêtre avec héritage). */
  const couvre = (u: UserView, e: EntityView) => u.assignments.some((a) => a.entityId === null || a.entityId === e._id || (a.inherit && e.ancestors.includes(a.entityId)));

  const versEntite = (e: EntityView): Entite => {
    const { juridiction, regulateur } = zone(e.jurisdiction);
    const membres = utilisateurs.filter((u) => couvre(u, e));
    const estRacine = e.parentId === null;
    const parent = e.parentId ? actives.find((p) => p._id === e.parentId) : undefined;
    return {
      id: e._id as FilialeId,
      parent: e.parentId ? (e.parentId as FilialeId) : undefined,
      nom: e.name,
      nomCourt: e.name,
      site: e.jurisdiction ?? "",
      juridiction,
      regulateur,
      type: estRacine ? tr("Organisation (racine)") : e.ancestors.length > 1 ? tr("Entité de {p}", { p: parent?.name ?? tr("niveau 2") }) : tr("Filiale / direction"),
      ville: "",
      agrement: "–",
      formeJuridique: "–",
      utilisateurs: membres.length,
      administrateurs: membres.filter((u) => u.assignments.some((a) => adminIds.has(a.roleId))).length,
      packs: packs.filter((p) => p.entites.includes(e._id)).map(({ id, titre, autorite, etat }) => ({ id, titre, autorite, etat })),
      responsable: { prenom: "", nom: "Non désigné", initiales: "–", fonction: "", email: "" },
      consolidation: estRacine
        ? { statut: "consolidante", libelle: "Entité racine", detail: "Organisation cliente", detention: "–" }
        : { statut: "rattache", libelle: "Rattachée", detail: tr("Sous {p}", { p: parent?.name ?? racine?.name ?? tr("la racine") }), detention: "–" },
      derniereRevue: new Date(e.updatedAt).toLocaleDateString(locale),
      archivable: !estRacine,
      api: {
        pays: e.jurisdiction ?? "",
        libellePays: juridictions.find((j) => j.code === e.jurisdiction)?.libelle ?? e.jurisdiction ?? "–",
        gestionSeule: !!e.jurisdiction && !juridictions.some((j) => j.code === e.jurisdiction),
        devise: e.currency ?? "",
        fuseau: e.timezone ?? parent?.timezone ?? racine?.timezone ?? "",
        fuseauHerite: !e.timezone,
        creeLe: horodatage(e.createdAt),
        historique: (historiques.get(e._id) ?? []).map((h) => {
          const depuis = h.fromParentId ?? h.from ?? (h.before as Brut | undefined)?.parentId;
          const vers = h.toParentId ?? h.to ?? (h.after as Brut | undefined)?.parentId;
          return {
            date: horodatage(h.at ?? h.date),
            libelle: depuis || vers ? tr("Déplacée de « {de} » vers « {vers} »", { de: nomEntite(depuis), vers: nomEntite(vers) }) : texte(h.action ?? h.type) || tr("Modification"),
            auteur: nomUtilisateur(texte(h.by ?? h.userId)),
            motif: texte(h.reason),
          };
        }),
        destinations: estRacine ? [] : actives.filter((x) => x._id !== e._id && x._id !== e.parentId && !x.ancestors.includes(e._id)).map((x) => ({ id: x._id, libelle: x.name })),
      },
      parametres: {
        fuseau: e.timezone ?? "Hérité du parent",
        devise: (e.currency ?? "XOF") as Devise,
        seuils: [],
        sso: { mode: "herite", fournisseur: "–", domaine: "–", scim: false, derniereSynchro: "–" },
        isolation: { cloisonnementStrict: false, remonteeConsolidation: true, cleDediee: false, residence: "–" },
      },
    };
  };

  const liste = actives.map(versEntite);
  return {
    entites: liste,
    totalUtilisateurs: utilisateurs.length,
    packsActifs: packs.filter((p) => p.entites.length).length,
    packsEnCours: 0,
    packs: packs.filter((p) => p.entites.length).map(({ id, titre, autorite }) => ({ id, titre, autorite })),
  };
});
