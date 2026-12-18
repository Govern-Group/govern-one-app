/** Rubriques de l'administration, partagées entre la navigation latérale (client) et l'en-tête de rubrique (serveur). */
export type IdOnglet = "utilisateurs" | "roles" | "separation" | "entites" | "securite" | "journal" | "ia" | "offre" | "export" | "retention";

export type Onglet = { id: IdOnglet; libelle: string; href: string; icone: string; description: string };

export type GroupeOnglets = { libelle: string; onglets: Onglet[] };

export const GROUPES_ADMINISTRATION: GroupeOnglets[] = [
  {
    libelle: "Accès",
    onglets: [
      {
        id: "utilisateurs",
        libelle: "Utilisateurs",
        href: "/administration/utilisateurs",
        icone: "group",
        description: "Invitez vos collaborateurs, attribuez leurs rôles et suivez la sécurité de leurs comptes.",
      },
      {
        id: "roles",
        libelle: "Rôles & permissions",
        href: "/administration/roles",
        icone: "admin_panel_settings",
        description: "Définissez ce que chaque rôle peut faire et évitez les cumuls de droits à risque.",
      },
      {
        id: "separation",
        libelle: "Séparation des tâches",
        href: "/administration/separation-taches",
        icone: "rule",
        description: "Les cumuls de droits incompatibles entre rôles, contrôlés en continu, et les dérogations accordées.",
      },
      {
        id: "entites",
        libelle: "Entités & filiales",
        href: "/administration/entites",
        icone: "account_balance",
        description: "Organisez votre groupe : siège, filiales et packs réglementaires de chacune.",
      },
    ],
  },
  {
    libelle: "Sécurité",
    onglets: [
      {
        id: "securite",
        libelle: "Sécurité & protocoles",
        href: "/administration/securite",
        icone: "security",
        description: "Règles d'accès, double authentification et intégrité du journal d'audit.",
      },
      {
        id: "journal",
        libelle: "Journal d’audit",
        href: "/administration/journal",
        icone: "history_edu",
        description: "Chaque opération de votre organisation, horodatée et chaînée à la précédente : rien ne peut être effacé sans que cela se voie.",
      },
      {
        id: "ia",
        libelle: "Intelligence artificielle",
        href: "/administration/ia",
        icone: "smart_toy",
        description: "Activation de Govern AI, fournisseur et région de traitement, fonctions proposées et usage de vos données.",
      },
    ],
  },
  {
    libelle: "Compte",
    onglets: [
      { id: "offre", libelle: "Offre & factures", href: "/administration/offre", icone: "receipt_long", description: "Votre Édition, les modules inclus et la consommation de votre organisation." },
      {
        id: "export",
        libelle: "Export & réversibilité",
        href: "/administration/export",
        icone: "cloud_sync",
        description: "Récupérez vos données à tout moment, dans un format ouvert et vérifiable.",
      },
      {
        id: "retention",
        libelle: "Rétention & purge",
        href: "/administration/retention",
        icone: "auto_delete",
        description: "Combien de temps chaque type de donnée est conservé, à partir de quel événement et sur quel avis. Une politique proposée n’agit qu’après l’approbation d’une autre personne.",
      },
    ],
  },
];

export const ONGLETS_ADMINISTRATION: Onglet[] = GROUPES_ADMINISTRATION.flatMap((g) => g.onglets);
