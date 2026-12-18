/*
 * Ce que la recherche globale propose en plus des objets : les pages de l’espace client
 * (modules de la barre latérale et leurs onglets) et les actions rapides de création.
 * `cle` est le module de l’offre qui ouvre la page (`/users/me` → `modules`) ; sans clé, la page est toujours proposée.
 */

export type PageIndexee = {
  href: string;
  /** Libellé de l’onglet ou de la page. */
  libelle: string;
  /** Module de la barre latérale ; égal au libellé pour une page sans onglet. */
  module: string;
  icone: string;
  cle?: string;
  /** Autres mots qui mènent à la page. */
  mots?: string;
};

export type ActionRapide = {
  libelle: string;
  module: string;
  icone: string;
  href: string;
  cle?: string;
};

const onglets = (
  module: string,
  icone: string,
  cle: string | undefined,
  liste: [string, string, string?][],
): PageIndexee[] =>
  liste.map(([href, libelle, mots]) => ({
    href,
    libelle,
    module,
    icone,
    cle,
    mots,
  }));

export const PAGES_INDEXEES: PageIndexee[] = [
  {
    href: "/accueil",
    libelle: "Accueil",
    module: "Accueil",
    icone: "space_dashboard",
    mots: "tableau de bord",
  },
  {
    href: "/packs",
    libelle: "Packs réglementaires",
    module: "Packs réglementaires",
    icone: "menu_book",
    cle: "regulatory",
    mots: "obligations référentiels",
  },
  ...onglets("Plan de conformité", "checklist", undefined, [
    ["/plan-conformite", "Programme de conformité", "conformité référentiels synthèse"],
    ["/plan-conformite/exigences", "Exigences", "évaluation statut justification"],
    ["/plan-conformite/derogations", "Dérogations", "mesure compensatoire exception"],
  ]),
  ...onglets("Gouvernance", "corporate_fare", "governance", [
    ["/gouvernance/instances", "Instances et mandats", "conseil comités"],
    ["/gouvernance/reunions", "Séances et procès-verbaux", "réunions pv"],
    ["/gouvernance/decisions", "Registre des décisions"],
    ["/gouvernance/delegations", "Délégations", "pouvoirs"],
    ["/gouvernance/politiques", "Politiques", "procédures"],
  ]),
  ...onglets("Risques", "crisis_alert", "risks", [
    ["/risques", "Registre des risques"],
    ["/risques/cartographie", "Cartographie", "heatmap"],
    ["/risques/kri", "Indicateurs KRI"],
    ["/risques/incidents", "Incidents & Pertes"],
    ["/risques/plans", "Plans de traitement"],
    ["/risques/campagnes", "Campagnes de revue"],
    ["/risques/methode", "Méthode d’évaluation"],
    ["/risques/scenarios", "Scénarios"],
  ]),
  ...onglets("Contrôle interne", "fact_check", "controls", [
    ["/controle-interne/bibliotheque", "Bibliothèque des contrôles"],
    ["/controle-interne/recommandations", "Contrôles recommandés"],
    ["/controle-interne/matrice", "Matrice risques-contrôles", "rcm"],
    ["/controle-interne/tests", "Tests de contrôle"],
    ["/controle-interne/deficiences", "Déficiences"],
  ]),
  ...onglets("Conformité & audits", "policy", "audits", [
    ["/audits/programme", "Programme d’audit"],
    ["/audits/missions", "Missions d’audit"],
    ["/audits/constats", "Constats d’audit"],
    ["/audits/recommandations", "Recommandations d’audit"],
    ["/audits/audite", "Mon espace audité"],
  ]),
  ...onglets("Anti-corruption", "shield_with_heart", "ethics", [
    ["/anti-corruption/declarations", "Cadeaux et invitations"],
    ["/anti-corruption/conflits", "Conflits d’intérêts"],
    ["/anti-corruption/signalements", "Signalements", "alerte lanceur"],
    ["/anti-corruption/dispositif", "Dispositif anti-corruption"],
  ]),
  ...onglets("Consolidation de groupe", "account_tree", "consolidation", [
    ["/consolidation", "Consolidation de groupe"],
    ["/consolidation/executions", "Exécutions de consolidation"],
    ["/consolidation/resultat", "Résultat consolidé"],
  ]),
  ...onglets("Carte des relations", "hub", undefined, [
    ["/relations", "Carte des relations"],
    ["/relations/ruptures", "Ruptures de chaîne"],
    ["/relations/regles", "Règles de propagation"],
  ]),
  ...onglets("Mes actions", "task_alt", "actions", [
    ["/actions", "Actions à faire"],
    ["/actions/a-valider", "Actions à valider", "visa"],
    ["/actions/reports", "Reports demandés"],
    ["/actions/suivies", "Actions suivies par moi"],
    ["/actions/cloturees", "Actions clôturées"],
  ]),
  ...onglets("Preuves & documents", "folder_supervised", "evidence", [
    ["/preuves", "Coffre de preuves"],
    ["/preuves/demandes", "Demandes de preuve"],
    ["/preuves/documents", "Documents", "ged"],
    ["/preuves/validite", "Validité & expirations"],
    ["/preuves/conservation", "Conservation & gels", "archivage purge"],
  ]),
  ...onglets("Rapports", "summarize", "reporting", [
    ["/rapports", "Modèles de rapport"],
    ["/rapports/generes", "Rapports générés"],
    ["/rapports/signer", "Rapports à valider & signer", "signature"],
    ["/rapports/envois", "Envois planifiés"],
    ["/rapports/journal", "Journal des exports"],
  ]),
  ...onglets("Tiers", "supervised_user_circle", "relations", [
    ["/tiers", "Registre des tiers", "fournisseurs prestataires"],
    ["/tiers/due-diligences", "Due diligences"],
    ["/tiers/questionnaires", "Questionnaires"],
    ["/tiers/contrats", "Contrats & SLA"],
    ["/tiers/alertes", "Alertes tiers"],
  ]),
  ...onglets("Vie privée", "lock_person", "privacy", [
    ["/vie-privee", "Registre des traitements", "rgpd données personnelles"],
    ["/vie-privee/analyses-impact", "Analyses d’impact", "aipd"],
    ["/vie-privee/demandes", "Demandes des personnes", "droits accès"],
    ["/vie-privee/violations", "Violations de données", "fuite cdp"],
    ["/vie-privee/sous-traitants", "Sous-traitants & transferts"],
    ["/vie-privee/consentements", "Consentements"],
  ]),
  {
    href: "/govern-ai",
    libelle: "Govern AI",
    module: "Govern AI",
    icone: "auto_awesome",
    mots: "assistant ia",
  },
  ...onglets("Compte", "account_circle", undefined, [
    ["/profil", "Mon profil"],
    ["/profil#securite", "Sécurité du compte", "mfa mot de passe"],
    ["/profil#preferences", "Préférences", "langue notifications"],
  ]),
  ...onglets("Administration", "settings", "administration", [
    ["/administration/utilisateurs", "Utilisateurs"],
    ["/administration/roles", "Rôles & permissions"],
    ["/administration/separation-taches", "Séparation des tâches"],
    ["/administration/entites", "Entités & filiales"],
    ["/administration/securite", "Sécurité & protocoles"],
    ["/administration/journal", "Journal d’audit"],
    ["/administration/ia", "Intelligence artificielle"],
    ["/administration/offre", "Offre & factures"],
    ["/administration/export", "Export & réversibilité"],
  ]),
];

