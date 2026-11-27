import "server-only";
import { connection } from "next/server";
import { api } from "@/lib/server/backend";
import type { UserView } from "@/types/api.gen";
import { taille } from "./export-reel";
import { getIdentiteConnectee } from "./session";

/*
 * Offre souscrite : Édition et modules (`/users/me`), consommation réelle (entités, comptes, stockage, packs).
 * L’API cliente n’expose ni contrat ni factures : ils restent gérés par le gestionnaire de compte.
 */

type Brut = Record<string, unknown>;

/** Modules de la plateforme, dans l’ordre de la navigation. */
const MODULES: { cle: string; libelle: string; icone: string }[] = [
  { cle: "administration", libelle: "Administration", icone: "settings" },
  { cle: "entities", libelle: "Entités & filiales", icone: "account_tree" },
  { cle: "risks", libelle: "Risques", icone: "crisis_alert" },
  { cle: "actions", libelle: "Actions", icone: "task_alt" },
  { cle: "evidence", libelle: "Preuves & documents", icone: "folder_supervised" },
  { cle: "regulatory", libelle: "Packs réglementaires", icone: "menu_book" },
  { cle: "reporting", libelle: "Rapports", icone: "summarize" },
  { cle: "governance", libelle: "Gouvernance", icone: "corporate_fare" },
  { cle: "policies", libelle: "Politiques", icone: "gavel" },
  { cle: "compliance", libelle: "Conformité", icone: "checklist" },
  { cle: "controls", libelle: "Contrôle interne", icone: "fact_check" },
  { cle: "audits", libelle: "Audit interne", icone: "policy" },
  { cle: "ethics", libelle: "Anti-corruption & alertes", icone: "shield_with_heart" },
  { cle: "relations", libelle: "Tiers", icone: "supervised_user_circle" },
  { cle: "privacy", libelle: "Vie privée", icone: "lock_person" },
  { cle: "consolidation", libelle: "Consolidation groupe", icone: "hub" },
];

export type OffreReelle = {
  edition: string;
  modules: { libelle: string; icone: string; inclus: boolean }[];
  consommation: { libelle: string; valeur: string; detail: string; icone: string }[];
};

export async function getOffreReelle(): Promise<OffreReelle> {
  await connection();
  const moi = await getIdentiteConnectee();
  const [entites, utilisateurs, stockage, packs] = await Promise.all([
    api("GET /entities").catch(() => []),
    api("GET /users").catch(() => [] as UserView[]),
    moi.permissions.includes("storage.read") ? ((api("GET /storage") as Promise<unknown>).catch(() => null) as Promise<Brut | null>) : Promise.resolve(null),
    (api("GET /regulatory/packs") as Promise<unknown>).catch(() => []),
  ]);
  const actives = entites.filter((e) => e.status === "active").length;
  const comptes = utilisateurs.filter((u) => u.status === "active").length;
  const usage = (stockage?.usage ?? {}) as Brut;
  const packsActifs = (Array.isArray(packs) ? (packs as Brut[]) : []).filter((p) => Array.isArray(p.activeFor) && p.activeFor.length > 0).length;
  // Modules connus, plus ceux de l’Édition qui n’y figureraient pas encore.
  const connus = new Set(MODULES.map((m) => m.cle));
  return {
    edition: moi.edition ?? "—",
    modules: [
      ...MODULES.map((m) => ({ libelle: m.libelle, icone: m.icone, inclus: moi.modules.includes(m.cle) })),
      ...moi.modules.filter((m) => !connus.has(m)).map((m) => ({ libelle: m, icone: "extension", inclus: true })),
    ],
    consommation: [
      { libelle: "Entités actives", valeur: String(actives), detail: "Plafond fixé par l’Édition", icone: "account_tree" },
      { libelle: "Comptes actifs", valeur: String(comptes), detail: `${utilisateurs.length - comptes} désactivé(s)`, icone: "group" },
      { libelle: "Packs activés", valeur: String(packsActifs), detail: "Sur au moins une entité", icone: "menu_book" },
      ...(stockage
        ? [
            {
              libelle: "Stockage utilisé",
              valeur: taille(typeof usage.bytes === "number" ? usage.bytes : 0),
              detail: `${typeof usage.objects === "number" ? usage.objects : 0} fichier(s)`,
              icone: "cloud",
            },
          ]
        : []),
    ],
  };
}