/** Les ancres ouvrent la fenêtre du bouton du même libellé (voir `useOuvrirSurAncre`). */
export const ACTIONS_RAPIDES: ActionRapide[] = [
  {
    libelle: "Nouvelle action",
    module: "Mes actions",
    icone: "add_task",
    href: "/actions#nouvelle-action",
    cle: "actions",
  },
  {
    libelle: "Verser une preuve",
    module: "Preuves & documents",
    icone: "upload_file",
    href: "/preuves#verser-une-preuve",
    cle: "evidence",
  },
  {
    libelle: "Demander une preuve",
    module: "Preuves & documents",
    icone: "forward_to_inbox",
    href: "/preuves#demander-une-preuve",
    cle: "evidence",
  },
  {
    libelle: "Générer un rapport",
    module: "Rapports",
    icone: "summarize",
    href: "/rapports#generer-un-rapport",
    cle: "reporting",
  },
  {
    libelle: "Nouveau tiers",
    module: "Tiers",
    icone: "person_add",
    href: "/tiers#nouveau-tiers",
    cle: "relations",
  },
  {
    libelle: "Nouveau traitement",
    module: "Vie privée",
    icone: "playlist_add",
    href: "/vie-privee#nouveau-traitement",
    cle: "privacy",
  },
];

/** Minuscules sans accents, pour comparer « échéance » et « echeance ». */
export const normaliser = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

/** Tous les termes de la requête figurent dans le texte. */
export function correspond(
  termes: string[],
  ...champs: (string | undefined)[]
) {
  const texte = normaliser(champs.filter(Boolean).join(" "));
  return termes.length > 0 && termes.every((t) => texte.includes(t));
}

export const termesDe = (q: string) =>
  normaliser(q).split(/\s+/).filter(Boolean);
