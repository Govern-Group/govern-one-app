// Fichier généré par scripts/generate-api-types.mjs : ne pas modifier à la main.
// Source : https://govern-v2-api.govern-one.com/docs-json (Govern One API 0.1.0)

export type HealthView = {
  status: string;
  mongo: string;
};

export type ErrorResponse = {
  statusCode: number;
  /** Message lisible ; tableau de messages pour une erreur de validation (400). */
  message: string | Array<string>;
  error?: string;
  /** Code métier stable, à utiliser côté front plutôt que le message. */
  code?: "PERMISSION_DENIED" | "NOT_IN_EDITION" | "QUOTA_EXCEEDED" | "PRIVILEGE_ESCALATION" | "SELF_GRANT_FORBIDDEN" | "RECENT_MFA_REQUIRED" | "MFA_CODE_INVALID" | "MFA_LOCKED" | "MFA_ALREADY_ENABLED" | "MFA_NOT_ENROLLING" | "MFA_RESET_MULTI_TENANT" | "FLOW_TOKEN_INVALID" | "PASSWORD_TOO_SHORT" | "PASSWORD_REUSED" | "SESSION_EXPIRED" | "SESSION_REVOKED" | "DOMAIN_CONFLICT" | "RISK_INVALID" | "RISK_DUPLICATE" | "RISK_CLOSED" | "STATUS_TRANSITION_FORBIDDEN" | "COTATION_MISSING" | "CATEGORY_IN_USE" | "CATEGORY_NOT_SELECTABLE" | "CATEGORIES_MAX" | "CATEGORIE_EXISTANTE" | "REGLE_INVALIDE" | "REGLE_IMPOSSIBLE" | "REGLE_ABSENTE" | "VERSION_FIGEE" | "DEUXIEME_APPROBATEUR_ABSENT" | "PRESET_INTERDIT_EN_PRODUCTION" | "NOMINATIVE_SESSION_REQUIRED" | "ACCESS_REQUEST_INVALID" | "ACCESS_REQUEST_CLOSED" | "ACCESS_GRANT_NOT_ACTIVE" | "ACCESS_GRANT_ENDED" | "STAFF_ROUTE_FORBIDDEN" | "PLATFORM_ROLE_REQUIRED" | "PLATFORM_TOKEN_LEGACY" | "LAST_PLATFORM_ADMIN" | "TOKEN_INVALID" | "INVITATION_NOT_PENDING" | "SOD_VIOLATION" | "LAST_ORG_ADMIN" | "ROLE_IN_USE" | "PARAMSET_UNKNOWN" | "PARAMSET_INVALID" | "PARAMSET_NOT_ACTIVE" | "DRAFT_EXISTS" | "ALREADY_APPROVED" | "EFFECTIVE_DATE_PAST" | "VERSION_IMMUTABLE" | "VERSION_CHANGED";
};

export type CapabilityPermissionView = {
  key: string;
  label: string;
  kind: "read" | "export" | "write" | "validate" | "admin";
  sensitive: boolean;
};

export type CapabilityView = {
  key: string;
  label: string;
  epic: string;
  status: "available" | "beta" | "roadmap";
  /** `core` : toujours inclus ; `business` : selon l’Édition. */
  family: "core" | "business";
  permissions: Array<CapabilityPermissionView>;
};

export type EditionQuotasView = {
  /** `null` = illimité. */
  users: number | null;
  /** `null` = illimité. */
  entities: number | null;
};

export type EditionFeaturesView = {
  customRoles: boolean;
};

export type EditionView = {
  _id: string;
  key: string;
  name: string;
  /** Modules métier ouverts. */
  modules: Array<string>;
  quotas: EditionQuotasView;
  features: EditionFeaturesView;
  /** Valeurs initiales non encore validées par la direction (US-E19-12). */
  hypothesis: boolean;
  active: boolean;
};

export type QuotasDto = {
  /** Utilisateurs actifs maximum ; `null` ou absent = illimité. */
  users?: number | null;
  /** Entités actives maximum (racine comprise) ; `null` ou absent = illimité. */
  entities?: number | null;
};

export type FeaturesDto = {
  /** Autorise les clients à créer leurs propres rôles. */
  customRoles: boolean;
};

export type UpsertEditionDto = {
  name: string;
  /** Modules métier ouverts (clés de `GET /platform/capabilities`). Les modules `core` sont toujours inclus ; les modules `roadmap` sont refusés. */
  modules: Array<string>;
  quotas: QuotasDto;
  features: FeaturesDto;
};

export type RootLocationDto = {
  /** Pays ou juridiction, ISO 3166-1 alpha-2 (obligatoire, US-E09-01). Normalisé en majuscules. */
  jurisdiction: string;
  /** Devise de référence, ISO 4217. Normalisée en majuscules. */
  currency?: string;
  /** Fuseau IANA de l’organisation (obligatoire pour la racine), par exemple Africa/Porto-Novo ou Africa/Abidjan. */
  timezone: string;
};

export type UserDto = {
  userId: string;
};

export type CreateCompanyDto = {
  companyName: string;
  /** Clé d'une Édition existante (`GET /platform/editions`). Défaut : `essential`. */
  edition?: string;
  /** Langue par défaut de l’organisation (P-I18N-02), héritée par ses comptes. Défaut : fr. */
  defaultLanguage?: "fr" | "en";
  /** Juridiction, fuseau et devise de l’entité racine (l’organisation elle-même). */
  location: RootLocationDto;
  /** Premier Admin organisation. Si l’email a déjà une identité Govern One, son mot de passe existant est conservé. */
  user: UserDto;
};

export type TenantView = {
  companyName: string;
  tenantId: string;
  status: "provisioning" | "active" | "suspended" | "failed";
  edition: string;
};

export type AssignmentView = {
  roleId: string;
  /** `null` = toute l’organisation. */
  entityId: string | null;
  /** Les droits s’appliquent aussi aux entités filles. */
  inherit: boolean;
};

export type UserView = {
  _id: string;
  /** Identité de connexion (base centrale), partagée entre clients. */
  identityId: string;
  email: string;
  name: string;
  assignments: Array<AssignmentView>;
  status: "active" | "suspended" | "disabled";
  /** Début de la suspension en cours. */
  suspendedAt?: {
    [cle: string]: unknown;
  } | null;
  /** Motif de la suspension (administrateurs). */
  suspensionReason?: {
    [cle: string]: unknown;
  } | null;
  createdAt: string;
  updatedAt: string;
};

export type CreateCompanyResponse = {
  tenant: TenantView;
  /** Premier Admin organisation. */
  admin: UserView;
  /** `true` si l’email avait déjà une identité Govern One (son mot de passe n’a pas été changé). */
  existingIdentity: boolean;
};

export type UpdateTenantStatusDto = {
  /** `suspended` coupe l’accès et révoque les jetons en cours ; `active` le rétablit (nouvelle connexion nécessaire). */
  status: "active" | "suspended";
};

export type ChangeEditionDto = {
  /** Clé de l’Édition cible (`GET /platform/editions`). */
  edition: string;
  /** Motif, obligatoire (20 caractères) pour une Édition inférieure. */
  reason?: string;
  /** true : aperçu d’impact sans rien modifier. */
  dryRun?: boolean;
};

export type LoginTokenResponse = {
  /** JWT signé avec le secret propre au client. À envoyer en `Authorization: Bearer …`. */
  accessToken: string;
  /** Client du jeton. À envoyer dans l’en-tête `X-TENANT-ID` à chaque appel. */
  tenantId: string;
};

export type TenantChoice = {
  tenantId: string;
  companyName: string;
};

export type LoginSelectionResponse = {
  /** La personne appartient à plusieurs clients : relancer le login avec `tenantId`. */
  requiresTenantSelection: boolean;
  tenants: Array<TenantChoice>;
};

export type LoginPasswordChangeResponse = {
  /** Mot de passe fixé par un tiers : à changer avec `POST /auth/password/change`. */
  passwordChangeRequired: boolean;
  tenantId: string;
  /** Jeton d’étape (10 minutes) pour la route suivante ; il ne donne accès à aucune route client. */
  flowToken: string;
};

export type LoginMfaRequiredResponse = {
  /** Saisir le code MFA avec `POST /auth/mfa/verify`. */
  mfaRequired: boolean;
  tenantId: string;
  /** Jeton d’étape (10 minutes) pour la route suivante ; il ne donne accès à aucune route client. */
  flowToken: string;
};

export type LoginEnrollmentRequiredResponse = {
  /** MFA obligatoire, délai de grâce dépassé : `POST /auth/mfa/enroll` puis `/auth/mfa/activate`. */
  mfaEnrollmentRequired: boolean;
  tenantId: string;
  /** Jeton d’étape (10 minutes) pour la route suivante ; il ne donne accès à aucune route client. */
  flowToken: string;
  /** Fin du délai de grâce (dépassée). */
  enrollBefore: string;
};

export type CredentialsDto = {
  email: string;
  password: string;
  /** Client choisi. Obligatoire seulement si la personne appartient à plusieurs clients (la première réponse les liste). */
  tenantId?: string;
};

export type ChangeInitialPasswordDto = {
  /** Jeton d’étape renvoyé par `POST /auth/login` (valable 10 minutes). Il ne donne accès à aucune route client. */
  flowToken: string;
  /** Nouveau mot de passe : 12 caractères au moins (P-AUT-04), différent de celui transmis. */
  newPassword: string;
};

export type VerifyMfaDto = {
  /** Jeton d’étape renvoyé par `POST /auth/login` (valable 10 minutes). Il ne donne accès à aucune route client. */
  flowToken: string;
  /** Code de l’application d’authentification. Fournir `code` OU `recoveryCode`. */
  code?: string;
  /** Code de secours à usage unique (« XXXX-XXXX »), si le téléphone est indisponible. */
  recoveryCode?: string;
};

export type FlowTokenDto = {
  /** Jeton d’étape renvoyé par `POST /auth/login` (valable 10 minutes). Il ne donne accès à aucune route client. */
  flowToken: string;
};

export type MfaEnrollmentView = {
  /** Secret TOTP en base32, à saisir à la main si le QR code ne peut pas être lu. */
  secret: string;
  /** URI à afficher en QR code dans l’application d’authentification. */
  otpauthUri: string;
  digits: number;
  /** Durée d’un code, en secondes. */
  period: number;
};

export type FlowMfaCodeDto = {
  /** Jeton d’étape renvoyé par `POST /auth/login` (valable 10 minutes). Il ne donne accès à aucune route client. */
  flowToken: string;
  /** Code de l’application d’authentification. */
  code: string;
};

export type MfaActivatedResponse = {
  /** JWT signé avec le secret propre au client. À envoyer en `Authorization: Bearer …`. */
  accessToken: string;
  /** Client du jeton. À envoyer dans l’en-tête `X-TENANT-ID` à chaque appel. */
  tenantId: string;
  /** Codes de secours à usage unique, affichés UNE SEULE FOIS : à conserver hors du téléphone. */
  recoveryCodes: Array<string>;
};

export type AcceptInvitationDto = {
  /** Jeton reçu dans le lien d’invitation (valable 72 heures, usage unique). */
  token: string;
  /** Mot de passe choisi : 12 caractères au moins (P-AUT-04). */
  password: string;
};

export type ForgotPasswordDto = {
  email: string;
};

export type ResetPasswordDto = {
  /** Jeton reçu dans le lien (valable 60 minutes, usage unique). */
  token: string;
  /** Nouveau mot de passe : 12 caractères au moins, différent de l’actuel. */
  newPassword: string;
};

export type SessionView = {
  /** Identifiant de la session. */
  id: string;
  /** Session du jeton utilisé pour cet appel. */
  current: boolean;
  createdAt: string;
  /** Dernière activité (à la minute près). */
  lastSeenAt: string;
  /** Fermeture au plus tard (P-SES-02). */
  expiresAt: string;
  userAgent: string | null;
  /** Un code MFA a été vérifié dans cette session. */
  mfaVerified: boolean;
};

export type MfaStatusView = {
  enabled: boolean;
  enabledAt: string | null;
  recoveryCodesLeft: number;
  /** MFA non activé : date limite d’activation (MFA obligatoire). */
  enrollBefore: string | null;
};

export type MfaCodeDto = {
  /** Code à 6 chiffres affiché par l’application d’authentification. */
  code: string;
};

export type EditionRef = {
  key: string;
  name: string;
};

export type MeView = {
  /** Identifiant de l’utilisateur dans ce client. */
  id: string;
  name: string;
  email: string;
  edition: EditionRef;
  /** Modules ouverts par l’Édition (core + métier). */
  modules: Array<string>;
  /** Permissions effectives (union des rôles affectés), triées. Sert à afficher ou masquer les écrans. */
  permissions: Array<string>;
  assignments: Array<AssignmentView>;
};

export type AssignmentDto = {
  /** Rôle actif du client (`GET /roles`). */
  roleId: string;
  /** Entité (`GET /entities`). Absent ou `null` = toute l’organisation. */
  entityId?: string | null;
  /** Les droits s’appliquent aussi aux entités filles. Défaut : `true`. */
  inherit?: boolean;
};

export type AddUserDto = {
  /** Si l’email a déjà une identité Govern One (ex. auditeur chez un autre client), elle est réutilisée. */
  email: string;
  name: string;
  /** Rôles et périmètres. Sans affectation, la personne n’a aucun droit. Pas de rôle plus large que vos droits, ni hors de votre périmètre. */
  assignments?: Array<AssignmentDto>;
  /** Utilisé seulement pour une NOUVELLE identité. Ignoré si l’email existe déjà (on ne change jamais le mot de passe d’une identité existante). Absent : identité créée « pending », en attente d’invitation. */
  password?: string;
};

export type SetAssignmentsDto = {
  /** Remplace TOUTES les affectations. Liste vide = plus aucun droit (refusé s’il s’agit du dernier Admin organisation). */
  assignments: Array<AssignmentDto>;
};

export type SetManagerDto = {
  /** Responsable hiérarchique (identifiant d’utilisateur actif) ; null pour le retirer. Destinataire des escalades d’attestation. */
  managerId: {
    [cle: string]: unknown;
  } | null;
};

export type SuspendUserDto = {
  /** Motif, visible des administrateurs sur la fiche ; ni envoyé à la personne ni écrit dans le journal. */
  reason?: string;
};

export type CatalogEditionView = {
  key: string;
  name: string;
  /** L’Édition autorise-t-elle les rôles personnalisés ? */
  customRoles: boolean;
};

export type PermissionView = {
  key: string;
  label: string;
  kind: "read" | "export" | "write" | "validate" | "admin";
  /** Permissions ajoutées d’office avec celle-ci. */
  requires: Array<string>;
  /** Permission sensible : signalée à l’écran, attribution journalisée. */
  sensitive: boolean;
};

export type CatalogModuleView = {
  key: string;
  label: string;
  epic: string;
  status: "available" | "beta" | "roadmap";
  permissions: Array<PermissionView>;
};

export type CatalogView = {
  edition: CatalogEditionView;
  modules: Array<CatalogModuleView>;
};

export type RoleView = {
  _id: string;
  /** Clé stable d’un rôle par défaut ; `null` pour un rôle personnalisé. */
  key: "org-admin" | "compliance-officer" | "internal-controller" | "contributor" | "auditor";
  name: string;
  description: string;
  permissions: Array<string>;
  /** `true` : rôle par défaut, recalculé depuis le catalogue, non modifiable. */
  system: boolean;
  status: "active" | "inactive";
  createdAt: string;
  updatedAt: string;
};

export type CreateRoleDto = {
  /** Unique dans le client. */
  name: string;
  description?: string;
  /** Clés du catalogue (`GET /permissions`), limitées aux modules de votre Édition. Les dépendances sont ajoutées d’office (ex. `risks.write` ajoute `risks.read`). Impossible d’inclure une permission que vous n’avez pas vous-même. */
  permissions: Array<string>;
};

export type UpdateRoleDto = {
  name?: string;
  description?: string;
  /** Remplace la liste. Clés du catalogue (`GET /permissions`), limitées aux modules de votre Édition. Les dépendances sont ajoutées d’office (ex. `risks.write` ajoute `risks.read`). Impossible d’inclure une permission que vous n’avez pas vous-même. */
  permissions?: Array<string>;
  /** `inactive` : les utilisateurs affectés perdent ces permissions immédiatement. */
  status?: "active" | "inactive";
};

export type EntityView = {
  _id: string;
  name: string;
  /** `null` pour la racine (l’organisation elle-même). */
  parentId: string | null;
  /** Ancêtres, de la racine au parent. */
  ancestors: Array<string>;
  jurisdiction: string | null;
  currency: string | null;
  timezone: string | null;
  status: "active" | "archived";
  createdAt: string;
  updatedAt: string;
};

export type CreateEntityDto = {
  /** Pays ou juridiction, ISO 3166-1 alpha-2 (obligatoire, US-E09-01). Normalisé en majuscules. */
  jurisdiction: string;
  /** Devise de référence, ISO 4217. Normalisée en majuscules. */
  currency?: string;
  /** Unique parmi les entités du même parent. */
  name: string;
  /** Entité parente (la racine pour une filiale de premier niveau). */
  parentId: string;
  /** Fuseau IANA. Absent : celui du parent (héritage). Sert aux échéances, mandats et relances. */
  timezone?: string;
};

export type MoveEntityDto = {
  /** Nouveau parent. */
  parentId: string;
  /** Motif (20 caractères), requis hors aperçu. */
  reason?: string;
  /** true : aperçu d’impact sans rien modifier. */
  dryRun: boolean;
};

export type SettingsView = {
  /** Séparation des tâches : l’auteur d’un élément ne peut pas le valider. */
  segregationOfDuties: boolean;
  /** MFA obligatoire pour tous, ou pour les seuls administrateurs. */
  mfaPolicy: "all" | "admins";
};

export type UpdateSettingsDto = {
  /** Séparation des tâches : l’auteur d’un élément ne peut pas le valider. */
  segregationOfDuties?: boolean;
  /** MFA obligatoire pour tous (`all`, défaut) ou pour les seuls administrateurs (`admins`). Les rôles d’administration y sont toujours soumis (US-E01-05). */
  mfaPolicy?: "all" | "admins";
  /** Motif, obligatoire pour désactiver la séparation des tâches (journalisé). */
  reason?: string;
};

export type MailSettingsDto = {
  /** false : paramètres conservés mais courriels envoyés par la plateforme. */
  enabled?: boolean;
  host: string;
  port: number;
  /** true pour SMTPS (465) ; false pour STARTTLS (587). */
  secure: boolean;
  username?: string;
  /** Chiffré avec la clé du client, jamais renvoyé. Absent : conservé ; null : supprimé. */
  password?: {
    [cle: string]: unknown;
  } | null;
  fromAddress: string;
  fromName?: string;
};

export type MailTestDto = {
  to: string;
};

export type AuditLogView = {
  _id: string;
  /** Numéro d’ordre, sans trou. */
  seq: number;
  at: string;
  /** `{type:"user", userId, identityId}`, `{type:"system"}` ou `{type:"platform"}`. */
  actor: {
    [cle: string]: unknown;
  };
  action: string;
  target: {
    [cle: string]: unknown;
  } | null;
  /** État avant (si pertinent). */
  before: {
    [cle: string]: unknown;
  } | null;
  /** État après (si pertinent). */
  after: {
    [cle: string]: unknown;
  } | null;
  /** Format de l’entrée : 2 = schéma 5.5. */
  v?: number;
  eventId?: string;
  /** Nom au catalogue d’événements (lot 1, 5.5). */
  event?: string;
  /** Entité concernée. */
  entityId?: string | null;
  /** Rôles de l’acteur au moment de l’action. */
  actorRoles?: {
    [cle: string]: unknown;
  };
  /** Identifiant de la requête (en-tête `X-Request-ID`). */
  requestId?: string | null;
  /** Corrélation entre requêtes (en-tête `X-Correlation-ID`). */
  correlationId?: string | null;
  sourceIp?: string | null;
  /** SHA-256 du User-Agent. */
  userAgentHash?: string | null;
  outcome: "success" | "denied";
  reason: string | null;
  /** Hash de l’entrée précédente. */
  prevHash: string;
  /** sha256 de cette entrée (chaînée). */
  hash: string;
};

export type AuditVerifyView = {
  /** `false` si une entrée a été modifiée ou supprimée. */
  valid: boolean;
  /** Entrées vérifiées. */
  count: number;
  /** Première entrée où la chaîne casse. */
  brokenAtSeq: number | null;
  /** `chain` : entrée modifiée ou retirée ; `checkpoint` : fin de chaîne supprimée ou chaîne recalculée (détecté par le dernier point de contrôle) ; `checkpoint_signature` : point de contrôle falsifié. */
  reason: "chain" | "checkpoint" | "checkpoint_signature";
  /** Dernier point de contrôle signé confronté à la chaîne. */
  checkpoint: {
    [cle: string]: unknown;
  } | null;
};

export type RiskView = {
  _id: string;
  /** Référence immuable, séquence par organisation. */
  reference: string;
  /** Entité porteuse du risque. */
  entityId: string;
  title: string;
  cause: string | null;
  event: string | null;
  consequence: string | null;
  /** Code stable de la catégorie. */
  categoryCode: string | null;
  processId: string | null;
  /** null = sans propriétaire. */
  ownerId: string | null;
  /** Brouillon, Identifié, Évalué, En traitement, Accepté, À réexaminer, Clos (D4.9). */
  status: "draft" | "identified" | "assessed" | "treating" | "accepted" | "review" | "closed";
  /** Version du risque, incrémentée à chaque modification. */
  version: number;
  source: "manual" | "import" | "pack";
  /** Cotation provisoire (avant E04-02.1). */
  likelihood: number | null;
  impact: number | null;
  /** Utilisateur auteur. */
  createdBy: string;
  validatedBy: string | null;
  validatedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type RiskSummaryView = {
  total: number;
  /** Nombre de risques par statut, sur le périmètre du lecteur. */
  byStatus: {
    [cle: string]: number;
  };
};

export type CreateProcessDto = {
  name: string;
};

export type MigrationMappingDto = {
  /** Niveau cible de chaque niveau source de probabilité. */
  likelihood: Array<string>;
  /** Niveau cible de chaque niveau source d’impact. */
  impact: Array<string>;
};

export type PreviewMigrationDto = {
  /** Entité dont la méthode a changé (ses descendantes qui en héritent suivent). */
  entityId: string;
  /** Méthode source : clé du jeu. */
  fromKey: string;
  /** Méthode source : version. */
  fromVersion: number;
  mapping: MigrationMappingDto;
};

export type BatchConfirmDto = {
  /** 1 à 200 cotations proposées de la migration. */
  assessmentIds: Array<string>;
};

export type RemoveRiskLinkDto = {
  /** Motif de 20 caractères au moins. */
  reason: string;
};

export type StartImportDto = {
  name: string;
  /** Taille en octets (5 Mo au plus). */
  size: number;
  /** SHA-256 du fichier. */
  sha256: string;
  /** Confirmer un fichier déjà importé dans les 7 jours. */
  force?: boolean;
  kind?: "risks" | "kri-measures";
};

export type ImportMappingDto = {
  /** { champ: en-tête de colonne } */
  mapping: {
    [cle: string]: unknown;
  };
};

export type ConfirmImportDto = {
  mode?: "all" | "valid-only";
  duplicates?: "skip" | "create";
  /** Justification de « créer quand même » (20 caractères). */
  justification?: string;
  /** Motif de remplacement des mesures existantes (KRI). */
  replaceReason?: string;
};

export type TreatmentPlanDto = {
  /** `accept` : 409 `UTILISER_ACCEPTATION`. */
  option?: "reduce" | "transfer" | "avoid";
  /** 20 caractères (réduire), 100 (transférer, éviter). */
  description?: string;
  /** Actions E08-01. */
  actionIds?: Array<string>;
  /** Résiduel cible `{ likelihood, impact }` (réduire). */
  target?: {
    [cle: string]: unknown;
  } | null;
};

export type RefuseAssessmentDto = {
  /** Motif de 20 caractères au moins. */
  reason: string;
};

export type AcceptanceRequestDto = {
  /** Justification, 100 caractères au moins. */
  justification: string;
  /** Date de fin (AAAA-MM-JJ), 12 mois au plus. */
  endDate: string;
};

export type AcceptanceApproveDto = {
  /** Décision d’instance liée (Critique, E03-03). */
  decisionId?: string;
};

export type BreachLinkDto = {
  type: "plan" | "acceptance";
  id: string;
};

export type CreateRiskDto = {
  /** Entité porteuse du risque, dans votre périmètre `risks.write` (sinon 403). */
  entityId: string;
  /** Intitulé, 5 à 200 caractères. */
  title?: string;
  /** Cause, 10 à 2 000 caractères. */
  cause?: string;
  /** Événement, 10 à 2 000 caractères. */
  event?: string;
  /** Conséquence, 10 à 2 000 caractères. */
  consequence?: string;
  /** Code d’une catégorie active de la taxonomie. */
  categoryCode?: string;
  /** Processus (liste de l’organisation, `GET /risks/processes`). */
  processId?: string;
  /** Propriétaire : utilisateur actif ayant accès aux risques de l’entité (jamais un Admin organisation seul). */
  ownerId?: string;
  /** Justification (20 caractères) pour créer un risque identique à un existant (409 `RISK_DUPLICATE` sinon). */
  duplicateJustification?: string;
};

export type UpdateRiskDto = {
  /** Intitulé, 5 à 200 caractères. */
  title?: string;
  /** Cause, 10 à 2 000 caractères. */
  cause?: string;
  /** Événement, 10 à 2 000 caractères. */
  event?: string;
  /** Conséquence, 10 à 2 000 caractères. */
  consequence?: string;
  /** Code d’une catégorie active de la taxonomie. */
  categoryCode?: string;
  /** Processus (liste de l’organisation, `GET /risks/processes`). */
  processId?: string;
  /** Propriétaire : utilisateur actif ayant accès aux risques de l’entité (jamais un Admin organisation seul). */
  ownerId?: string;
};

export type RiskStatusDto = {
  /** Statut demandé (table fermée D4.9). */
  status: "draft" | "identified" | "assessed" | "treating" | "accepted" | "review" | "closed";
  /** Motif, obligatoire (20 caractères) pour clore ou rouvrir. */
  reason?: string;
};

export type SubmitAssessmentDto = {
  /** Probabilité inhérente (échelle de la méthode). */
  inherentLikelihood?: number;
  /** Impact inhérent. */
  inherentImpact?: number;
  /** Dimension déterminante de l’impact : financial, operational, regulatory, reputational, human, continuity. */
  dimension?: string;
  /** Probabilité résiduelle. */
  residualLikelihood?: number;
  /** Impact résiduel. */
  residualImpact?: number;
  /** Exigée (20 caractères) si le résiduel est inférieur de plus d’un niveau. */
  justification?: string;
  /** Montant estimé (US-E04-17) : nombre ou texte décimal (« 1 500,50 » admis). 422 `CURRENCY_MISSING`, `CURRENCY_UNSUPPORTED`, `CURRENCY_PRECISION` ou `AMOUNT_INVALID` avec les devises admises et les décimales de la devise. */
  amount?: number | string;
  /** Devise du montant : XOF, XAF ou EUR. */
  currency?: string;
  /** Cotation officielle lue à l’ouverture du formulaire (`currentAssessmentId`, null si aucune) : 409 `COTATION_COURANTE_CHANGEE` si elle a changé. */
  basedOnAssessmentId?: {
    [cle: string]: unknown;
  } | null;
};

export type RestateAssessmentDto = {
  /** Motif de la reconversion, 20 caractères au moins. */
  reason: string;
};

export type CreateRiskLinkDto = {
  targetType: "obligation" | "control";
  /** Identifiant de l’obligation (E11-02) ou du contrôle (E05-01). */
  targetId: string;
};

export type MeasureDto = {
  /** Dernier jour de la période (AAAA-MM-JJ). */
  period: string;
  value: number | string;
  /** Obligatoire (20 caractères) pour une mesure Rouge ou hors plage. */
  comment?: string;
  confirmOutOfRange?: boolean;
  /** Heure de l’appareil (ISO 8601), saisie hors ligne. */
  capturedAt?: string;
  /** Identifiant client : renvois idempotents. */
  clientId?: string;
  channel?: "manual" | "offline";
};

export type CorrectMeasureDto = {
  /** Dernier jour de la période (AAAA-MM-JJ). */
  period: string;
  value: number | string;
  /** Obligatoire (20 caractères) pour une mesure Rouge ou hors plage. */
  comment?: string;
  confirmOutOfRange?: boolean;
  /** Heure de l’appareil (ISO 8601), saisie hors ligne. */
  capturedAt?: string;
  /** Identifiant client : renvois idempotents. */
  clientId?: string;
  channel?: "manual" | "offline";
  /** Motif de correction, 20 caractères au moins. */
  reason: string;
};

export type CreateKriDto = {
  /** 3 à 120 caractères. */
  name?: string;
  /** Documentation (10 caractères au moins) : jamais évaluée. */
  formula?: string;
  /** `{ kind: number|percent|ratio|days|amount, currency? }`. */
  unit?: {
    [cle: string]: unknown;
  };
  source?: string;
  frequency?: "daily" | "weekly" | "monthly" | "quarterly" | "semiannual" | "annual";
  /** 0 à 30 jours après la fin de la période. */
  entryDelayDays?: number;
  ownerId?: string;
  riskIds?: Array<string>;
  direction?: "higher-worse" | "lower-worse";
  range?: {
    [cle: string]: unknown;
  };
  entityId: string;
  thresholds: {
    [cle: string]: unknown;
  };
};

export type UpdateKriDto = {
  /** 3 à 120 caractères. */
  name?: string;
  /** Documentation (10 caractères au moins) : jamais évaluée. */
  formula?: string;
  /** `{ kind: number|percent|ratio|days|amount, currency? }`. */
  unit?: {
    [cle: string]: unknown;
  };
  source?: string;
  frequency?: "daily" | "weekly" | "monthly" | "quarterly" | "semiannual" | "annual";
  /** 0 à 30 jours après la fin de la période. */
  entryDelayDays?: number;
  ownerId?: string;
  riskIds?: Array<string>;
  direction?: "higher-worse" | "lower-worse";
  range?: {
    [cle: string]: unknown;
  };
  /** Date d’effet (AAAA-MM-JJ) d’une nouvelle fréquence (R7). */
  frequencyFrom?: string;
};

export type ProposeThresholdsDto = {
  orange: number;
  red: number;
  /** Date d’effet, aujourd’hui ou plus tard. */
  effectiveFrom?: string;
  /** Motif de 20 caractères au moins. */
  reason: string;
};

export type ReasonDto = {
  reason: string;
};

export type IncidentReasonDto = {
  /** Motif, 20 caractères au moins. */
  reason: string;
};

export type ConsignDeclarationDto = {
  /** Date et heure de la déclaration faite hors de l’outil. */
  declaredAt: string;
  /** Canal (libellé libre). */
  channel: string;
  /** Référence d’accusé de réception. */
  reference?: string;
};

export type QualifyIncidentDto = {
  /** Rang dans l’échelle de gravité de la méthode. */
  severity: number;
  /** Causes (20 caractères chacune). */
  causes: Array<string>;
  /** Pertes : `[{ amount, currency, occurredAt? }]` (US-E04-17). */
  losses?: Array<string>;
  categoryCode?: string;
  riskIds?: Array<string>;
};

export type IncidentStatusDto = {
  status: "treating";
};

export type LinkActionDto = {
  actionId: string;
};

export type ProposeClosureDto = {
  /** Cause racine, 100 caractères au moins. */
  rootCause: string;
  /** Retour d’expérience (100 caractères pour les deux gravités les plus hautes). */
  lessons?: string;
};

export type DeclareIncidentDto = {
  /** Date de survenue (ISO 8601). */
  occurredAt: string;
  detectedAt?: string;
  /** Prise de connaissance par l’organisation. */
  knownAt?: string;
  /** 20 à 5 000 caractères. */
  description: string;
  entityId: string;
  processId: string;
  categoryCode: string;
  /** Rang dans l’échelle de gravité de la méthode ; null = non estimée. */
  severity: {
    [cle: string]: unknown;
  } | null;
  personalData?: boolean;
  /** Liste d’accès nominative (D4.8). */
  sensitive?: boolean;
  /** Identifiant client : renvois hors ligne idempotents. */
  clientId?: string;
};

export type StartUploadDto = {
  name: string;
  type: "image/jpeg" | "image/png" | "application/pdf";
  /** Taille en octets (10 Mo au plus). */
  size: number;
  /** SHA-256 du fichier d’origine. */
  sha256: string;
};

export type CreateCampaignDto = {
  name: string;
  entityIds: Array<string>;
  categoryCodes?: Array<string>;
  startDate: string;
  /** 90 jours au plus après le début. */
  endDate: string;
};

export type UpdateCampaignDto = {
  name?: string;
  endDate?: string;
};

export type ReconfirmDto = {
  comment?: string;
};

export type ReassignDto = {
  ownerId: string;
  reason: string;
};

export type ScenarioDto = {
  processId?: string;
  /** Code ISO 3166 à deux lettres. */
  country?: string;
  thirdPartyType?: "supplier" | "partner" | "intermediary" | "subcontractor";
};

export type AiDraftDto = {
  entityId: string;
  /** 1 à 5 risques. */
  riskIds: Array<string>;
  ownerId: string;
};

export type CompareDto = {
  /** 1 à 4 scénarios. */
  ids: Array<string>;
};

export type StressDto = {
  scenarioId?: string;
};

export type EstimateDto = {
  low?: number;
  probable?: number;
  high?: number;
  /** Source ou hypothèse, 20 caractères. */
  source: string;
  /** Financier en montant : `{ low, probable, high, currency }`. */
  amounts?: {
    [cle: string]: unknown;
  };
};

export type SensitivityDto = {
  /** `[{ code: probability | impact.<dimension> | control, from, to }]` */
  params: Array<string>;
};

export type LossVariablesDto = {
  /** `[{ name, low, probable, high, currency, source }]`, 1 à 50. */
  variables: Array<string>;
};

export type MonteCarloDto = {
  /** 1 000 à 100 000 (défaut 10 000). */
  iterations?: number;
  seed?: number;
  asOf?: string;
};

export type ParamSetDefinitionView = {
  key: string;
  label: string;
  epic: string;
  /** Approbations distinctes des rédacteurs exigées (2 = double approbation). */
  requiredApprovals: number;
};

export type ParamApprovalView = {
  /** userId (client) ou `sub` du jeton plateforme. */
  by: string;
  at: string;
};

export type ParamVersionView = {
  setKey: string;
  version: number;
  /** Calculé : `draft`, `awaiting-approval` (une approbation sur deux), `scheduled` (approuvée, date d’effet future), `active`, `superseded`, `rejected`. */
  status: "draft" | "awaiting-approval" | "scheduled" | "active" | "superseded" | "rejected";
  /** Valeurs (forme propre au jeu). */
  values: {
    [cle: string]: unknown;
  };
  /** SHA-256 du JSON canonique des valeurs (preuve d’immuabilité). */
  valuesHash: string;
  effectiveFrom: string | null;
  authorId: string;
  /** Personnes ayant modifié le brouillon. */
  editors: Array<string>;
  approvals: Array<ParamApprovalView>;
  requiredApprovals: number;
  reason: string | null;
  approvedAt: string | null;
  rejectedBy: string | null;
  rejectionReason: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CreateParamDraftDto = {
  /** Valeurs du jeu, contrôlées par le validateur propre à la définition (422 `PARAMSET_INVALID` avec la liste des erreurs). */
  values: {
    [cle: string]: unknown;
  };
  /** Date d’effet (ISO 8601), jamais passée. Absente ou null : effet à l’approbation finale. */
  effectiveFrom?: {
    [cle: string]: unknown;
  } | null;
  /** Justification du changement (500 caractères au plus). */
  reason?: {
    [cle: string]: unknown;
  } | null;
};

export type UpdateParamDraftDto = {
  /** Nouvelles valeurs (remplacement complet). */
  values?: {
    [cle: string]: unknown;
  };
  effectiveFrom?: {
    [cle: string]: unknown;
  } | null;
  reason?: {
    [cle: string]: unknown;
  } | null;
};

export type ApproveParamVersionDto = {
  /** `valuesHash` lu avant d’approuver : si la version a changé depuis, 409 `VERSION_CHANGED`. */
  expectedHash?: string;
};

export type RejectParamVersionDto = {
  /** Motif du refus (10 à 500 caractères), inscrit au journal. */
  reason: string;
};

export type DataKeyView = {
  version: number;
  status: "active" | "retired" | "destroyed";
  /** KEK qui enveloppe cette version. */
  kekId: string | null;
  createdAt: string;
  retiredAt: string | null;
  destroyedAt: string | null;
};

export type PlatformLoginDto = {
  email: string;
  password: string;
};

export type CreatePlatformAccountDto = {
  email: string;
  /** Rôles du catalogue plateforme (au moins un). */
  roles: Array<"platform-admin" | "platform-security" | "platform-cto" | "platform-content" | "platform-privacy" | "platform-support">;
};

export type UpdatePlatformAccountDto = {
  roles?: Array<"platform-admin" | "platform-security" | "platform-cto" | "platform-content" | "platform-privacy" | "platform-support">;
  /** `locked` ferme aussitôt toutes ses sessions. */
  status?: "active" | "locked";
};

export type DenyAccessRequestDto = {
  /** Motif du refus (10 caractères au moins). */
  reason: string;
};

export type CreateAccessRequestDto = {
  /** Référence du ticket de support (E20-03). */
  ticket: string;
  /** Motif de la demande, lu par l’Admin du client. */
  reason: string;
  /** Modules demandés (jamais l’administration). */
  modules: Array<Array<unknown>>;
  /** Entités ouvertes ; absent = toute l’organisation. */
  entityIds?: Array<Array<unknown>>;
  /** Lecture seule par défaut. */
  mode?: "read" | "write";
  /** Obligatoire en écriture (20 caractères au moins). */
  writeJustification?: {
    [cle: string]: unknown;
  };
  /** Durée en minutes : 240 par défaut, 1 440 au plus (P-ACC-01). */
  durationMinutes?: number;
};

export type CreateInstanceDto = {
  name: string;
  /** Entité de rattachement. */
  entityId: string;
  /** P-GOV-01. */
  type: "board" | "committee" | "assembly" | "other";
  /** P-GOV-02. */
  periodicity: "monthly" | "quarterly" | "semiannual" | "annual" | "ad-hoc";
  /** Code court : 2 à 10 caractères A-Z ou 0-9, unique dans l’entité. */
  code: string;
  /** `reprise` : instance reprise de l’existant (D3.1). */
  origin?: string;
};

export type CreateCategoryDto = {
  /** Nom de la catégorie de décision (3 à 100 caractères). */
  name: string;
};

export type CreateRuleDto = {
  /** Règle : base (`heads` ou `weighted`), quorum (fraction n/d ou nombre, comparateur `>=` ou `>`), majorité (fraction, comparateur, référence `expressed` | `present` | `all`), voix prépondérante, récusés (`excluded` | `counted`), seconde convocation. Absente : copie de la version en vigueur. Aucune val */
  rule?: {
    [cle: string]: unknown;
  };
  /** Valeurs FICTIVES de recette (P-GOV-08), refusées en production (422 `PRESET_INTERDIT_EN_PRODUCTION`). */
  preset?: "recette";
};

export type UpdateRuleDto = {
  /** Règle complète (remplace le brouillon). */
  rule: {
    [cle: string]: unknown;
  };
};

export type ApproveRuleDto = {
  /** Empreinte lue avant d’approuver (409 `VERSION_CHANGED` si elle a changé). */
  expectedHash?: string;
};

export type SimulationCountsDto = {
  members: number;
  present: number;
  for: number;
  against: number;
  abstain?: number;
  recused?: number;
  presidentVote?: "for" | "against";
};

export type SimulationVoterDto = {
  weight: number;
  present: boolean;
  recused?: boolean;
  vote?: "for" | "against" | "abstain";
  president?: boolean;
};

export type SimulateDto = {
  /** Attributs du registre (subjectType, sector, regulated, authority, activities, employees). */
  attributes?: {
    [cle: string]: unknown;
  };
  /** Juridictions d’exercice, 5 au plus. */
  exerciseJurisdictions?: Array<string>;
};

export type InstanceSettingsDto = {
  /** P-GOV-12 : délai minimal de convocation en heures (aucune valeur par défaut). */
  noticeHours?: number;
  /** P-GOV-14 : la procuration compte au quorum. */
  proxyCounts?: boolean;
  /** P-GOV-15 : procurations au plus par mandataire. */
  maxProxies?: number;
  defaultCategoryId?: string;
};

export type AddMemberDto = {
  /** Utilisateur actif du client. */
  userId?: string;
  /** Invité externe `{ email, name }` (D3.3). */
  guest?: {
    [cle: string]: unknown;
  };
  function: "president" | "secretary" | "member" | "guest";
  /** Droit de vote saisi explicitement (toujours non pour un invité). */
  votingRight?: boolean;
  /** Poids de 1 à 1 000 000 (défaut 1). */
  weight?: number;
  startDate: string;
  endDate?: {
    [cle: string]: unknown;
  } | null;
  /** Mandat sans fin : 20 à 1 000 caractères. */
  indefiniteJustification?: string;
};

export type UpdateMandateDto = {
  function?: "president" | "secretary" | "member" | "guest";
  votingRight?: boolean;
  weight?: number;
  startDate?: string;
  endDate?: {
    [cle: string]: unknown;
  } | null;
  /** Motif, 20 caractères au moins. */
  reason: string;
};

export type RenewMandateDto = {
  startDate: string;
  endDate?: {
    [cle: string]: unknown;
  } | null;
  /** Justification, 20 caractères au moins. */
  justification: string;
};

export type MeetingDto = {
  title: string;
  /** Début ISO 8601 avec décalage (heure de l’entité). */
  startAt: string;
  durationMinutes: number;
  mode: "in-person" | "video" | "hybrid";
  location?: string;
  /** Lien https (Govern One n’héberge aucune visio). */
  videoLink?: string;
  /** Saisie après coup : motif de 20 caractères. */
  backdatedReason?: string;
};

export type AgendaItemDto = {
  title: string;
  type: "information" | "deliberation" | "decision";
  rapporteurId?: string;
  categoryId?: string;
};

export type MoveDto = {
  folderId?: {
    [cle: string]: unknown;
  } | null;
};

export type PostponeDto = {
  dueDate: string;
  reason: string;
};

export type ConveneDto = {
  /** Délai non respecté : justification de 20 caractères. */
  lateJustification?: string;
};

export type RespondDto = {
  accept: boolean;
  /** Motif de refus, 20 caractères. */
  reason?: string;
};

export type AttendDto = {
  userId: string;
  mode: "present" | "video" | "proxy" | "excused" | "absent";
  /** Clé d’idempotence (saisie hors ligne). */
  clientKey?: string;
  /** Heure de l’appareil. */
  deviceAt?: string;
};

export type ProxyDto = {
  from: string;
  to: string;
  document?: string;
};

export type RecuseDto = {
  userId: string;
  itemId: string;
};

export type RectifiesDto = {
  decisionId: string;
  kind: "rectifie" | "annule";
  /** Motif de 20 caractères au moins. */
  reason: string;
};

export type ProposeDecisionDto = {
  title: string;
  text: string;
  /** Clé d’objet (tiers, entité, catégorie) pour les récusations. */
  objectKey?: string;
  rectifies?: RectifiesDto;
};

export type AmendDecisionDto = {
  title?: string;
  text?: string;
};

export type VoteLineDto = {
  userId: string;
  vote: "for" | "against" | "abstain";
  /** Mandant représenté par procuration. */
  onBehalfOf?: string;
};

export type VoteDto = {
  mode: "nominal" | "totals";
  votes?: Array<VoteLineDto>;
  for?: number;
  against?: number;
  abstain?: number;
  presidentVote?: "for" | "against";
};

export type DecisionReasonDto = {
  /** 20 caractères au moins. */
  reason: string;
};

export type DecisionLinkDto = {
  type: "risk" | "control" | "policy" | "obligation";
  id: string;
  /** Retirer le lien (motif requis). */
  remove?: boolean;
  reason?: string;
};

export type ImportDecisionDto = {
  originalReference: string;
  title: string;
  text: string;
  sessionDate: string;
};

export type ImportDecisionsDto = {
  items: Array<ImportDecisionDto>;
};

export type ProposeDelegationDto = {
  kind?: "delegation" | "substitution";
  delegatorId: string;
  delegateId: string;
  /** Catalogue P-GOV-40 : policy.approve, risk-acceptance.approve, risk.validate. */
  acts: Array<string>;
  entityIds: Array<string>;
  /** Seuil inclusif (types à valeur). */
  threshold?: number;
  startDate: string;
  /** Fin à 23:59:59, fuseau de l’entité. */
  endDate: string;
  reason: string;
};

export type ImportDelegationDto = {
  reference: string;
  delegatorId: string;
  delegateId: string;
  acts: Array<string>;
  entityIds: Array<string>;
  threshold?: number;
  startDate: string;
  endDate?: string;
};

export type ImportDelegationsDto = {
  items: Array<ImportDelegationDto>;
};

export type DelegationReasonDto = {
  reason: string;
};

export type GuestDto = {
  email: string;
  name: string;
};

export type LevelDto = {
  level: "instance" | "session";
  /** Requis pour élargir (Séance → Instance), 20 caractères. */
  reason?: string;
};

export type TemplateDto = {
  key: string;
  /** Titre dans les deux langues (US-E01-18) ; une chaîne seule est du français. */
  title: {
    [cle: string]: unknown;
  };
  kind: "management" | "board" | "compliance" | "audit-synthesis";
  /** Sections : text, kpis, compliance, audit-synthesis, risks-top, actions-overdue. `title` (et `text` d’une section texte) en { fr, en }. */
  sections: Array<string>;
  /** Défaut true : publiée d’emblée, refus 422 LANGUAGE_VERSION_MISSING sans les deux langues. false : brouillon, la version active ne change pas. */
  publish?: boolean;
};

export type ImportMinutesItemDto = {
  reference: string;
  sessionDate: string;
  /** Fichier d’origine (PDF) en base 64. */
  fileBase64: string;
  originalStatus: string;
};

export type ImportMinutesDto = {
  items: Array<ImportMinutesItemDto>;
};

export type ReviewersDto = {
  reviewers: Array<string>;
};

export type ErratumDto = {
  reason: string;
  correction: string;
};

export type PresignDto = {
  key: string;
  method: "GET" | "PUT";
  /** 60 à 3 600 secondes (défaut 900). */
  expiresIn?: number;
};

export type SignupRequestDto = {
  companyName: string;
  /** Juridiction, fuseau et devise de l’organisation. */
  location: RootLocationDto;
  name: string;
  email: string;
  /** Acceptation des conditions d’utilisation (obligatoire). */
  acceptTerms: boolean;
  /** Champ piège : laissé vide par un humain (masqué dans le formulaire). Une valeur fait ignorer la demande. */
  website?: string;
};

export type SignupConfirmDto = {
  /** Jeton reçu par courriel. */
  token: string;
  /** Nouveau compte : mot de passe choisi. Compte Govern One existant : son mot de passe actuel (inchangé). */
  password: string;
};

export type GroupDto = {
  name: string;
  entityId: string;
  memberIds: Array<string>;
};

export type TargetEntityDto = {
  id: string;
  includeChildren?: boolean;
};

export type TargetDto = {
  entities?: Array<TargetEntityDto>;
  /** Groupes nominatifs. */
  groups?: Array<string>;
  /** Rôles. */
  roles?: Array<string>;
};

export type DistributeDto = {
  target: TargetDto;
  /** Échéance d’attestation AAAA-MM-JJ (obligatoire, sans défaut). */
  dueDate: string;
};

export type AttestDto = {
  channel?: "web" | "mobile";
  /** Clé d’idempotence : un rejeu reçoit le même accusé. */
  idempotencyKey?: string;
};

export type SectionDto = {
  title: string;
  body: string;
};

export type OriginDto = {
  kind: "manual" | "template" | "ai";
  templateId?: string;
  templateVersion?: string;
};

export type CreatePolicyDto = {
  /** Entité propriétaire. */
  entityId: string;
  title: string;
  /** Propriétaire (utilisateur actif). */
  ownerId: string;
  /** P-GOV-22. */
  level: "instance" | "internal";
  /** Entités concernées (au moins une). */
  appliesTo: Array<string>;
  /** Inclure les entités filles. */
  includeChildren?: boolean;
  sections?: Array<SectionDto>;
  origin?: OriginDto;
};

export type ImportPolicyDto = {
  reference: string;
  title?: string;
  entityId?: string;
  ownerId?: string;
  level?: string;
  appliesTo?: Array<string>;
  effectiveDate?: string;
  nextReviewDate?: string;
  sections?: Array<SectionDto>;
  /** Statut dans l’outil d’origine. */
  originalStatus: string;
};

export type ImportPoliciesDto = {
  items: Array<ImportPolicyDto>;
};

export type UpdatePolicyDto = {
  title?: string;
  sections?: Array<SectionDto>;
  ownerId?: string;
  level?: "instance" | "internal";
  appliesTo?: Array<string>;
  includeChildren?: boolean;
};

export type SubmitPolicyDto = {
  /** Relecteurs (P-GOV-23 : au moins 1), distincts des auteurs. */
  reviewers: Array<string>;
  /** Échéance AAAA-MM-JJ (14 jours par défaut). */
  dueDate?: string;
};

export type PolicyCommentDto = {
  text: string;
};

export type PolicyReasonDto = {
  /** Motif de 20 caractères au moins. */
  reason: string;
};

export type ApprovePolicyDto = {
  /** Niveau « instance » : référence de la décision adoptée liée à cette version (ex. CA-2026-004). */
  decisionReference?: string;
};

export type PublishPolicyDto = {
  /** AAAA-MM-JJ, fuseau de l’entité. */
  effectiveDate?: string;
  /** AAAA-MM-JJ. */
  nextReviewDate?: string;
  /** Requis si la date d’entrée en vigueur est passée. */
  retroactiveReason?: string;
};

export type RequestReviewDto = {
  justification: string;
  /** Nouvelle date de revue AAAA-MM-JJ. */
  nextReviewDate: string;
};

export type DpaDto = {
  status: "signed" | "unsigned";
  date?: string;
  version?: string;
  /** Référence du document signé. */
  document?: string;
};

export type SubSubprocessorDto = {
  name: string;
  /** ISO 3166, 2 lettres. */
  country: string;
  service: string;
};

export type NewSubprocessorDto = {
  name: string;
  service: string;
  dataCategories: Array<string>;
  hostingCountry: string;
  purpose: string;
  dpa: DpaDto;
  subprocessors: Array<SubSubprocessorDto>;
  reviewDate: string;
  /** Référence de l’analyse de transfert (QE02-3). */
  transferAnalysisRef?: string;
  /** Raison (20 caractères au moins). */
  reason: string;
  /** Date d’effet prévue. */
  effectiveDate: string;
  /** Remplacement d’urgence (CTO et RSSI). */
  emergency?: boolean;
  /** Identifiant stable. */
  key: string;
};

export type ProposalDto = {
  name: string;
  service: string;
  dataCategories: Array<string>;
  hostingCountry: string;
  purpose: string;
  dpa: DpaDto;
  subprocessors: Array<SubSubprocessorDto>;
  reviewDate: string;
  /** Référence de l’analyse de transfert (QE02-3). */
  transferAnalysisRef?: string;
  /** Raison (20 caractères au moins). */
  reason: string;
  /** Date d’effet prévue. */
  effectiveDate: string;
  /** Remplacement d’urgence (CTO et RSSI). */
  emergency?: boolean;
};

export type SubprocessorReasonDto = {
  reason: string;
};

export type SubprocessorReviewDto = {
  /** Prochaine revue (12 mois par défaut). */
  nextReviewDate?: string;
};

export type SubprocessorResponseDto = {
  text: string;
};

export type EvidenceDto = {
  ref: string;
  date: string;
  kind?: "internal" | "signed-report" | "certificate";
};

export type ClaimDto = {
  section: string;
  text: string;
  owner?: string;
  reviewDate?: string;
  evidence?: EvidenceDto;
  status: "available" | "building" | "roadmap";
  inProduction?: boolean;
};

export type UpdateClaimDto = {
  text?: string;
  owner?: string;
  reviewDate?: string;
  evidence?: EvidenceDto;
  status?: string;
  inProduction?: boolean;
  note?: string;
};

export type TrustReasonDto = {
  reason: string;
};

export type VersionDto = {
  contents?: {
    [cle: string]: unknown;
  };
  quiz?: Array<string>;
  minScore?: number;
};

export type DocumentDto = {
  title: string;
  body: string;
  shareable: boolean;
};

export type NdaDto = {
  text: string;
  /** Conseil ayant validé le texte (QE02-6). */
  counselValidatedBy: string;
};

export type DecideDto = {
  outcome: "accepted" | "partial" | "rejected";
  occurrences: Array<OccurrenceDto>;
  /** Motif de refus : valeur du profil, ou texte de 100 caractères au moins (« non confirmé »). */
  refusalGround?: string;
};

export type RequestDto = {
  addresseeId: string;
  question: string;
  dueDate: string;
};

export type OpenIncidentDto = {
  title: string;
  severity: "S1" | "S2" | "S3" | "S4";
  category: "security" | "availability";
  source: string;
  services?: Array<string>;
  personalData?: boolean;
  tenants?: Array<string>;
};

export type SheetDto = {
  country: string;
  obligations: string;
  deadlinesHours?: Array<number>;
  /** Conseil ayant validé la fiche. */
  validatedBy: string;
  validatedAt: string;
};

export type ServiceStateDto = {
  name: string;
  state: "operational" | "degraded" | "outage" | "maintenance";
};

export type StatusDto = {
  services: Array<ServiceStateDto>;
  message?: string;
  incidentId?: string;
};

export type RolesDto = {
  leadId: string;
  commsId: string;
};

export type EntryDto = {
  kind?: string;
  text: string;
  /** Index de l’entrée rectifiée (la chronologie n’est jamais modifiée). */
  rectifies?: number;
};

export type ClientImpactDto = {
  tenantId: string;
  scope: string;
  from: string;
  to?: string;
  personalData?: boolean;
};

export type DecisionDto = {
  packKey: string;
  obligationKey: string;
  kind: "not-applicable" | "partial" | "derogation";
  justification: string;
  /** Périmètre restreint (applicable partiellement). */
  scope?: string;
  derogation?: DerogationDto;
};

export type ResolveDto = {
  /** Instant de remise en service (ISO 8601). */
  at?: string;
};

export type PostmortemDto = {
  summary: string;
  actions: Array<string>;
};

export type DetectionMissDto = {
  cause: string;
  missingIndicator: string;
};

export type CommunicationDto = {
  kind?: "initial" | "update" | "closure";
  scope: string;
  impact: string;
  startedAt: string;
  nextUpdateAt?: string;
  /** Clients ; par défaut, les clients touchés. */
  tenants?: Array<string>;
};

export type PersonDto = {
  id: string;
  email: string;
};

export type PeriodDto = {
  from: string;
  to: string;
};

export type AlertDto = {
  indicator: string;
  severity: "S1" | "S2" | "S3" | "S4";
  component?: string;
  threshold?: string;
  environment: string;
  message?: string;
};

export type ReadOnlyDto = {
  active: boolean;
  cause?: string;
  component?: string;
};

export type DrStartDto = {
  kind: "restore-full" | "restore-tenant" | "failover" | "failback";
  /** Écart d’horloge mesuré entre sites (ms). */
  clockSkewMs?: number;
};

export type DrStepDto = {
  name: string;
};

export type SampleDto = {
  size: number;
  valid: number;
};

export type DrIntegrityDto = {
  backupSha256Before: string;
  backupSha256After: string;
  counts: {
    [cle: string]: unknown;
  };
  sample: SampleDto;
};

export type DrVerifyDto = {
  reference: string;
  /** Contenu du rapport à vérifier. */
  body: string;
};

export type OpenExitDto = {
  tenantId: string;
  reason: "subscription-end" | "deletion-request";
};

export type AckDto = {
  comment?: string;
};

export type ConfirmDto = {
  /** Confirmation écrite de la destruction (20 caractères). */
  text: string;
};

export type AiPolicyDto = {
  text: string;
};

export type KillDto = {
  active: boolean;
  /** Client ; sans valeur : coupe-circuit global. */
  tenantId?: string;
};

export type CommitmentDto = {
  reference: string;
  version: string;
};

export type EnableAiDto = {
  /** Identifiant du fournisseur au registre des sous-traitants. */
  providerKey: string;
  region: string;
  retention: string;
  acceptPolicyVersion: number;
  functions?: Array<string>;
};

export type ExpectedDto = {
  targetType: "control" | "obligation";
  targetId: string;
  entityId: string;
  label: string;
  frequency: "once" | "monthly" | "quarterly" | "semiannual" | "annual";
  evidenceType?: {
    [cle: string]: unknown;
  };
};

export type HoldObjectDto = {
  type: string;
  id: string;
};

export type HoldDto = {
  /** Motif de 20 caractères. */
  reason: string;
  origin?: "manual" | "incident" | "litigation" | "person-request" | "investigation";
  objects: Array<HoldObjectDto>;
};

export type LiftDto = {
  /** Référence de la décision de levée. */
  decisionRef: string;
};

export type QualifyDto = {
  nature: Array<"confidentiality" | "integrity" | "availability">;
  dataCategories: Array<string>;
  personCategories: Array<string>;
  persons: PersonsDto;
  consequences: string;
  measures: string;
  likelihood: number;
  impact: number;
};

export type EvidenceLinkDto = {
  type: "control" | "obligation" | "action" | "requirement" | "risk" | "decision" | "policy";
  id: string;
  /** Retirer le lien (motif de 20 caractères). */
  remove?: boolean;
  reason?: string;
};

export type ValidityDto = {
  validUntil?: {
    [cle: string]: unknown;
  };
  /** « Sans échéance » explicite (Q8.3). */
  noExpiry?: boolean;
};

export type ExportDto = {
  entityId?: string;
  from?: string;
  to?: string;
  /** Types de preuve (qualification). */
  types?: Array<string>;
  /** Date d’arrêté pour la validité des preuves. */
  cutoff: string;
};

export type RequirementRefDto = {
  frameworkKey: string;
  code: string;
};

export type SelectionDto = {
  entityId?: string;
  requirements?: Array<RequirementRefDto>;
  controlIds?: Array<string>;
  missionId?: string;
};

export type AuditPackDto = {
  selection: SelectionDto;
  /** 20 caractères au moins. */
  reason: string;
};

export type CreateRequestDto = {
  entityId: string;
  targets?: Array<TargetDto>;
  /** Contributeur interne. */
  contributorId?: string;
  /** Contributeur externe : un lien de dépôt lui est envoyé. */
  externalEmail?: string;
  dueDate: string;
  message: string;
};

export type LinkTargetDto = {
  type: string;
  id: string;
};

export type AcceptDto = {
  type?: string;
  periodFrom?: string;
  periodTo?: string;
  classification?: "internal" | "confidential";
  link?: LinkTargetDto;
};

export type LinkDto = {
  type: string;
  id: string;
};

export type CreateActionDto = {
  entityId: string;
  title: string;
  description?: {
    [cle: string]: unknown;
  };
  /** Responsable : utilisateur actif. */
  ownerId: string;
  dueDate: string;
  priority?: "low" | "medium" | "high" | "critical";
  origin?: OriginDto;
  links?: Array<LinkDto>;
  /** Action mère (un seul niveau ; échéance au plus tard celle de la mère). */
  parentId?: {
    [cle: string]: unknown;
  };
  /** Brouillon : ni notification ni relance, visible du seul créateur. */
  draft?: boolean;
};

export type ProgressDto = {
  status?: "open" | "in-progress" | "blocked";
  progress?: number;
  /** Point d’avancement ; 20 caractères pour un blocage. */
  text: string;
};

export type ClosureDto = {
  summary: string;
  evidenceIds: Array<string>;
};

export type ValidateDto = {
  accept: boolean;
  reason?: string;
};

export type CancelDto = {
  reason: string;
};

export type OfficialTranslationDto = {
  reference: string;
  url: string;
  /** Empreinte SHA-256 de la capture. */
  sha256: string;
};

export type TranslationDto = {
  language: "fr" | "en";
};

export type TranslationReviewDto = {
  outcome: "accepted" | "changes-requested";
  comment?: string;
};

export type RelationSourceDto = {
  reference: string;
  sourceKey?: string;
};

export type RelationDto = {
  from: string;
  to: string;
  type: "prevails" | "complements" | "equivalent" | "conflicts";
  source: RelationSourceDto;
};

export type RelationRevisionDto = {
  type?: "prevails" | "complements" | "equivalent" | "conflicts";
  withdraw?: boolean;
  source?: RelationSourceDto;
  reason: string;
};

export type TemplateFieldsDto = {
  fields: {
    [cle: string]: unknown;
  };
};

export type TemplateReasonDto = {
  reason: string;
};

export type PackRightDto = {
  /** Éditions qui incluent le pack (clés du registre des Éditions). */
  editions: Array<string>;
  /** Option premium nécessaire hors de ces Éditions (nommée dans les refus). */
  option?: {
    [cle: string]: unknown;
  };
};

export type PackGrantDto = {
  tenantId: string;
  packKey: string;
  /** Référence contractuelle ou motif. */
  reason: string;
  effectiveFrom?: string;
  until?: {
    [cle: string]: unknown;
  };
};

export type GrantDecisionDto = {
  approve: boolean;
};

export type GrantRevokeDto = {
  reason: string;
};

export type WatchEntryDto = {
  key: string;
  jurisdiction: "CI" | "SN" | "CM" | "BJ" | "TG" | "BF" | "ML" | "NE" | "GA" | "GH" | "OHADA" | "UEMOA" | "CEMAC" | "CIMA" | "INTL" | "UNIVERSAL";
  legalOrder: "national" | "regional" | "international" | "universal";
  name: string;
  url: string;
  cadenceDays?: number;
  /** SLA de détection en jours ouvrés (P-REG-03). */
  detectionSlaDays?: number;
  /** Compte plateforme actif responsable de la veille. */
  ownerSub: string;
  /** Jours fériés (AAAA-MM-JJ), qualifiés après seconde approbation. */
  holidays?: Array<string>;
  /** Contrôle automatique d’empreinte (D10.5, QE10-1). */
  autoCheck?: boolean;
};

export type WatchParamDto = {
  param: "cadenceDays" | "detectionSlaDays";
  value: number;
  /** Date d’effet. */
  from: string;
};

export type WatchApproveDto = {
  approve: boolean;
};

export type WatchCalendarDto = {
  holidays: Array<string>;
};

export type WatchOwnerDto = {
  ownerSub: string;
};

export type WatchStatusDto = {
  status: "active" | "suspended";
  reason: string;
};

export type WatchConsultDto = {
  /** Date et heure UTC, non futures. */
  at: string;
  result: "nothing-new" | "new-text" | "modified" | "inaccessible";
  comment?: {
    [cle: string]: unknown;
  };
  /** Capture (texte), dont seule l’empreinte SHA-256 est conservée ici. */
  capture?: {
    [cle: string]: unknown;
  };
  /** Date de publication officielle du texte détecté (résultat new-text). */
  publishedAt?: {
    [cle: string]: unknown;
  };
};

export type WatchDetectionDto = {
  /** Texte source enregistré (E10-01.1). */
  sourceKey: string;
};

export type WatchQualifyDto = {
  outcome: "no-effect" | "new-text" | "modification";
  justification?: {
    [cle: string]: unknown;
  };
  publishedAt?: {
    [cle: string]: unknown;
  };
  sourceKey?: {
    [cle: string]: unknown;
  };
};

export type PackReviewSettingsDto = {
  /** Owner du pack (compte plateforme actif). */
  ownerSub?: string;
  /** SLA de mise à jour en jours calendaires (P-REG-04). */
  updateSlaDays?: number;
};

export type PackAttestDto = {
  comment?: {
    [cle: string]: unknown;
  };
};

export type KpiFormulaDto = {
  /** Règles de calcul par indicateur (texte), seules les règles modifiées. */
  rules: {
    [cle: string]: unknown;
  };
  reason: string;
};

export type KpiFormulaDecisionDto = {
  approve: boolean;
};

export type Habilitation = {
  code: "CI" | "SN" | "CM" | "BJ" | "TG" | "BF" | "ML" | "NE" | "GA" | "GH" | "OHADA" | "UEMOA" | "CEMAC" | "CIMA" | "INTL" | "UNIVERSAL";
  from: string;
  until?: {
    [cle: string]: unknown;
  };
};

export type ExpertDto = {
  /** Identifiant du compte plateforme. */
  sub: string;
  name: string;
  jurisdictions: Array<Habilitation>;
};

export type ConflictDto = {
  /** Juridiction ou clé de texte source. */
  scope: string;
  note: string;
};

export type SourceDto = {
  key: string;
  title: string;
  jurisdiction: "CI" | "SN" | "CM" | "BJ" | "TG" | "BF" | "ML" | "NE" | "GA" | "GH" | "OHADA" | "UEMOA" | "CEMAC" | "CIMA" | "INTL" | "UNIVERSAL";
  legalOrder: "national" | "regional" | "international" | "universal";
  level: "constitution" | "treaty" | "law" | "ordinance" | "decree" | "order" | "regulation" | "circular" | "instruction" | "standard" | "guidance";
  language: "fr" | "en" | "pt" | "es" | "ar";
  officialReference: string;
  adoptedAt?: {
    [cle: string]: unknown;
  };
  effectiveAt?: {
    [cle: string]: unknown;
  };
};

export type CaptureDto = {
  url: string;
  consultedAt: string;
  /** Texte capturé (empreinte SHA-256 conservée). */
  text: string;
};

export type RightsDto = {
  reuse: "public" | "licensed" | "restricted";
  attribution: string;
  restitution: "full" | "excerpt" | "reference";
};

export type LifecycleDto = {
  status: "amended" | "replaced" | "repealed";
  at: string;
  reason: string;
  replacedBy?: {
    [cle: string]: unknown;
  };
};

export type ControlRef = {
  key: string;
  title: string;
};

export type ObligationDto = {
  title?: string;
  statement?: string;
  article?: string;
  actor?: string;
  frequency?: "event" | "once" | "monthly" | "quarterly" | "semiannual" | "annual" | "continuous";
  criticality?: "low" | "medium" | "high" | "critical";
  type?: "do" | "dont" | "declare" | "keep" | "publish" | "designate" | "train" | "assess";
  controls?: Array<ControlRef>;
  evidence?: Array<string>;
  risks?: Array<string>;
  indicators?: Array<string>;
  /** Politique attendue (E03-06). */
  expectsPolicy?: boolean;
  /** Expression d’applicabilité (E11-11) : { attr, op, values } ou { and | or : [...] } ou { not }. */
  applicability?: {
    [cle: string]: unknown;
  };
  /** Types d’assujettis visés (repli d’applicabilité). */
  subjectTypes?: Array<string>;
  effectiveFrom?: string;
  effectiveUntil?: string;
  theme?: string;
  /** Justification de l’expert : aucun élément type publié (E11-03.1). */
  unmappableReason?: string;
  sourceKey: string;
  key?: string;
  /** Langue du libellé (E10-18), ISO 639-1 acceptée (fr, en) ; par défaut celle de la source si acceptée. */
  language?: string;
};

export type ImportDto = {
  /** Analyse à blanc (E10-10.1) sans écriture. */
  dryRun: boolean;
  batch: string;
  items: Array<ObligationDto>;
};

export type LegacyFileDto = {
  name: string;
  /** SHA-256 du fichier d’origine. */
  sha256: string;
};

export type LegacySourceDto = {
  title: string;
  jurisdiction: string;
  legalOrder: string;
  level: string;
  language: string;
  officialReference: string;
  adoptedAt?: {
    [cle: string]: unknown;
  };
};

export type LegacyItemDto = {
  title?: string;
  statement?: string;
  article?: string;
  actor?: string;
  frequency?: "event" | "once" | "monthly" | "quarterly" | "semiannual" | "annual" | "continuous";
  criticality?: "low" | "medium" | "high" | "critical";
  type?: "do" | "dont" | "declare" | "keep" | "publish" | "designate" | "train" | "assess";
  controls?: Array<ControlRef>;
  evidence?: Array<string>;
  risks?: Array<string>;
  indicators?: Array<string>;
  /** Politique attendue (E03-06). */
  expectsPolicy?: boolean;
  /** Expression d’applicabilité (E11-11) : { attr, op, values } ou { and | or : [...] } ou { not }. */
  applicability?: {
    [cle: string]: unknown;
  };
  /** Types d’assujettis visés (repli d’applicabilité). */
  subjectTypes?: Array<string>;
  effectiveFrom?: string;
  effectiveUntil?: string;
  theme?: string;
  /** Justification de l’expert : aucun élément type publié (E11-03.1). */
  unmappableReason?: string;
  sourceKey: string;
  key?: string;
  /** Langue du libellé (E10-18), ISO 639-1 acceptée (fr, en) ; par défaut celle de la source si acceptée. */
  language?: string;
  /** Numéro de ligne du fichier. */
  row?: number;
  /** Texte source à créer s’il est inconnu. */
  source?: LegacySourceDto;
};

export type LegacyImportDto = {
  file: LegacyFileDto;
  /** Analyse à blanc, sans écriture. */
  dryRun?: boolean;
  items: Array<LegacyItemDto>;
};

export type ImportCancelDto = {
  reason: string;
};

export type ContentDto = {
  title?: string;
  statement?: string;
  article?: string;
  actor?: string;
  frequency?: "event" | "once" | "monthly" | "quarterly" | "semiannual" | "annual" | "continuous";
  criticality?: "low" | "medium" | "high" | "critical";
  type?: "do" | "dont" | "declare" | "keep" | "publish" | "designate" | "train" | "assess";
  controls?: Array<ControlRef>;
  evidence?: Array<string>;
  risks?: Array<string>;
  indicators?: Array<string>;
  /** Politique attendue (E03-06). */
  expectsPolicy?: boolean;
  /** Expression d’applicabilité (E11-11) : { attr, op, values } ou { and | or : [...] } ou { not }. */
  applicability?: {
    [cle: string]: unknown;
  };
  /** Types d’assujettis visés (repli d’applicabilité). */
  subjectTypes?: Array<string>;
  effectiveFrom?: string;
  effectiveUntil?: string;
  theme?: string;
  /** Justification de l’expert : aucun élément type publié (E11-03.1). */
  unmappableReason?: string;
};

export type ReviewDto = {
  approve: boolean;
  comment?: string;
};

export type PackDto = {
  key: string;
  title: string;
  jurisdiction: "CI" | "SN" | "CM" | "BJ" | "TG" | "BF" | "ML" | "NE" | "GA" | "GH" | "OHADA" | "UEMOA" | "CEMAC" | "CIMA" | "INTL" | "UNIVERSAL";
  scope: string;
  /** Langue de la fiche (E11-18). */
  language?: "fr" | "en" | "pt" | "es" | "ar";
  /** Domaines couverts par la version. */
  domainsCovered?: Array<string>;
  /** Domaines non couverts, affichés sur la fiche. */
  domainsNotCovered?: Array<string>;
};

export type PackTranslationDto = {
  language: "fr";
  title: string;
  scope: string;
};

export type ComposeDto = {
  obligations: Array<string>;
  maturity?: "draft" | "beta" | "stable";
};

export type PublishDto = {
  effectiveDate: string;
  notes?: {
    [cle: string]: unknown;
  };
};

export type ActivateDto = {
  /** 1 à 5 entités en synchrone ; au-delà, traitement par lots. */
  entityIds: Array<string>;
  /** Version épinglée ; par défaut, la version en vigueur. */
  version?: number;
};

export type DeactivateDto = {
  reason: string;
  date?: string;
};

export type ObligationLinkDto = {
  objectType: "policy" | "control" | "risk" | "requirement" | "action" | "evidence" | "decision";
  objectId: string;
  entityId: string;
  remove?: boolean;
  reason?: string;
};

export type AnnotationDto = {
  entityId: string;
  kind: "note" | "interpretation" | "procedure";
  /** 2 000 caractères au plus (P-MOT-23) ; 422 au-delà. */
  text: string;
  tags?: Array<string>;
  procedureRef?: string;
};

export type OverlayReasonDto = {
  /** Motif (20 caractères). */
  reason: string;
};

export type RequirementDto = {
  entityId: string;
  title: string;
  description: string;
  theme: string;
  criticality: "low" | "medium" | "high" | "critical";
  ownerId: string;
  dueDate: string;
  /** Obligations précisées (R5) ; vide : exigence autonome. */
  refines?: Array<string>;
};

export type RequirementStatusDto = {
  status: "open" | "done";
};

export type ArbitrationDto = {
  option: "apply-a" | "apply-b" | "apply-both" | "undecided";
  /** 20 caractères au moins (P-MOT-10). */
  reason: string;
};

export type InstantiateDto = {
  entityId: string;
  /** Seconde instance (R6) : confirmation explicite. */
  confirmDuplicate?: boolean;
  /** Motif de 20 caractères (P-MOT-10) pour une seconde instance. */
  reason?: string;
};

export type UpgradeBatchDto = {
  instanceIds: Array<string>;
};

export type UpgradeDto = {
  /** Choix par champ en conflit : template ou instance. */
  resolutions?: {
    [cle: string]: unknown;
  };
};

export type ImportConfirmDto = {
  mode: "all-or-nothing" | "valid-only";
  /** Version de l’avis de droits acceptée (P-CTL-34). */
  rightsNoticeVersion?: number;
  /** Décision par ligne pour les doublons probables : skip ou create. */
  duplicates?: {
    [cle: string]: unknown;
  };
  /** Confirmation explicite d’un fichier déjà importé. */
  confirmReimport?: boolean;
};

export type ActivateBatchDto = {
  controlIds: Array<string>;
  /** false : récapitulatif ; true : activation. */
  confirm?: boolean;
};

export type PieceDto = {
  index: number;
  /** SHA-256 du fichier envoyé. */
  sha256: string;
  /** Session d’envoi par blocs (E08-10) finalisée. */
  uploadId?: string;
  evidenceId?: string;
  /** Date de prise de vue (information). */
  deviceCapturedAt?: {
    [cle: string]: unknown;
  };
  /** Horloge de l’appareil à l’envoi (écart signalé au-delà de 5 min). */
  deviceSentAt?: {
    [cle: string]: unknown;
  };
};

export type SyncResultDto = {
  index: number;
  label: string;
  outcome: "pass" | "fail" | "na";
  comment?: {
    [cle: string]: unknown;
  };
};

export type SyncSubmitDto = {
  conclusion: "effective" | "partially-effective" | "ineffective";
  summary: string;
};

export type SyncDto = {
  pieces?: Array<PieceDto>;
  results?: Array<SyncResultDto>;
  submit?: SyncSubmitDto;
};

export type CreateControlDto = {
  title?: string;
  objective?: string;
  description?: {
    [cle: string]: unknown;
  };
  type?: "preventive" | "detective" | "corrective";
  nature?: "manual" | "semi-automated" | "automated";
  frequency?: "event" | "daily" | "weekly" | "monthly" | "quarterly" | "semiannual" | "annual";
  /** Contrôle clé. */
  key?: boolean;
  ownerId?: string;
  riskIds?: Array<string>;
  /** Obligations applicables à l’entité (E10). */
  obligationKeys?: Array<string>;
  entityId: string;
};

export type ImportControlsDto = {
  entityId: string;
  /** CSV « ; » : title;objective;type;nature;frequency;key;ownerEmail[;description]. */
  csv: string;
  dryRun: boolean;
};

export type ControlFieldsDto = {
  title?: string;
  objective?: string;
  description?: {
    [cle: string]: unknown;
  };
  type?: "preventive" | "detective" | "corrective";
  nature?: "manual" | "semi-automated" | "automated";
  frequency?: "event" | "daily" | "weekly" | "monthly" | "quarterly" | "semiannual" | "annual";
  /** Contrôle clé. */
  key?: boolean;
  ownerId?: string;
  riskIds?: Array<string>;
  /** Obligations applicables à l’entité (E10). */
  obligationKeys?: Array<string>;
};

export type UpdateControlDto = {
  title?: string;
  objective?: string;
  description?: {
    [cle: string]: unknown;
  };
  type?: "preventive" | "detective" | "corrective";
  nature?: "manual" | "semi-automated" | "automated";
  frequency?: "event" | "daily" | "weekly" | "monthly" | "quarterly" | "semiannual" | "annual";
  /** Contrôle clé. */
  key?: boolean;
  ownerId?: string;
  riskIds?: Array<string>;
  /** Obligations applicables à l’entité (E10). */
  obligationKeys?: Array<string>;
  reason: string;
};

export type ReassignControlDto = {
  reason: string;
  ownerId: string;
};

export type PlanDto = {
  entityId: string;
  packKey: string;
};

export type StartDto = {
  /** Nombre d’éléments de la population. */
  population: number;
};

export type ResultDto = {
  index: number;
  label: string;
  outcome: "pass" | "fail" | "na";
  comment?: {
    [cle: string]: unknown;
  };
  evidenceIds?: Array<string>;
};

export type ResultsDto = {
  results: Array<ResultDto>;
};

export type SubmitTestDto = {
  conclusion: "effective" | "partially-effective" | "ineffective";
  summary: string;
  evidenceIds: Array<string>;
};

export type ReviewTestDto = {
  outcome: "validated" | "returned";
  comment?: string;
};

export type DeficiencyDto = {
  controlId: string;
  source: "audit" | "self-assessment";
  title: string;
  severity: "low" | "medium" | "high" | "critical";
  cause?: string;
  recommendation?: string;
};

export type QualifyDeficiencyDto = {
  severity: "low" | "medium" | "high" | "critical";
  cause: string;
  recommendation: string;
  /** Requis si la gravité s’écarte de la proposition. */
  reason?: string;
};

export type RetestDto = {
  dueDate: string;
};

export type LaunchCsaDto = {
  name: string;
  entityId: string;
  /** Inclure les entités filles. */
  includeChildren?: boolean;
  /** Catégories de contrôles ; vide = toutes. */
  categories?: Array<"preventive" | "detective" | "corrective">;
  /** Début de la période attestée. */
  periodFrom: string;
  periodTo: string;
  /** Échéance des réponses (défaut : dans 21 jours, P-CTL-25). */
  dueDate?: string;
  /** Clôture automatique en fin de journée (défaut : échéance + 7 jours, après l’escalade). */
  endDate?: string;
};

export type CsaCloseDto = {
  reason?: string;
};

export type CsaAnswerDto = {
  value: "works" | "not-working" | "not-applicable";
  /** Obligatoire (20 caractères) pour « ne fonctionne pas » (commentaire) et « non applicable » (motif). */
  comment?: {
    [cle: string]: unknown;
  };
  /** Preuves disponibles (E08-05) ; au moins une pour « fonctionne comme prévu ». */
  evidenceIds?: Array<string>;
};

export type CsaReassignDto = {
  ownerId: string;
  /** Motif de 20 caractères au moins (journalisé). */
  reason: string;
};

export type OpenUploadDto = {
  entityId: string;
  name: string;
  contentType: string;
  size: number;
  /** SHA-256 du fichier entier (hexadécimal). */
  sha256: string;
};

export type RetentionDto = {
  /** Motif (20 caractères). */
  reason: string;
  /** Durée de conservation des signalements clos, en mois (1 à 360). */
  months: number;
};

export type SettingsDto = {
  currency: string;
  declarationThreshold: string;
  approvalThreshold: string;
  annualCapPerThirdParty: string;
  approverMode: "manager" | "compliance";
  /** Requis pour modifier (20 caractères). */
  reason?: string;
};

export type DesignationDto = {
  candidateId: string;
  role: "resp" | "deputy";
};

export type ThirdPartyDto = {
  name: string;
  type: "public-official" | "client" | "supplier" | "partner" | "other";
  organisation?: {
    [cle: string]: unknown;
  };
};

export type GiftDto = {
  entityId: string;
  direction: "given" | "received";
  kind: "gift" | "invitation" | "hospitality" | "travel" | "donation";
  thirdParty: ThirdPartyDto;
  date: string;
  amount: string;
  currency: string;
  description: string;
};

export type GiftDecisionDto = {
  outcome: "approved" | "refused";
  reason?: string;
};

export type CoiDto = {
  entityId: string;
  nature: "financial" | "family" | "function" | "association" | "other";
  description: string;
  counterparty?: {
    [cle: string]: unknown;
  };
};

export type RecusalDto = {
  thirdParties?: Array<string>;
  instanceIds?: Array<string>;
  categoryIds?: Array<string>;
  keywords?: Array<string>;
};

export type QualifyCoiDto = {
  level: "none" | "potential" | "actual";
  measures: string;
  recusal?: RecusalDto;
};

export type EndCoiDto = {
  endedAt: string;
};

export type LaunchDeclarationCampaignDto = {
  name: string;
  type: "gifts" | "conflicts" | "both";
  /** Population : { entities: [{ id, includeChildren }], groups: [id], roles: [id] }. */
  target: {
    [cle: string]: unknown;
  };
  startDate: string;
  /** Au moins 1 jour après le début et après le jour du lancement. */
  endDate: string;
  /** Modèle de relance { fr, en } ajouté aux messages. */
  reminderMessage?: {
    [cle: string]: unknown;
  };
};

export type TrainingDto = {
  title: string;
  /** Liens https par langue : { fr: { url }, en: { url } } ; le français est exigé (P-SIG-11). */
  contents: {
    [cle: string]: unknown;
  };
  /** Questions à choix : { text, choices[], answer } ; la bonne réponse reste côté serveur. */
  quiz?: Array<string>;
  /** Score minimal (1 à 100), exigé avec un questionnaire ; aucune valeur par défaut. */
  minScore?: number;
};

export type AssignDto = {
  userId: string;
};

export type AddRecipientsDto = {
  userIds: Array<string>;
  dueDate: string;
};

export type AnswerDto = {
  body: string;
  channel: string;
  sentAt: string;
  signer: string;
};

export type SubmitDto = {
  /** Réponses { questionId: index } ; complètent celles déjà validées une à une. */
  answers?: {
    [cle: string]: unknown;
  };
};

export type ControlLinkDto = {
  controlId: string;
};

export type CountryDto = {
  /** Niveau saisi par l’organisation ; aucun indice fourni. */
  level: string;
  /** Source citée, 3 caractères au moins. */
  source: string;
};

export type QualifyReportDto = {
  admissible: boolean;
  reason: string;
  concernedUserIds?: Array<string>;
  investigatorId?: {
    [cle: string]: unknown;
  };
};

export type MessageDto = {
  body: string;
};

export type ConcludeDto = {
  outcome: "substantiated" | "partially" | "unsubstantiated";
  summary: string;
};

export type WbUploadDto = {
  name: string;
  contentType: string;
  size: number;
  /** SHA-256 du fichier. */
  sha256: string;
};

export type IdentityDto = {
  method: "identity-document" | "known-channel" | "control-questions" | "other";
  date: string;
  conclusive: boolean;
  reason?: string;
  mandate?: MandateDto;
};

export type FileReportDto = {
  category: "corruption" | "fraud" | "harassment" | "discrimination" | "safety" | "conflict-of-interest" | "other";
  description: string;
  factsDate?: {
    [cle: string]: unknown;
  };
  anonymous: boolean;
  /** Jeton d’idempotence à usage unique obtenu avec le formulaire. */
  idempotencyToken?: string;
  /** Langue du texte, déclarée par le déposant (information du référent). */
  textLanguage?: string;
  /** Jetons d’envoi des pièces (5 au plus). */
  attachments?: Array<string>;
  identity?: IdentityDto;
  lang?: "fr" | "en" | "pt";
};

export type FollowDto = {
  code: string;
  secret: string;
};

export type ReporterMessageDto = {
  code: string;
  secret: string;
  body: string;
  /** Signaler des représailles (E07-07.2). */
  retaliation?: boolean;
};

export type ImportFrameworkDto = {
  key: string;
  title?: string;
  publisher?: string;
  label: string;
  /** CSV « ; » : code;title;text;parent. */
  csv: string;
  dryRun: boolean;
  /** Requis à la création (E06-10). */
  origin?: OriginDto;
};

export type AssessDto = {
  entityId: string;
  target: TargetDto;
  status: "compliant" | "partially" | "non-compliant" | "not-applicable" | "not-assessed";
  justification: string;
  evidenceIds?: Array<string>;
  controlIds?: Array<string>;
  /** Origine de la conclusion : seule « human » est admise. */
  generatedBy?: string;
};

export type DerogationDto = {
  entityId: string;
  target: TargetDto;
  reason: string;
  compensatingMeasure: string;
  from: string;
  until: string;
};

export type ElementDto = {
  type: "requirement" | "obligation";
  /** Exigence : clé du référentiel. */
  frameworkKey?: string;
  /** Exigence : version (défaut : la dernière). */
  version?: number;
  /** Code de l’exigence ou clé de l’obligation. */
  code: string;
};

export type ProposeMappingDto = {
  entityId: string;
  a: ElementDto;
  b: ElementDto;
  kind: "equivalent" | "partial";
  /** 20 caractères au moins. */
  justification: string;
};

export type RevokeMappingDto = {
  /** 20 caractères au moins. */
  reason: string;
};

export type OpenInspectionDto = {
  entityId: string;
  /** Autorité, texte libre (1 à 200 caractères) : aucune liste d’autorités. */
  authority: string;
  authorityReference?: string;
  startDate: string;
  endDate: string;
  /** 20 à 2 000 caractères. */
  subject: string;
};

export type FindingDto = {
  title: string;
  entityId?: string;
  /** Référence attendue (norme, procédure). */
  criterion: string;
  /** Situation constatée. */
  condition: string;
  cause: string;
  effect: string;
  severity: "low" | "medium" | "high" | "critical";
  recommendation: string;
  auditeeId: string;
  workpaperIds: Array<string>;
};

export type NoteDto = {
  text: string;
};

export type CreateChecklistDto = {
  /** Toute valeur autre que « human » : 403 AI_WRITE_FORBIDDEN. */
  generatedBy?: string;
  /** Toujours refusé : 422 NO_CERTIFICATION_STATUS (aucun statut de certification). */
  certificationStatus?: {
    [cle: string]: unknown;
  };
  entityId: string;
  /** Référentiel actif de l’organisation. */
  frameworkKey: string;
  /** 1 à 100 caractères. */
  name: string;
  /** Échéance visée en texte libre (audit externe, certification, inspection) : 1 à 100 caractères. */
  targetLabel: string;
  targetDate: string;
};

export type ManualItemDto = {
  /** Toute valeur autre que « human » : 403 AI_WRITE_FORBIDDEN. */
  generatedBy?: string;
  /** Toujours refusé : 422 NO_CERTIFICATION_STATUS (aucun statut de certification). */
  certificationStatus?: {
    [cle: string]: unknown;
  };
  /** 1 à 200 caractères. */
  title: string;
  ownerId: string;
  dueDate: string;
};

export type DeclareReadyDto = {
  /** Toute valeur autre que « human » : 403 AI_WRITE_FORBIDDEN. */
  generatedBy?: string;
  /** Toujours refusé : 422 NO_CERTIFICATION_STATUS (aucun statut de certification). */
  certificationStatus?: {
    [cle: string]: unknown;
  };
  /** Pièce déposée (E08-05). */
  evidenceId?: string;
  /** Note de 20 caractères au moins, à défaut de pièce. */
  note?: string;
};

export type FreezeDto = {
  /** 20 caractères au moins. */
  reason: string;
};

export type OpenSessionDto = {
  /** Calendrier de revue (E06-07.1). */
  scheduleId: string;
};

export type SkipDto = {
  /** 20 caractères au moins. */
  reason: string;
};

export type DecisionRefDto = {
  /** Référence d’une décision d’E03-03. */
  reference: string;
};

export type CreateReviewDto = {
  type: "assessments" | "management" | "policy";
  entityId: string;
  /** Revue d’évaluations : { kind: "framework" | "pack", key }. Revue de direction et revue des politiques : sans objet (l’entité ; { kind: "policy" } est refusé 409 DUPLICATE_WITH_POLICY_REVIEW). */
  object?: {
    [cle: string]: unknown;
  };
  /** P-CNF-30 : 1 à 36 mois, 12 par défaut. */
  periodMonths?: number;
  /** Date calendaire du fuseau de l’entité, au plus tôt le jour même. */
  firstDue: string;
  /** Responsable actif ayant l’entité dans son périmètre de conformité. */
  ownerId: string;
  /** Préalerte en jours avant l’échéance (30 par défaut). */
  prealertDays?: number;
};

export type RescheduleReviewDto = {
  periodMonths?: number;
  nextDue?: string;
  /** 20 caractères au moins. */
  reason: string;
};

export type LanguageDto = {
  language: "fr" | "en";
};

export type OpinionDocumentDto = {
  name: string;
  /** Empreinte SHA-256 de la pièce figée. */
  sha256: string;
};

export type ClearanceDto = {
  reference: string;
  counsel: string;
  opinionDate: string;
  conclusion: "acceptable" | "conditional" | "local-hosting-required";
  conditions?: Array<string>;
  /** Échéance de revue ; défaut et maximum : 12 mois après l’avis (P-LOC-01). */
  reviewDue?: string;
  document: OpinionDocumentDto;
  /** Responsable de la décision de direction si l’hébergement local est exigé. */
  decisionOwner?: string;
};

export type VerifyDto = {
  effective: boolean;
  comment: string;
  evidenceIds?: Array<string>;
};

export type ProgramItemDto = {
  key: string;
  title: string;
  entityIds: Array<string>;
  riskIds?: Array<string>;
  /** Justification si aucun risque n’est cité. */
  rationale?: string;
  quarter: 1 | 2 | 3 | 4;
  estimatedDays: number;
};

export type ProgramDto = {
  items: Array<ProgramItemDto>;
  /** Motif de révision d’un programme approuvé. */
  reason?: string;
};

export type MissionDto = {
  title: string;
  entityIds: Array<string>;
  objectives: string;
  scope: string;
  startDate: string;
  endDate: string;
  auditees?: Array<string>;
  /** Délai de réponse de l’audité aux constats (5 à 60 jours, 15 par défaut). */
  responseDays?: number;
  programYear?: number;
  programItemKey?: string;
  /** Justification d’une mission hors programme. */
  reason?: string;
};

export type StepDto = {
  key: string;
  title: string;
  procedure: string;
  riskIds?: Array<string>;
  controlIds?: Array<string>;
  assigneeId?: {
    [cle: string]: unknown;
  };
};

export type WorkProgramDto = {
  steps: Array<StepDto>;
};

export type AuditeesDto = {
  auditees: Array<string>;
};

export type IndependenceDto = {
  independent: boolean;
  statement: string;
};

export type WorkpaperDto = {
  stepKey: string;
  work: string;
  conclusion: string;
  evidenceIds?: Array<string>;
  channel?: "web" | "mobile";
  /** Heure du constat sur le terrain (saisie hors ligne). */
  performedAt?: string;
};

export type WorkpaperUpdateDto = {
  work?: string;
  conclusion?: string;
  evidenceIds?: Array<string>;
};

export type CommentDto = {
  comment?: string;
};

export type FindingUpdateDto = {
  title?: string;
  criterion?: string;
  condition?: string;
  cause?: string;
  effect?: string;
  severity?: "low" | "medium" | "high" | "critical";
  recommendation?: string;
};

export type TextDto = {
  text: string;
};

export type ReportDraftDto = {
  summary: string;
  opinion?: "satisfactory" | "needs-improvement" | "insufficient";
};

export type RecipientDto = {
  userId: string;
  level: "full" | "summary" | "headline";
};

export type DistributionDto = {
  recipients: Array<RecipientDto>;
};

export type ActionDto = {
  title: string;
  ownerId: string;
  dueDate: string;
};

export type ResponseDto = {
  agreement: "agree" | "partially" | "disagree";
  text: string;
  actionPlan?: string;
};

export type ViewDto = {
  /** Clés d’indicateurs, dans l’ordre. */
  widgets: Array<string>;
  activeFilterId?: {
    [cle: string]: unknown;
  } | null;
};

export type FilterDto = {
  name: string;
  entityIds?: Array<string>;
  from?: {
    [cle: string]: unknown;
  };
  to?: {
    [cle: string]: unknown;
  };
  packKey?: {
    [cle: string]: unknown;
  };
  shareWithRole?: "compliance-officer" | "auditor" | "internal-controller" | "contributor";
};

export type ScheduleDto = {
  templateKey: string;
  entityId: string;
  periodicity: "daily" | "weekly" | "monthly" | "quarterly";
  time: string;
  /** 1 = lundi … 7 = dimanche */
  dayOfWeek?: number;
  /** 1 à 31 ; 31 = dernier jour du mois */
  dayOfMonth?: number;
  /** Adresses de connexion d’utilisateurs actifs de l’organisation. */
  recipients: Array<string>;
};

export type ScheduleReasonDto = {
  reason: string;
};

export type KpiDto = {
  key: string;
  label: string;
  /** Mesure du catalogue (GET /kpis/catalog). */
  metric: string;
  params?: {
    [cle: string]: unknown;
  };
  direction: "up" | "down";
  thresholds: {
    [cle: string]: unknown;
  };
};

export type KpiRevisionDto = {
  metric?: string;
  params?: {
    [cle: string]: unknown;
  };
  direction?: "up" | "down";
  thresholds?: {
    [cle: string]: unknown;
  };
  reason: string;
};

export type GenerateDto = {
  templateKey: string;
  entityId: string;
  from: string;
  to: string;
  title?: string;
  /** Langue d’émission (US-E01-18) ; défaut : celle de l’auteur. */
  language?: "fr" | "en";
};

export type ScopeDto = {
  entityIds: Array<string>;
  includeChildren: boolean;
};

export type IndicatorDto = {
  key: string;
  method: "sum" | "weighted" | "worst";
  params?: {
    [cle: string]: unknown;
  };
};

export type ModelDto = {
  name?: string;
  scope?: ScopeDto;
  indicators?: Array<IndicatorDto>;
  presentationCurrency?: "XOF" | "XAF" | "EUR";
  rateRule?: "as-of" | "period-average" | "operation-date";
  period?: PeriodDto;
  rounding?: "iso4217-half-up";
  methodMismatch?: "flag" | "block";
};

export type AttestationDto = {
  reference: string;
  firm: string;
  date: string;
};

export type RunDto = {
  /** Date d’arrêté (passée ou du jour) ; défaut : fin de période ou aujourd’hui. */
  asOf?: string;
  /** Sous-ensemble d’entités ; une entité non autorisée : 403. */
  entityIds?: Array<string>;
};

export type NewTargetDto = {
  name: string;
  parentId: string;
};

export type ProposeDto = {
  duration: DurationDto;
  startEvent: "creation" | "closure" | "end-of-validity" | "last-modification";
  /** Sans avis : « non confirmée par un conseil », aucune purge possible. */
  advice?: AdviceDto;
};

export type RuleDto = {
  key: string;
  title: string;
  kind: "threshold" | "structuring" | "country" | "unusual";
  /** Seuils saisis par l’organisation (aucune valeur légale par défaut). */
  params: {
    [cle: string]: unknown;
  };
};

export type DurationDto = {
  value: number;
  unit: "days" | "months" | "years";
};

export type AdviceDto = {
  kind: "counsel" | "internal-decision";
  label: string;
  date: string;
};

export type ApproveDto = {
  /** Au moins 30 jours après l’approbation. */
  effectiveDate: string;
  /** Motif (20 caractères) si des objets deviennent éligibles. */
  reason?: string;
};

export type ExcludeDto = {
  reason: string;
  objectId: string;
};

export type RestoreDto = {
  from: string;
  comment: string;
  kind?: "minor" | "major";
};

export type ReferenceDto = {
  objectType: string;
  objectId: string;
  frozen?: boolean;
  retentionUntil?: string;
};

export type EntityDto = {
  entityId: string;
};

export type FolderDto = {
  entityId: string;
  name: string;
  parentId?: {
    [cle: string]: unknown;
  } | null;
  /** Restreindre la lecture à ces rôles (jamais au-delà de la matrice). */
  readRoles?: Array<string>;
  /** Restreindre l’édition à ces rôles. */
  editRoles?: Array<string>;
};

export type QualificationDto = {
  /** Attributs du registre (subjectType, sector, regulated, authority, activities, employees). */
  attributes?: {
    [cle: string]: unknown;
  };
  /** Juridictions d’exercice, 5 au plus. */
  exerciseJurisdictions?: Array<string>;
};

export type PlanDecisionItemDto = {
  itemId: string;
  decision: "accepted" | "adapted" | "refused" | "linked" | "skipped";
  /** Motif de refus (20 caractères). */
  reason?: string;
  title?: string;
  objective?: string;
};

export type PlanDecisionsDto = {
  decisions: Array<PlanDecisionItemDto>;
};

export type PlanConfirmDto = {
  /** Empreinte des entrées affichée dans l’aperçu. */
  hash: string;
};

export type PlanAssignDto = {
  /** 500 éléments au plus. */
  itemIds: Array<string>;
  ownerId: string;
  dueDate?: string;
};

export type AdoptDto = {
  /** Version cible publiée. */
  version: number;
};

export type AdoptManyDto = {
  /** Version cible publiée. */
  version: number;
  /** 1 à 5 entités en synchrone. */
  entityIds: Array<string>;
};

export type DiscardDto = {
  /** Version cible publiée. */
  version: number;
  reason: string;
};

export type BatchDto = {
  op: "activate" | "adopt" | "coverage";
  packKey: string;
  /** Version épinglée (activation) ou cible (adoption). */
  version?: number;
  /** 200 entités au plus. */
  entityIds: Array<string>;
  /** Clé d’idempotence (24 h). */
  idempotencyKey: string;
};

export type BundleDto = {
  /** 50 entités au plus. */
  entityIds: Array<string>;
  pack: string;
  at: string;
  mode?: "known" | "retrospective";
  format?: "pdf" | "xlsx";
};

export type ActivateLcbftDto = {
  /** Catégorie d’assujetti déclarée par l’organisation (P-LCB-01). */
  category: string;
  /** Référence du texte cité par le pack. */
  legalReference: string;
};

export type WithdrawDto = {
  /** Date du retrait (ISO 8601) ; défaut : maintenant. */
  at?: string;
};

export type AnalystDto = {
  userId: string;
  entityIds?: Array<string>;
};

export type LcbftParamsDto = {
  /** Valeurs P-LCB-01 à 05 saisies par l’organisation avec son conseil. */
  values: {
    [cle: string]: unknown;
  };
};

export type AssessmentLinesDto = {
  /** Facteurs : famille (customers, products, channels, geography), libellé, risque du registre E04. */
  lines: Array<string>;
};

export type AssessmentApprovalDto = {
  /** Instance désignée (E03) qui approuve. */
  instance: string;
  /** Référence de la décision d’instance. */
  decisionRef?: string;
};

export type ListDto = {
  key: string;
  kind: "sanctions" | "freeze" | "pep";
  title: string;
};

export type ListImportDto = {
  /** Source choisie par l’organisation (fichier, fournisseur). */
  source: string;
  /** Date de publication déclarée. */
  publishedOn: string;
  /** Contenu CSV (virgule ou point-virgule), avec en-tête. */
  content: string;
  /** Mapping champ → colonne : name (requis), aliases, birthDate, nationality, reference. */
  mapping?: {
    [cle: string]: unknown;
  };
};

export type ListVersionDto = {
  /** Source choisie par l’organisation (fichier, fournisseur). */
  source: string;
  /** Date de publication déclarée. */
  publishedOn: string;
  /** Contenu CSV (virgule ou point-virgule), avec en-tête. */
  content: string;
  /** Mapping champ → colonne : name (requis), aliases, birthDate, nationality, reference. */
  mapping?: {
    [cle: string]: unknown;
  };
  /** Empreinte renvoyée par l’aperçu (aperçu obligatoire). */
  previewSha256: string;
};

export type KycCreateDto = {
  /** Juridiction (code pays) du profil d’identification P-LCB-08. */
  jurisdiction: string;
  /** Champs : lastName, firstName, birthDate, birthPlace, nationality, address, occupation, fundsOrigin, wealthOrigin, idNumber. */
  identity: {
    [cle: string]: unknown;
  };
  /** Niveau de risque (calculé par US-E26-04 ; déclaré en attendant). */
  riskLevel?: string;
  /** Référence du client dans le système de l’organisation. */
  externalRef?: string;
};

export type KycImportDto = {
  source: "import" | "api";
  rows: Array<KycCreateDto>;
};

export type KycUpdateDto = {
  identity?: {
    [cle: string]: unknown;
  };
  riskLevel?: string;
};

export type KybCreateDto = {
  /** Champs : name, registrationNumber, country, legalForm, address, activity (name, registrationNumber, country requis). */
  identity: {
    [cle: string]: unknown;
  };
};

export type OwnershipEntityDto = {
  /** Clé libre de la personne morale intermédiaire. */
  key: string;
  name: string;
};

export type OwnershipLinkDto = {
  /** Détenteur : clé d’intermédiaire ou « pp:<id du dossier KYC> ». */
  owner: string;
  /** Détenu : « self » ou clé d’intermédiaire. */
  owned: string;
  /** Part directe en %. */
  share: number;
  /** Source (registre RCCM, déclaration, statuts). */
  source: string;
  sourceDate: string;
};

export type OwnershipDto = {
  entities: Array<OwnershipEntityDto>;
  links: Array<OwnershipLinkDto>;
};

export type KybValidateDto = {
  /** Sans bénéficiaire identifié : « dirigeant retenu à défaut ». */
  reason?: string;
  /** Dossier KYC du dirigeant retenu. */
  managerClientId?: string;
  justification?: string;
};

export type ScoreModelDto = {
  /** Règles déclaratives (id, label, family, field, op eq|in|gte|lte|true, value, points), seuils {standard, enhanced}, planchers [{field, level}]. */
  model: {
    [cle: string]: unknown;
  };
};

export type FactorsDto = {
  /** Facteurs du client (pays, produit, canal, PPE…). */
  factors: {
    [cle: string]: unknown;
  };
};

export type OverrideDto = {
  level: "simplified" | "standard" | "enhanced";
  /** Motif obligatoire (R3 : 422 REASON_REQUIRED). */
  reason?: string;
};

export type PepFlagDto = {
  /** Catégorie du profil de juridiction (P-LCB-13). */
  category: string;
  source: "declaration" | "list-match" | "analyst";
  /** Fonction exercée. */
  position: string;
};

export type PepEndDto = {
  endedOn: string;
};

export type PepApprovalDto = {
  justification: string;
};

export type MatchDecisionDto = {
  decision: "false_positive" | "confirmed" | "investigate";
  /** Motif obligatoire (R2 : 422 REASON_REQUIRED). */
  reason?: string;
};

export type ReviewRunDto = {
  /** Date de référence (horloge simulée), aujourd’hui par défaut. */
  asOf?: string;
};

export type RuleParamsDto = {
  params: {
    [cle: string]: unknown;
  };
};

export type CloseAlertDto = {
  decision: "no_action" | "enhanced_monitoring" | "report";
  /** Motif obligatoire (R1 : 422 REASON_REQUIRED). */
  reason?: string;
};

export type StrContentDto = {
  summary: string;
  facts: string;
  operations?: Array<string>;
};

export type StrDesignateDto = {
  userId: string;
};

export type StrTransmissionDto = {
  date: string;
  mode: string;
  reference: string;
};

export type FreezeBasisDto = {
  /** Base de la mesure (décision, liste et version). */
  basis: string;
};

export type ProduceReportDto = {
  from: string;
  to: string;
  /** Gabarit : sections retenues (toutes par défaut). */
  sections?: Array<"clients" | "peps" | "screening" | "alerts" | "reviews" | "freezes" | "assessment" | "declarations" | "training">;
};

export type EndRelationshipDto = {
  endedOn: string;
};

export type PurgeDto = {
  type: "client" | "transaction";
  id: string;
};

export type InspectorGrantDto = {
  /** Utilisateur inspecteur. */
  userId: string;
  /** Échéance (90 jours au plus). */
  until: string;
  scopes?: Array<"clients" | "alerts">;
};

export type DpdDto = {
  userId: string;
  entityIds?: Array<string>;
};

export type PrivacyDesignationDto = {
  dpds: Array<DpdDto>;
};

export type CreateProfileDto = {
  jurisdiction: string;
};

export type DeadlineDto = {
  jurisdictions: Array<string>;
  kind: "rights" | "breach-authority" | "breach-persons";
  /** Événement de départ (ISO 8601). */
  start: string;
};

export type BlockDto = {
  values: {
    [cle: string]: unknown;
  };
  source?: SourceDto;
};

export type SubmitProfileDto = {
  effectiveDate: string;
};

export type CounselDto = {
  name: string;
  reference: string;
  date: string;
};

export type RecordDto = {
  /** Fiche : entityId, title, jurisdictions, role, purposes, legalBasis, personCategories, dataCategories, source, recipients, transfer, retention, security, ownerId, controller, volume, dpiaTriggers, dpiaAttestation, formality. */
  data: {
    [cle: string]: unknown;
  };
  /** Confirme la présence volontaire de données personnelles dans un champ libre (T3). */
  confirmPersonalData?: boolean;
};

export type ArchiveDto = {
  /** Motif (20 caractères au moins) si une fiche En service référence le transfert. */
  reason?: string;
};

export type EnterRequestDto = {
  entityId: string;
  /** Droit invoqué (accès, rectification…) ; hors profil : « hors catalogue ». */
  type: string;
  channel: "form" | "email" | "mail" | "phone" | "oral" | "messaging" | "in-person" | "govern-relay";
  /** Date réelle de réception (ISO 8601), jamais future. */
  receivedAt: string;
  /** Demandeur : name, replyChannel {kind, value}, description, representative {name, capacity}. */
  requester: {
    [cle: string]: unknown;
  };
  recordIds?: Array<string>;
};

export type MandateDto = {
  valid: boolean;
  reason: string;
};

export type OccurrenceDto = {
  /** Type d’objet (US-E15-10). */
  type: string;
  id: string;
  label: string;
  decision: "accepted" | "refused" | "blocked-hold";
  reason?: string;
};

export type ExecutionDto = {
  note: string;
};

export type CloseDto = {
  lateReason?: string;
};

export type PlanLineDto = {
  /** Type d’objet (collection du catalogue US-E15-10). */
  type: string;
  id: string;
  action: "erase-field" | "pseudonymize" | "delete-object" | "restrict";
};

export type ErasurePlanDto = {
  lines: Array<PlanLineDto>;
};

export type ErasureTaskDto = {
  status: "done" | "not-applicable";
  /** « Non applicable » : 20 caractères au moins. */
  reason?: string;
};

export type LiftRestrictionDto = {
  /** 100 caractères au moins (P-PRI-26). */
  reason: string;
};

export type ReportBreachDto = {
  entityId: string;
  /** Date de survenance, si connue. */
  occurredAt?: string;
  detectedAt: string;
  /** Prise de connaissance : point de départ des délais. */
  knownAt: string;
  description: string;
};

export type PersonsDto = {
  value?: number;
  band?: string;
  unknownReason?: string;
};

export type NotifyChoiceDto = {
  notify: boolean;
  /** Motif de non-notification, 100 caractères au moins. */
  reason?: string;
};

export type BreachDecisionDto = {
  authority: NotifyChoiceDto;
  persons: NotifyChoiceDto;
};

export type AuthorityNotificationDto = {
  jurisdiction: string;
  authority: string;
  channel: string;
  at: string;
  /** Accusé ou référence de dépôt. */
  reference: string;
  signer: string;
  lateReason?: string;
  /** Index de la notification initiale complétée. */
  complementOf?: number;
};

export type PersonsNotificationDto = {
  channel: string;
  at: string;
  count: number;
  proof: string;
};

export type CloseBreachDto = {
  rootCause: string;
  actions: Array<string>;
  overdueReason?: string;
};

export type PersonalSearchDto = {
  type: "email" | "phone" | "name";
  /** Critère ; jamais journalisé en clair. */
  value: string;
  /** Demande identifiée (US-E15-03.1). */
  requestId?: string;
  /** Vérification interne : motif de 20 caractères au moins. */
  reason?: string;
};

export type GenerateCopyDto = {
  requestId: string;
  /** Occurrences cochées « type:id » ; toutes les occurrences acceptées sinon. */
  selected?: Array<string>;
};

export type ReviewCopyDto = {
  /** Case « relecture du DPD ». */
  confirmed: boolean;
};

export type CriterionDto = {
  key: string;
  enabled: boolean;
  source?: "profile" | "local";
  sourceRef?: string;
};

export type CriteriaDto = {
  criteria: Array<CriterionDto>;
  /** P-PRI-19 : nombre de critères déclenchant l’analyse. */
  minCriteria?: number;
};

export type CreateDpiaDto = {
  recordId: string;
};

export type ConsultationDto = {
  date: string;
  party: string;
  summary: string;
};

export type DpiaSectionsDto = {
  necessity?: string;
  proportionality?: string;
  consultations?: Array<ConsultationDto>;
  noConsultationReason?: string;
};

export type DpiaRiskDto = {
  scenario: string;
  likelihood: number;
  impact: number;
  measures?: Array<string>;
  residualLikelihood?: number;
  residualImpact?: number;
  /** Justification d’acceptation, à défaut de mesure. */
  acceptance?: string;
};

export type OpinionDto = {
  opinion: "favorable" | "reserved" | "unfavorable";
  /** 100 caractères au moins (P-PRI-26). */
  reason: string;
};

export type ConsultationChoiceDto = {
  value: "yes" | "no" | "not-required";
  reason: string;
};

export type DpiaDecisionDto = {
  outcome: "accept" | "accept-with-measures" | "refuse";
  reason?: string;
  /** Fin d’acceptation d’un risque résiduel élevé ou critique (≤ 12 mois). */
  acceptanceUntil?: string;
  /** Décision d’instance (identifiant ou référence), exigée pour un risque critique. */
  instanceDecision?: string;
  authorityConsultation?: ConsultationChoiceDto;
};

export type MaintainDto = {
  reason: string;
};

export type TransferDto = {
  entityId: string;
  /** Code pays ISO à deux lettres. */
  originCountry: string;
  /** Code pays ISO à deux lettres. */
  destinationCountry: string;
  recipient: string;
  dataCategories: Array<string>;
  purpose: string;
  /** AAAA-MM-JJ */
  startDate: string;
  mechanism?: string;
  reference?: string;
  /** Référence de l’autorisation préalable, si le profil l’exige pour le pays. */
  authorizationRef?: string;
  /** AAAA-MM-JJ */
  reviewDate?: string;
  /** Fiches du registre concernées. */
  recordIds?: Array<string>;
};

export type TransferPatchDto = {
  entityId?: string;
  /** Code pays ISO à deux lettres. */
  originCountry?: string;
  /** Code pays ISO à deux lettres. */
  destinationCountry?: string;
  recipient?: string;
  dataCategories?: Array<string>;
  purpose?: string;
  /** AAAA-MM-JJ */
  startDate?: string;
  mechanism?: string;
  reference?: string;
  /** Référence de l’autorisation préalable, si le profil l’exige pour le pays. */
  authorizationRef?: string;
  /** AAAA-MM-JJ */
  reviewDate?: string;
  /** Fiches du registre concernées. */
  recordIds?: Array<string>;
};

export type NoticeDto = {
  entityId: string;
  title: string;
  /** AAAA-MM-JJ */
  publishedOn: string;
  /** Fiches (finalités) couvertes. */
  recordIds: Array<string>;
  channels: Array<"website" | "form" | "display" | "oral" | "contract" | "mobile-app">;
  languages: Array<string>;
  link?: string;
  documentId?: string;
  text?: string;
};

export type NoticePatchDto = {
  entityId?: string;
  title?: string;
  /** AAAA-MM-JJ */
  publishedOn?: string;
  /** Fiches (finalités) couvertes. */
  recordIds?: Array<string>;
  channels?: Array<"website" | "form" | "display" | "oral" | "contract" | "mobile-app">;
  languages?: Array<string>;
  link?: string;
  documentId?: string;
  text?: string;
};

export type ConsentDto = {
  /** Horodatage UTC ISO 8601 (Z ou décalage). */
  timestamp: string;
  recordId: string;
  purpose: string;
  /** Référence de la mention (MEN-…). */
  notice: string;
  version: number;
  channel: "website" | "form" | "display" | "oral" | "contract" | "mobile-app";
  mode: "checkbox" | "signature" | "oral" | "paper";
  /** Identifiant de la personne : chiffré, jamais journalisé en clair. */
  person: string;
  collector?: string;
  witness?: string;
  scanDocumentId?: string;
  /** AAAA-MM-JJ */
  collectedOn?: string;
};

export type SearchDto = {
  person: string;
};

export type PublicRequestDto = {
  idempotencyKey: string;
  name: string;
  type: string;
  replyKind: "email" | "phone" | "postal";
  replyValue: string;
  description?: string;
};

export type CopyCodeDto = {
  /** Code reçu par un second canal. */
  code: string;
};

export type ReceiveRelayDto = {
  channel: string;
  /** Date de réception chez Govern One (UTC). */
  receivedAt: string;
  /** Responsable (flux 03.1), sous-traitant (relais) ou indéterminé. */
  role: "controller" | "processor" | "undetermined";
  name: string;
  email: string;
  message: string;
};

export type ForwardRelayDto = {
  tenantId: string;
  /** Entité du client destinataire. */
  entityId: string;
  type?: "access" | "rectification" | "erasure" | "objection" | "portability" | "restriction";
};

export type InternalOrgDto = {
  tenantId: string;
};

export type ClientDpaDto = {
  reference: string;
  version: string;
  /** AAAA-MM-JJ */
  date: string;
};

export interface Routes {
  /** État du service */
  "GET /health": { body: never; response: HealthView };
  /** Catalogue des capacités */
  "GET /platform/capabilities": { body: never; response: Array<CapabilityView> };
  /** Lister les Éditions */
  "GET /platform/editions": { body: never; response: Array<EditionView> };
  /** Créer ou remplacer une Édition */
  "PUT /platform/editions/{key}": { body: UpsertEditionDto; response: EditionView };
  /** Créer un client */
  "POST /tenants/create-company": { body: CreateCompanyDto; response: CreateCompanyResponse };
  /** Suspendre ou réactiver un client */
  "PATCH /tenants/{tenantId}/status": { body: UpdateTenantStatusDto; response: unknown };
  /** Changer l’Édition d’un client */
  "PUT /tenants/{tenantId}/edition": { body: ChangeEditionDto; response: unknown };
  /** Se connecter */
  "POST /auth/login": { body: CredentialsDto; response: LoginTokenResponse | LoginSelectionResponse | LoginPasswordChangeResponse | LoginMfaRequiredResponse | LoginEnrollmentRequiredResponse };
  /** Changer un mot de passe fixé par un tiers */
  "POST /auth/password/change": { body: ChangeInitialPasswordDto; response: unknown };
  /** Second facteur à la connexion */
  "POST /auth/mfa/verify": { body: VerifyMfaDto; response: LoginTokenResponse };
  /** Enrôlement MFA imposé */
  "POST /auth/mfa/enroll": { body: FlowTokenDto; response: MfaEnrollmentView };
  /** Activer le MFA imposé */
  "POST /auth/mfa/activate": { body: FlowMfaCodeDto; response: MfaActivatedResponse };
  /** Accepter une invitation */
  "POST /auth/invitation/accept": { body: AcceptInvitationDto; response: unknown };
  /** Mot de passe oublié */
  "POST /auth/password/forgot": { body: ForgotPasswordDto; response: unknown };
  /** Choisir un nouveau mot de passe par lien */
  "POST /auth/password/reset": { body: ResetPasswordDto; response: unknown };
  /** Mes sessions ouvertes */
  "GET /users/me/sessions": { body: never; response: Array<SessionView> };
  /** Fermer mes autres sessions */
  "DELETE /users/me/sessions": { body: never; response: unknown };
  /** Fermer une de mes sessions (ou me déconnecter) */
  "DELETE /users/me/sessions/{sid}": { body: never; response: unknown };
  /** Fermer toutes les sessions d’un utilisateur */
  "DELETE /users/{id}/sessions": { body: never; response: unknown };
  /** État de mon MFA */
  "GET /users/me/mfa": { body: never; response: MfaStatusView };
  /** Commencer l’enrôlement MFA */
  "POST /users/me/mfa/enroll": { body: never; response: MfaEnrollmentView };
  /** Activer mon MFA */
  "POST /users/me/mfa/activate": { body: MfaCodeDto; response: MfaActivatedResponse };
  /** Confirmer mon MFA avant une action sensible */
  "POST /users/me/mfa/confirm": { body: MfaCodeDto; response: LoginTokenResponse };
  /** Renvoyer l’invitation */
  "POST /users/{id}/invitation": { body: never; response: unknown };
  /** Réinitialiser le MFA d’un utilisateur */
  "POST /users/{id}/mfa/reset": { body: never; response: unknown };
  /** Mon profil et mes droits */
  "GET /users/me": { body: never; response: MeView };
  /** Lister l’équipe visible */
  "GET /users": { body: never; response: Array<UserView> };
  /** Ajouter une personne */
  "POST /users": { body: AddUserDto; response: UserView };
  /** Remplacer les affectations */
  "PUT /users/{id}/assignments": { body: SetAssignmentsDto; response: UserView };
  /** Définir le responsable hiérarchique */
  "PUT /users/{id}/manager": { body: SetManagerDto; response: UserView };
  /** Suspendre une personne */
  "POST /users/{id}/suspension": { body: SuspendUserDto; response: UserView };
  /** Réactiver une personne suspendue */
  "DELETE /users/{id}/suspension": { body: never; response: UserView };
  /** Retirer une personne */
  "DELETE /users/{id}": { body: never; response: unknown };
  /** Catalogue des permissions */
  "GET /permissions": { body: never; response: CatalogView };
  /** Lister les rôles */
  "GET /roles": { body: never; response: Array<RoleView> };
  /** Créer un rôle personnalisé */
  "POST /roles": { body: CreateRoleDto; response: RoleView };
  /** Détail d’un rôle */
  "GET /roles/{id}": { body: never; response: RoleView };
  /** Modifier un rôle personnalisé */
  "PATCH /roles/{id}": { body: UpdateRoleDto; response: RoleView };
  /** Supprimer un rôle personnalisé */
  "DELETE /roles/{id}": { body: never; response: unknown };
  /** Référentiel des juridictions (US-E09-01.1) */
  "GET /entities/jurisdictions": { body: never; response: unknown };
  /** Lister les entités */
  "GET /entities": { body: never; response: Array<EntityView> };
  /** Créer une entité */
  "POST /entities": { body: CreateEntityDto; response: EntityView };
  /** Déplacer une entité (US-E09-01.2) */
  "POST /entities/{id}/move": { body: MoveEntityDto; response: unknown };
  /** Historique d’une entité (déplacements) */
  "GET /entities/{id}/history": { body: never; response: unknown };
  /** Archiver une entité */
  "POST /entities/{id}/archive": { body: never; response: unknown };
  /** Lire les paramètres de l’organisation */
  "GET /settings": { body: never; response: SettingsView };
  /** Modifier les paramètres */
  "PATCH /settings": { body: UpdateSettingsDto; response: SettingsView };
  /** Paramètres SMTP de l’organisation (mot de passe jamais renvoyé) */
  "GET /settings/mail": { body: never; response: unknown };
  /** Enregistrer la messagerie de l’organisation */
  "PUT /settings/mail": { body: MailSettingsDto; response: unknown };
  /** Supprimer la messagerie propre : retour au serveur de la plateforme */
  "DELETE /settings/mail": { body: never; response: unknown };
  /** Envoyer un courriel d’essai par la messagerie de l’organisation (`{ ok, error }`) */
  "POST /settings/mail/test": { body: MailTestDto; response: unknown };
  /** Lire et rechercher dans le journal */
  "GET /audit-logs": { body: never; response: Array<AuditLogView> };
  /** Exporter le journal d’une période (CSV signé) */
  "GET /audit-logs/export": { body: never; response: unknown };
  /** Vérifier l’intégrité du journal */
  "GET /audit-logs/verify": { body: never; response: AuditVerifyView };
  /** Lister les risques */
  "GET /risks": { body: never; response: Array<RiskView> };
  /** Créer un risque */
  "POST /risks": { body: CreateRiskDto; response: RiskView };
  /** Synthèse par statut */
  "GET /risks/summary": { body: never; response: RiskSummaryView };
  /** Catégories de risque en vigueur */
  "GET /risks/categories": { body: never; response: unknown };
  /** Processus de l’organisation */
  "GET /risks/processes": { body: never; response: unknown };
  /** Ajouter un processus */
  "POST /risks/processes": { body: CreateProcessDto; response: unknown };
  /** Méthodes d’évaluation par entité */
  "GET /risks/methods": { body: never; response: unknown };
  /** Gabarit de méthode 5×5 */
  "GET /risks/methods/template": { body: never; response: unknown };
  /** Méthode en vigueur pour une entité */
  "GET /risks/methods/effective": { body: never; response: unknown };
  /** Migrations de méthode */
  "GET /risks/method-migrations": { body: never; response: unknown };
  /** Aperçu d’une migration de méthode */
  "POST /risks/method-migrations": { body: PreviewMigrationDto; response: unknown };
  /** Détail d’une migration */
  "GET /risks/method-migrations/{migrationId}": { body: never; response: unknown };
  /** Confirmer une migration */
  "POST /risks/method-migrations/{migrationId}/confirm": { body: never; response: unknown };
  /** Confirmer des cotations proposées en lot */
  "POST /risks/method-migrations/{migrationId}/confirm-assessments": { body: BatchConfirmDto; response: unknown };
  /** Retirer une migration */
  "POST /risks/method-migrations/{migrationId}/withdraw": { body: RemoveRiskLinkDto; response: unknown };
  /** Cartes de chaleur inhérente et résiduelle */
  "GET /risks/heatmap": { body: never; response: unknown };
  /** Gabarit XLSX d’import du registre */
  "GET /risks/imports/template": { body: never; response: unknown };
  /** Commencer un import (risques ou mesures de KRI) */
  "POST /risks/imports": { body: StartImportDto; response: unknown };
  /** Envoyer un fragment (application/octet-stream), reprise sans doublon */
  "PUT /risks/imports/{importId}/chunks/{index}": { body: never; response: unknown };
  /** Terminer le téléversement : lecture des en-têtes (5 000 lignes au plus) */
  "POST /risks/imports/{importId}/complete": { body: never; response: unknown };
  /** Associer les colonnes aux champs */
  "PUT /risks/imports/{importId}/mapping": { body: ImportMappingDto; response: unknown };
  /** Aperçu sans écriture : Valide, Avertissement, Erreur par ligne */
  "POST /risks/imports/{importId}/preview": { body: never; response: unknown };
  /** Rapport d’erreurs CSV (formules neutralisées) */
  "GET /risks/imports/{importId}/report": { body: never; response: unknown };
  /** Confirmer l’import */
  "POST /risks/imports/{importId}/confirm": { body: ConfirmImportDto; response: unknown };
  /** Appétit au risque en vigueur */
  "GET /risks/appetite": { body: never; response: unknown };
  /** Dépassements d’appétit du périmètre (ouverts, traités, fermés) */
  "GET /risks/appetite/breaches": { body: never; response: unknown };
  /** Agrégats de risque pour la consolidation de groupe */
  "GET /risks/aggregates": { body: never; response: unknown };
  /** Risques d’une cellule ou d’un compteur de la carte */
  "GET /risks/heatmap/risks": { body: never; response: unknown };
  /** Plans de traitement du risque (actions et retards lus dans E08) */
  "GET /risks/{id}/plans": { body: never; response: unknown };
  /** Créer un plan de traitement (Brouillon) */
  "POST /risks/{id}/plans": { body: TreatmentPlanDto; response: unknown };
  /** Modifier un plan Brouillon */
  "PATCH /risks/{id}/plans/{planId}": { body: TreatmentPlanDto; response: unknown };
  /** Activer le plan (422 `PLAN_INCOMPLET`) ; le risque passe En traitement */
  "POST /risks/{id}/plans/{planId}/activate": { body: never; response: unknown };
  /** Clore le plan (409 `PLAN_NON_CLOTURABLE`) ; le risque revient Évalué */
  "POST /risks/{id}/plans/{planId}/close": { body: never; response: unknown };
  /** Annuler le plan (motif de 20 caractères) */
  "POST /risks/{id}/plans/{planId}/cancel": { body: RefuseAssessmentDto; response: unknown };
  /** Acceptations du risque */
  "GET /risks/{id}/acceptances": { body: never; response: unknown };
  /** Demander l’acceptation d’un risque */
  "POST /risks/{id}/acceptances": { body: AcceptanceRequestDto; response: unknown };
  /** Approuver une acceptation */
  "POST /risks/{id}/acceptances/{acceptanceId}/approve": { body: AcceptanceApproveDto; response: unknown };
  /** Modifier ou prolonger : toujours refusé (409 `ACCEPTATION_FIGEE`) */
  "PATCH /risks/{id}/acceptances/{acceptanceId}": { body: never; response: unknown };
  /** Révoquer une acceptation (motif de 20 caractères) ; le risque est À réexaminer */
  "POST /risks/{id}/acceptances/{acceptanceId}/revoke": { body: RefuseAssessmentDto; response: unknown };
  /** Position du risque par rapport à l’appétit (seuil absent, dans l’appétit, dépassement) */
  "GET /risks/{id}/appetite": { body: never; response: unknown };
  /** Traiter un dépassement par un plan Actif ou une acceptation Approuvée */
  "POST /risks/{id}/breaches/{breachId}/link": { body: BreachLinkDto; response: unknown };
  /** Signaux de réévaluation du risque */
  "GET /risks/{id}/signals": { body: never; response: unknown };
  /** Écarter un signal (motif de 20 caractères, `risks.validate`) */
  "POST /risks/{id}/signals/{signalId}/dismiss": { body: RefuseAssessmentDto; response: unknown };
  /** Risques critiques non couverts */
  "GET /risks/uncovered": { body: never; response: unknown };
  /** Risques liés à une obligation ou à un contrôle */
  "GET /risks/linked": { body: never; response: unknown };
  /** Détail d’un risque */
  "GET /risks/{id}": { body: never; response: RiskView };
  /** Modifier un risque */
  "PATCH /risks/{id}": { body: UpdateRiskDto; response: RiskView };
  /** Historique des versions */
  "GET /risks/{id}/history": { body: never; response: unknown };
  /** Changer le statut */
  "POST /risks/{id}/status": { body: RiskStatusDto; response: RiskView };
  /** Préparer une cotation */
  "GET /risks/{id}/assessments/form": { body: never; response: unknown };
  /** Historique des cotations */
  "GET /risks/{id}/assessments": { body: never; response: unknown };
  /** Coter un risque */
  "POST /risks/{id}/assessments": { body: SubmitAssessmentDto; response: unknown };
  /** Valider une cotation critique */
  "POST /risks/{id}/assessments/{assessmentId}/validate": { body: never; response: unknown };
  /** Confirmer une cotation proposée par une migration */
  "POST /risks/{id}/assessments/{assessmentId}/confirm": { body: never; response: unknown };
  /** Refuser une cotation critique */
  "POST /risks/{id}/assessments/{assessmentId}/refuse": { body: RefuseAssessmentDto; response: unknown };
  /** Reconvertir le montant de la cotation officielle */
  "POST /risks/{id}/assessments/{assessmentId}/restate": { body: RestateAssessmentDto; response: unknown };
  /** Obligations et contrôles liés */
  "GET /risks/{id}/links": { body: never; response: unknown };
  /** Relier un risque */
  "POST /risks/{id}/links": { body: CreateRiskLinkDto; response: unknown };
  /** Retirer un lien */
  "POST /risks/{id}/links/{linkId}/remove": { body: RemoveRiskLinkDto; response: unknown };
  /** Alertes de KRI du périmètre (Orange, Rouge, Non mesuré) */
  "GET /kris/alerts": { body: never; response: unknown };
  /** Historique des mesures */
  "GET /kris/{id}/measures": { body: never; response: unknown };
  /** Saisir une mesure */
  "POST /kris/{id}/measures": { body: MeasureDto; response: unknown };
  /** Corriger une mesure (nouvelle version, motif de 20 caractères) */
  "POST /kris/{id}/measures/{measureId}/correct": { body: CorrectMeasureDto; response: unknown };
  /** Lister les KRI du périmètre */
  "GET /kris": { body: never; response: unknown };
  /** Définir un KRI */
  "POST /kris": { body: CreateKriDto; response: unknown };
  /** Consulter un KRI et ses seuils en vigueur */
  "GET /kris/{id}": { body: never; response: unknown };
  /** Modifier un KRI */
  "PATCH /kris/{id}": { body: UpdateKriDto; response: unknown };
  /** Supprimer un KRI sans mesure (409 `KRI_AVEC_HISTORIQUE`) */
  "DELETE /kris/{id}": { body: never; response: unknown };
  /** Proposer de nouveaux seuils */
  "POST /kris/{id}/thresholds": { body: ProposeThresholdsDto; response: unknown };
  /** Archiver un KRI (motif de 20 caractères) */
  "POST /kris/{id}/archive": { body: ReasonDto; response: unknown };
  /** Obligations potentielles de déclaration */
  "GET /incidents/{id}/declarations": { body: never; response: unknown };
  /** Marquer « À déclarer » */
  "POST /incidents/{id}/declarations/{declarationId}/to-declare": { body: never; response: unknown };
  /** Proposer « Non requise » (motif de 100 caractères, contre-signature à suivre) */
  "POST /incidents/{id}/declarations/{declarationId}/not-required": { body: IncidentReasonDto; response: unknown };
  /** Contresigner « Non requise » (personne distincte, MFA récente) ; REGDECL.NOT_REQUIRED */
  "POST /incidents/{id}/declarations/{declarationId}/countersign": { body: never; response: unknown };
  /** Consigner la déclaration faite hors de l’outil (tardive sans blocage) ; REGDECL.CONSIGNED */
  "POST /incidents/{id}/declarations/{declarationId}/declared": { body: ConsignDeclarationDto; response: unknown };
  /** Qualifier un incident */
  "POST /incidents/{id}/qualify": { body: QualifyIncidentDto; response: unknown };
  /** Passer En traitement */
  "POST /incidents/{id}/status": { body: IncidentStatusDto; response: unknown };
  /** Lier une action corrective (E08-01) */
  "POST /incidents/{id}/actions": { body: LinkActionDto; response: unknown };
  /** Proposer la clôture */
  "POST /incidents/{id}/closure": { body: ProposeClosureDto; response: unknown };
  /** Valider la clôture */
  "POST /incidents/{id}/closure/validate": { body: never; response: unknown };
  /** Rouvrir un incident clos (motif de 20 caractères) */
  "POST /incidents/{id}/reopen": { body: IncidentReasonDto; response: unknown };
  /** Lister les incidents du périmètre */
  "GET /incidents": { body: never; response: unknown };
  /** Déclarer un incident */
  "POST /incidents": { body: DeclareIncidentDto; response: unknown };
  /** Incidents sensibles accessibles */
  "GET /incidents/sensitive": { body: never; response: unknown };
  /** Créer un incident depuis un avis de Govern One */
  "POST /incidents/from-notice/{noticeId}": { body: DeclareIncidentDto; response: unknown };
  /** Consulter un incident (404 uniforme pour un incident sensible hors liste) */
  "GET /incidents/{id}": { body: never; response: unknown };
  /** Commencer l’envoi d’une pièce */
  "POST /incidents/{id}/uploads": { body: StartUploadDto; response: unknown };
  /** État d’un envoi (fragments reçus, reprise) */
  "GET /incidents/{id}/uploads/{uploadId}": { body: never; response: unknown };
  /** Envoyer un fragment (application/octet-stream) */
  "PUT /incidents/{id}/uploads/{uploadId}/chunks/{index}": { body: never; response: unknown };
  /** Terminer l’envoi */
  "POST /incidents/{id}/uploads/{uploadId}/complete": { body: never; response: unknown };
  /** Télécharger une pièce */
  "GET /incidents/{id}/attachments/{fileId}": { body: never; response: unknown };
  /** Lister les campagnes du périmètre */
  "GET /risk-campaigns": { body: never; response: unknown };
  /** Préparer une campagne (Brouillon) ; 422 `PERIODE_INVALIDE` au-delà de 90 jours */
  "POST /risk-campaigns": { body: CreateCampaignDto; response: unknown };
  /** Consulter une campagne (taux de complétion, instantané à la clôture) */
  "GET /risk-campaigns/{id}": { body: never; response: unknown };
  /** Modifier une campagne non close (409 `CAMPAGNE_CLOSE`) */
  "PATCH /risk-campaigns/{id}": { body: UpdateCampaignDto; response: unknown };
  /** Nombre d’éléments et de propriétaires ; campagnes en cours qui se recoupent */
  "GET /risk-campaigns/{id}/preview": { body: never; response: unknown };
  /** Lancer : un élément par risque non clos, propriétaires notifiés ; `CAMPAIGN.LAUNCHED` */
  "POST /risk-campaigns/{id}/launch": { body: never; response: unknown };
  /** Clore : éléments restants « non revus », instantané de la cartographie (empreinte) */
  "POST /risk-campaigns/{id}/close": { body: never; response: unknown };
  /** Annuler une campagne non close */
  "POST /risk-campaigns/{id}/cancel": { body: never; response: unknown };
  /** Éléments de revue */
  "GET /risk-campaigns/{id}/items": { body: never; response: unknown };
  /** Reconfirmer (propriétaire) : la cotation validée reste en vigueur */
  "POST /risk-campaigns/{id}/items/{itemId}/reconfirm": { body: ReconfirmDto; response: unknown };
  /** Réaffecter un élément « sans propriétaire » */
  "POST /risk-campaigns/{id}/items/{itemId}/reassign": { body: ReassignDto; response: unknown };
  /** Fonctions d’analyse activées pour l’organisation */
  "GET /risk-scenarios/features": { body: never; response: unknown };
  /** Lister les scénarios du périmètre (404 `FONCTION_DESACTIVEE`) */
  "GET /risk-scenarios": { body: never; response: unknown };
  /** Créer un scénario (Brouillon, version 1) */
  "POST /risk-scenarios": { body: ScenarioDto; response: unknown };
  /** Trame proposée par Govern AI : Brouillon sans chiffre (E04-11.2) */
  "POST /risk-scenarios/ai-draft": { body: AiDraftDto; response: unknown };
  /** Comparer jusqu’à 4 scénarios (E04-13) */
  "POST /risk-scenarios/compare": { body: CompareDto; response: unknown };
  /** Stress test : choc approuvé sur l’instantané des cotations et/ou un scénario (E04-15) */
  "POST /risk-scenarios/stress/{shockCode}": { body: StressDto; response: unknown };
  /** Consulter un scénario (404 uniforme hors périmètre) */
  "GET /risk-scenarios/{id}": { body: never; response: unknown };
  /** Modifier un Brouillon (409 `SCENARIO_FIGE`) */
  "PATCH /risk-scenarios/{id}": { body: ScenarioDto; response: unknown };
  /** Valider (personne distincte, risque lié requis) ; figé */
  "POST /risk-scenarios/{id}/validate": { body: never; response: unknown };
  /** Nouvelle version Brouillon d’un scénario validé */
  "POST /risk-scenarios/{id}/versions": { body: never; response: unknown };
  /** Archiver (motif de 20 caractères) */
  "POST /risk-scenarios/{id}/archive": { body: ReasonDto; response: unknown };
  /** Estimer une dimension ou la probabilité (E04-12) */
  "POST /risk-scenarios/{id}/estimates/{dimension}": { body: EstimateDto; response: unknown };
  /** Score S, P’, indice I et niveau (Simulation) */
  "GET /risk-scenarios/{id}/quantification": { body: never; response: unknown };
  /** Analyse de sensibilité déterministe (E04-14) */
  "POST /risk-scenarios/{id}/sensitivity": { body: SensitivityDto; response: unknown };
  /** Variables de perte du Monte-Carlo (1 à 50, une devise) */
  "POST /risk-scenarios/{id}/loss-variables": { body: LossVariablesDto; response: unknown };
  /** Simulation de Monte-Carlo après gate signé (E04-16.2) */
  "POST /risk-scenarios/{id}/monte-carlo": { body: MonteCarloDto; response: unknown };
  /** Jeux de paramètres disponibles */
  "GET /parameter-sets": { body: never; response: Array<ParamSetDefinitionView> };
  /** Historique des versions */
  "GET /parameter-sets/{key}/versions": { body: never; response: Array<ParamVersionView> };
  /** Rédiger une nouvelle version */
  "POST /parameter-sets/{key}/versions": { body: CreateParamDraftDto; response: ParamVersionView };
  /** Version en vigueur */
  "GET /parameter-sets/{key}/active": { body: never; response: ParamVersionView };
  /** Détail d’une version */
  "GET /parameter-sets/{key}/versions/{version}": { body: never; response: ParamVersionView };
  /** Modifier un brouillon */
  "PATCH /parameter-sets/{key}/versions/{version}": { body: UpdateParamDraftDto; response: ParamVersionView };
  /** Approuver une version */
  "POST /parameter-sets/{key}/versions/{version}/approve": { body: ApproveParamVersionDto; response: ParamVersionView };
  /** Refuser une version */
  "POST /parameter-sets/{key}/versions/{version}/reject": { body: RejectParamVersionDto; response: ParamVersionView };
  /** Jeux de paramètres plateforme */
  "GET /platform/parameter-sets": { body: never; response: Array<ParamSetDefinitionView> };
  /** Historique des versions (plateforme) */
  "GET /platform/parameter-sets/{key}/versions": { body: never; response: Array<ParamVersionView> };
  /** Rédiger une version (plateforme) */
  "POST /platform/parameter-sets/{key}/versions": { body: CreateParamDraftDto; response: ParamVersionView };
  /** Version en vigueur (plateforme) */
  "GET /platform/parameter-sets/{key}/active": { body: never; response: ParamVersionView };
  /** Détail d’une version (plateforme) */
  "GET /platform/parameter-sets/{key}/versions/{version}": { body: never; response: ParamVersionView };
  /** Modifier un brouillon (plateforme) */
  "PATCH /platform/parameter-sets/{key}/versions/{version}": { body: UpdateParamDraftDto; response: ParamVersionView };
  /** Approuver une version (plateforme) */
  "POST /platform/parameter-sets/{key}/versions/{version}/approve": { body: ApproveParamVersionDto; response: ParamVersionView };
  /** Refuser une version (plateforme) */
  "POST /platform/parameter-sets/{key}/versions/{version}/reject": { body: RejectParamVersionDto; response: ParamVersionView };
  /** Journal d’audit plateforme */
  "GET /platform/audit-logs": { body: never; response: Array<AuditLogView> };
  /** Vérifier le journal plateforme */
  "GET /platform/audit-logs/verify": { body: never; response: AuditVerifyView };
  /** État des clés d’un client */
  "GET /platform/tenants/{tenantId}/data-keys": { body: never; response: Array<DataKeyView> };
  /** Rotation de la clé de données */
  "POST /platform/tenants/{tenantId}/data-keys/rotate": { body: never; response: Array<DataKeyView> };
  /** Se connecter au back-office */
  "POST /platform/auth/login": { body: PlatformLoginDto; response: unknown };
  /** Activer un compte plateforme invité */
  "POST /platform/auth/invitation/accept": { body: AcceptInvitationDto; response: unknown };
  /** Changer le mot de passe imposé (back-office) */
  "POST /platform/auth/password/change": { body: ChangeInitialPasswordDto; response: unknown };
  /** Second facteur (back-office) */
  "POST /platform/auth/mfa/verify": { body: VerifyMfaDto; response: unknown };
  /** Enrôlement MFA (back-office) */
  "POST /platform/auth/mfa/enroll": { body: FlowTokenDto; response: MfaEnrollmentView };
  /** Activer le MFA (back-office) */
  "POST /platform/auth/mfa/activate": { body: FlowMfaCodeDto; response: unknown };
  /** Mon compte plateforme */
  "GET /platform/me": { body: never; response: unknown };
  /** Se déconnecter du back-office */
  "POST /platform/me/logout": { body: never; response: unknown };
  /** Catalogue des rôles plateforme */
  "GET /platform/roles": { body: never; response: unknown };
  /** Lister les comptes plateforme */
  "GET /platform/accounts": { body: never; response: unknown };
  /** Créer un compte plateforme */
  "POST /platform/accounts": { body: CreatePlatformAccountDto; response: unknown };
  /** Modifier les rôles ou verrouiller un compte plateforme */
  "PATCH /platform/accounts/{id}": { body: UpdatePlatformAccountDto; response: unknown };
  /** Renvoyer l’invitation d’un compte plateforme */
  "POST /platform/accounts/{id}/invitation": { body: never; response: unknown };
  /** Demandes et accès exceptionnels */
  "GET /access-requests": { body: never; response: unknown };
  /** Approuver un accès exceptionnel */
  "POST /access-requests/{id}/approve": { body: never; response: unknown };
  /** Refuser un accès exceptionnel */
  "POST /access-requests/{id}/deny": { body: DenyAccessRequestDto; response: unknown };
  /** Révoquer un accès en cours */
  "POST /access-requests/{id}/revoke": { body: never; response: unknown };
  /** Demander un accès exceptionnel */
  "POST /platform/tenants/{tenantId}/access-requests": { body: CreateAccessRequestDto; response: unknown };
  /** Mes demandes chez ce client */
  "GET /platform/tenants/{tenantId}/access-requests": { body: never; response: unknown };
  /** Ouvrir la session d’accès exceptionnel */
  "POST /platform/tenants/{tenantId}/access-requests/{id}/session": { body: never; response: unknown };
  /** Créer une instance de gouvernance */
  "POST /governance/instances": { body: CreateInstanceDto; response: unknown };
  /** Lister les instances */
  "GET /governance/instances": { body: never; response: unknown };
  /** Ajouter une catégorie de décision */
  "POST /governance/instances/{instanceId}/categories": { body: CreateCategoryDto; response: unknown };
  /** Catégories et état de leur règle */
  "GET /governance/instances/{instanceId}/categories": { body: never; response: unknown };
  /** Règles prêtes ? */
  "GET /governance/instances/{instanceId}/readiness": { body: never; response: unknown };
  /** Rédiger une version de règle */
  "POST /governance/categories/{categoryId}/rules": { body: CreateRuleDto; response: unknown };
  /** Versions de la règle */
  "GET /governance/categories/{categoryId}/rules": { body: never; response: unknown };
  /** Modifier un brouillon de règle */
  "PATCH /governance/rules/{ruleId}": { body: UpdateRuleDto; response: unknown };
  /** Approuver une version de règle (à deux) */
  "POST /governance/rules/{ruleId}/approve": { body: ApproveRuleDto; response: unknown };
  /** Comparer deux versions champ par champ */
  "GET /governance/categories/{categoryId}/rules/compare": { body: never; response: unknown };
  /** Simuler quorum et adoption */
  "POST /governance/categories/{categoryId}/simulate": { body: SimulateDto; response: unknown };
  /** Consulter une instance (« sans président », « sans secrétaire ») */
  "GET /governance/instances/{id}": { body: never; response: unknown };
  /** Supprimer : toujours refusé (409), une instance s’archive */
  "DELETE /governance/instances/{id}": { body: never; response: unknown };
  /** Paramètres de l’instance (délai de convocation, procurations, règle par défaut) */
  "PATCH /governance/instances/{id}/settings": { body: InstanceSettingsDto; response: unknown };
  /** Activer l’instance (409 `INSTANCE_INCOMPLETE` avec les éléments manquants) */
  "POST /governance/instances/{id}/activate": { body: never; response: unknown };
  /** Archiver l’instance (motif de 20 caractères), historique conservé */
  "POST /governance/instances/{id}/archive": { body: ReasonDto; response: unknown };
  /** Ajouter un membre (mandat daté) */
  "POST /governance/instances/{id}/members": { body: AddMemberDto; response: unknown };
  /** Composition à une date (défaut : aujourd’hui, fuseau de l’entité) */
  "GET /governance/instances/{id}/composition": { body: never; response: unknown };
  /** Modifier un mandat (motif, historisé ; 409 `MANDAT_UTILISE_EN_SEANCE`) */
  "PATCH /governance/mandates/{id}": { body: UpdateMandateDto; response: unknown };
  /** Renouveler un mandat (nouvelle ligne, interruption affichée) */
  "POST /governance/mandates/{id}/renew": { body: RenewMandateDto; response: unknown };
  /** Historique d’un mandat (insertion seule) */
  "GET /governance/mandates/{id}/history": { body: never; response: unknown };
  /** Modifier l’historique : 405 */
  "PUT /governance/mandates/{id}/history": { body: never; response: unknown };
  /** Supprimer l’historique : 405 */
  "DELETE /governance/mandates/{id}/history": { body: never; response: unknown };
  /** Invités externes sans mandat depuis 30 jours (revue des accès) */
  "GET /governance/guests/stale": { body: never; response: unknown };
  /** Planifier une réunion (secrétaire ou gestionnaire) ; 422 `DATE_PASSEE`, 409 `CRENEAU_OCCUPE` */
  "POST /governance/instances/{id}/meetings": { body: MeetingDto; response: unknown };
  /** Réunions de l’instance */
  "GET /governance/instances/{id}/meetings": { body: never; response: unknown };
  /** Consulter une réunion (quorum prévisionnel étiqueté, séance) */
  "GET /governance/meetings/{id}": { body: never; response: unknown };
  /** Ajouter un point (50 au plus, 409 `ORDRE_DU_JOUR_PLEIN`) */
  "POST /governance/meetings/{id}/items": { body: AgendaItemDto; response: unknown };
  /** Déplacer un point vers le haut ou le bas */
  "POST /governance/meetings/{id}/items/{itemId}/move": { body: MoveDto; response: unknown };
  /** Reporter (motif) ; nouvelle convocation obligatoire */
  "POST /governance/meetings/{id}/postpone": { body: PostponeDto; response: unknown };
  /** Annuler (motif) ; 409 `REUNION_NON_ANNULABLE` une fois en séance */
  "POST /governance/meetings/{id}/cancel": { body: ReasonDto; response: unknown };
  /** Envoyer la convocation (version figée, empreinte) */
  "POST /governance/meetings/{id}/convene": { body: ConveneDto; response: unknown };
  /** Versions de la convocation */
  "GET /governance/meetings/{id}/convocations": { body: never; response: unknown };
  /** Fichier .ics de la convocation (heures UTC) */
  "GET /governance/meetings/{id}/convocations/{version}/ics": { body: never; response: unknown };
  /** Répondre à la convocation (prévisionnel, jamais utilisé pour le quorum) */
  "POST /governance/meetings/{id}/respond": { body: RespondDto; response: unknown };
  /** Ouvrir la séance : votants, poids et règles figés ; 409 `REUNION_NON_CONVOQUEE` */
  "POST /governance/meetings/{id}/open": { body: never; response: unknown };
  /** Constater une présence (quorum recalculé) */
  "POST /governance/meetings/{id}/attendance": { body: AttendDto; response: unknown };
  /** Enregistrer une procuration */
  "POST /governance/meetings/{id}/proxies": { body: ProxyDto; response: unknown };
  /** Inscrire une récusation (sans motif) */
  "POST /governance/meetings/{id}/recusals": { body: RecuseDto; response: unknown };
  /** Ouvrir un point (récusations du registre, quorum du point) */
  "POST /governance/meetings/{id}/items/{itemId}/open": { body: never; response: unknown };
  /** Clore la séance (MFA récente) : Tenue ou Quorum non atteint */
  "POST /governance/meetings/{id}/close": { body: never; response: unknown };
  /** Proposer une décision en séance */
  "POST /governance/meetings/{id}/items/{itemId}/decisions": { body: ProposeDecisionDto; response: unknown };
  /** Amender une décision Proposée */
  "PATCH /governance/decisions/{id}": { body: AmendDecisionDto; response: unknown };
  /** Détail d’une décision (texte, votes, calcul) */
  "GET /governance/decisions/{id}": { body: never; response: unknown };
  /** Saisir le vote ; l’issue est calculée par la règle */
  "POST /governance/decisions/{id}/vote": { body: VoteDto; response: unknown };
  /** Retirer une décision Proposée */
  "POST /governance/decisions/{id}/cancel": { body: DecisionReasonDto; response: unknown };
  /** Déclarer une décision Exécutée */
  "POST /governance/decisions/{id}/execute": { body: DecisionReasonDto; response: unknown };
  /** Relier une décision à un risque ou à une version de politique (ou retirer le lien) */
  "POST /governance/decisions/{id}/links": { body: DecisionLinkDto; response: unknown };
  /** Reprendre des décisions existantes */
  "POST /governance/instances/{id}/decisions/import": { body: ImportDecisionsDto; response: unknown };
  /** Registre chronologique des décisions */
  "GET /governance/decisions": { body: never; response: unknown };
  /** Types d’approbation délégables (P-GOV-40) */
  "GET /governance/delegations/catalog": { body: never; response: unknown };
  /** Proposer une délégation ou une suppléance */
  "POST /governance/delegations": { body: ProposeDelegationDto; response: unknown };
  /** Délégations */
  "GET /governance/delegations": { body: never; response: unknown };
  /** Reprendre des délégations existantes */
  "POST /governance/delegations/import": { body: ImportDelegationsDto; response: unknown };
  /** Délégation */
  "GET /governance/delegations/{id}": { body: never; response: unknown };
  /** Confirmer (délégant, MFA récente) */
  "POST /governance/delegations/{id}/confirm": { body: never; response: unknown };
  /** Accepter (délégataire) */
  "POST /governance/delegations/{id}/accept": { body: never; response: unknown };
  /** Révoquer (délégant ou Responsable conformité, motif) */
  "POST /governance/delegations/{id}/revoke": { body: DelegationReasonDto; response: unknown };
  /** Déposer une pièce de réunion (corps binaire) */
  "POST /governance/meetings/{id}/documents": { body: never; response: unknown };
  /** Inviter un invité externe à une réunion */
  "POST /governance/meetings/{id}/guests": { body: GuestDto; response: unknown };
  /** Invités sans convocation depuis 30 jours (revue des accès) */
  "GET /governance/instance-docs/stale-guests": { body: never; response: unknown };
  /** Convocation d’une réunion */
  "GET /governance/instance-docs/meetings/{id}/convocation": { body: never; response: unknown };
  /** Pièces d’une réunion */
  "GET /governance/instance-docs/meetings/{id}/documents": { body: never; response: unknown };
  /** Télécharger une pièce */
  "GET /governance/instance-docs/documents/{docId}": { body: never; response: unknown };
  /** Changer le niveau d’accès d’une pièce */
  "POST /governance/instance-docs/documents/{docId}/level": { body: LevelDto; response: unknown };
  /** Texte complet d’une décision (sans votes nominatifs) */
  "GET /governance/instance-docs/decisions/{id}": { body: never; response: unknown };
  /** Votes nominatifs d’une décision */
  "GET /governance/instance-docs/decisions/{id}/votes": { body: never; response: unknown };
  /** Gabarits de procès-verbal d’une instance */
  "GET /governance/instances/{id}/minutes-templates": { body: never; response: unknown };
  /** Proposer une version de gabarit */
  "POST /governance/instances/{id}/minutes-templates": { body: TemplateDto; response: unknown };
  /** Approuver un gabarit (à deux) */
  "POST /governance/instances/{id}/minutes-templates/{v}/approve": { body: never; response: unknown };
  /** Reprendre des procès-verbaux existants */
  "POST /governance/instances/{id}/minutes/import": { body: ImportMinutesDto; response: unknown };
  /** Générer le procès-verbal d’une réunion close */
  "POST /governance/meetings/{id}/minutes": { body: never; response: unknown };
  /** Procès-verbal figé d’une réunion (PDF) */
  "GET /governance/instance-docs/meetings/{id}/minutes": { body: never; response: unknown };
  /** Registre chronologique des procès-verbaux figés */
  "GET /governance/minutes": { body: never; response: unknown };
  /** Vérifier un fichier (corps binaire) */
  "POST /governance/minutes/verify": { body: never; response: unknown };
  /** Procès-verbal */
  "GET /governance/minutes/{id}": { body: never; response: unknown };
  /** Supprimer un procès-verbal (toujours refusé) */
  "DELETE /governance/minutes/{id}": { body: never; response: unknown };
  /** Saisir les sections libres */
  "PATCH /governance/minutes/{id}/free": { body: never; response: unknown };
  /** Soumettre à relecture */
  "POST /governance/minutes/{id}/submit": { body: ReviewersDto; response: unknown };
  /** Marquer « relu » */
  "POST /governance/minutes/{id}/reviewed": { body: never; response: unknown };
  /** Approuver (président de séance, MFA) */
  "POST /governance/minutes/{id}/approve": { body: never; response: unknown };
  /** Figer (secrétaire) : PDF daté et empreint */
  "POST /governance/minutes/{id}/freeze": { body: never; response: unknown };
  /** PDF figé (ou consolidé avec errata) */
  "GET /governance/minutes/{id}/pdf": { body: never; response: unknown };
  /** Copie de travail Word */
  "GET /governance/minutes/{id}/docx": { body: never; response: unknown };
  /** Créer un erratum (procès-verbal figé) */
  "POST /governance/minutes/{id}/errata": { body: ErratumDto; response: unknown };
  /** Relire un erratum */
  "POST /governance/minutes/{id}/errata/{n}/reviewed": { body: never; response: unknown };
  /** Approuver un erratum (président de séance, MFA) */
  "POST /governance/minutes/{id}/errata/{n}/approve": { body: never; response: unknown };
  /** Figer un erratum (PDF consolidé empreint) */
  "POST /governance/minutes/{id}/errata/{n}/freeze": { body: never; response: unknown };
  /** Joindre la copie signée sur papier (corps binaire PDF, JPG, PNG) */
  "POST /governance/minutes/{id}/annexes": { body: never; response: unknown };
  /** Bucket de l’organisation : nom, point d’accès, volume utilisé */
  "GET /storage": { body: never; response: unknown };
  /** Lister les objets (1 000 par page, `next` pour la suite) */
  "GET /storage/objects": { body: never; response: unknown };
  /** Déposer un objet (corps binaire, 25 Mo par défaut) ; empreinte SHA-256 renvoyée */
  "PUT /storage/objects": { body: never; response: unknown };
  /** Supprimer un objet */
  "DELETE /storage/objects": { body: never; response: unknown };
  /** Télécharger un objet */
  "GET /storage/objects/download": { body: never; response: unknown };
  /** URL présignée de lecture ou de dépôt direct dans le bucket (1 heure au plus) */
  "POST /storage/presign": { body: PresignDto; response: unknown };
  /** Demander la création d’un espace Startup */
  "POST /signup": { body: SignupRequestDto; response: unknown };
  /** Confirmer l’inscription et créer l’espace Startup */
  "POST /signup/confirm": { body: SignupConfirmDto; response: unknown };
  /** Créer un groupe nominatif de diffusion */
  "POST /policies/groups": { body: GroupDto; response: unknown };
  /** Groupes nominatifs du périmètre */
  "GET /policies/groups": { body: never; response: unknown };
  /** Mes politiques à lire */
  "GET /policies/to-read": { body: never; response: unknown };
  /** Diffuser la version en vigueur */
  "POST /policies/{policyId}/distributions": { body: DistributeDto; response: unknown };
  /** Diffusions d’une politique */
  "GET /policies/{policyId}/distributions": { body: never; response: unknown };
  /** Taux d’attestation d’une version (toutes diffusions) */
  "GET /policies/{policyId}/versions/{v}/attestation-rate": { body: never; response: unknown };
  /** Diffusion : liste figée et exclus */
  "GET /policies/distributions/{id}": { body: never; response: unknown };
  /** Compléter une diffusion (nouveaux entrants) */
  "POST /policies/distributions/{id}/complement": { body: never; response: unknown };
  /** Lire la politique diffusée */
  "GET /policies/distributions/{id}/read": { body: never; response: unknown };
  /** J’atteste avoir pris connaissance de la version */
  "POST /policies/distributions/{id}/attest": { body: AttestDto; response: unknown };
  /** Taux d’attestation d’une diffusion */
  "GET /policies/distributions/{id}/rate": { body: never; response: unknown };
  /** Exporter la preuve d’attestation */
  "GET /policies/distributions/{id}/export": { body: never; response: unknown };
  /** Créer une politique (version 1, Brouillon) */
  "POST /policies": { body: CreatePolicyDto; response: unknown };
  /** Liste des politiques du périmètre */
  "GET /policies": { body: never; response: unknown };
  /** Textes en vigueur (lecture pour l’assistance de rédaction) */
  "GET /policies/in-force": { body: never; response: unknown };
  /** Reprendre des politiques existantes */
  "POST /policies/import": { body: ImportPoliciesDto; response: unknown };
  /** Fiche d’une politique */
  "GET /policies/{id}": { body: never; response: unknown };
  /** Supprimer une politique (toujours refusé) */
  "DELETE /policies/{id}": { body: never; response: unknown };
  /** Texte complet d’une version */
  "GET /policies/{id}/versions/{v}": { body: never; response: unknown };
  /** Modifier un Brouillon */
  "PATCH /policies/{id}/versions/{v}": { body: UpdatePolicyDto; response: unknown };
  /** Supprimer une version (toujours refusé) */
  "DELETE /policies/{id}/versions/{v}": { body: never; response: unknown };
  /** Joindre une annexe à un Brouillon (corps binaire) */
  "POST /policies/{id}/versions/{v}/annexes": { body: never; response: unknown };
  /** Télécharger une annexe */
  "GET /policies/{id}/versions/{v}/annexes/{n}": { body: never; response: unknown };
  /** Soumettre en relecture */
  "POST /policies/{id}/versions/{v}/submit": { body: SubmitPolicyDto; response: unknown };
  /** Commenter une version en relecture */
  "POST /policies/{id}/versions/{v}/comments": { body: PolicyCommentDto; response: unknown };
  /** Marquer « relu » (relecteur désigné) */
  "POST /policies/{id}/versions/{v}/reviewed": { body: never; response: unknown };
  /** Revenir en Brouillon (motif) */
  "POST /policies/{id}/versions/{v}/return": { body: PolicyReasonDto; response: unknown };
  /** Approuver une version */
  "POST /policies/{id}/versions/{v}/approve": { body: ApprovePolicyDto; response: unknown };
  /** Publier une version Approuvée */
  "POST /policies/{id}/versions/{v}/publish": { body: PublishPolicyDto; response: unknown };
  /** Créer une nouvelle version (copie de la dernière publiée) */
  "POST /policies/{id}/versions": { body: never; response: unknown };
  /** Comparer deux versions */
  "GET /policies/{id}/compare/{a}/{b}": { body: never; response: unknown };
  /** Proposer une revue sans changement (propriétaire) */
  "POST /policies/{id}/review": { body: RequestReviewDto; response: unknown };
  /** Confirmer la revue (second approbateur) */
  "POST /policies/{id}/review/confirm": { body: never; response: unknown };
  /** Archiver une politique (motif) */
  "POST /policies/{id}/archive": { body: PolicyReasonDto; response: unknown };
  /** Registre des sous-traitants */
  "GET /platform/subprocessors": { body: never; response: unknown };
  /** Proposer un nouveau sous-traitant */
  "POST /platform/subprocessors": { body: NewSubprocessorDto; response: unknown };
  /** Version résumée pour le Trust Center */
  "GET /platform/subprocessors/summary": { body: never; response: unknown };
  /** Contrôle de déploiement */
  "GET /platform/subprocessors/deploy-check": { body: never; response: unknown };
  /** Fiche d’un sous-traitant et son historique */
  "GET /platform/subprocessors/{id}": { body: never; response: unknown };
  /** Proposer un changement (nouvelle version) */
  "POST /platform/subprocessors/{id}/changes": { body: ProposalDto; response: unknown };
  /** Valider une version */
  "POST /platform/subprocessors/{id}/versions/{v}/approve": { body: never; response: unknown };
  /** Refuser une version proposée (motif) */
  "POST /platform/subprocessors/{id}/versions/{v}/reject": { body: SubprocessorReasonDto; response: unknown };
  /** Activer pour des données de clients réels */
  "POST /platform/subprocessors/{id}/activate": { body: never; response: unknown };
  /** Enregistrer la revue annuelle */
  "POST /platform/subprocessors/{id}/review": { body: SubprocessorReviewDto; response: unknown };
  /** Sous-traitants de la plateforme et changements annoncés */
  "GET /subprocessors": { body: never; response: unknown };
  /** Répondre à un préavis de changement */
  "POST /subprocessors/{id}/versions/{v}/responses": { body: SubprocessorResponseDto; response: unknown };
  /** Registre des affirmations */
  "GET /platform/trust/claims": { body: never; response: unknown };
  /** Créer une affirmation */
  "POST /platform/trust/claims": { body: ClaimDto; response: unknown };
  /** Modifier une affirmation */
  "PATCH /platform/trust/claims/{id}": { body: UpdateClaimDto; response: unknown };
  /** Retirer une affirmation inexacte (motif) */
  "POST /platform/trust/claims/{id}/withdraw": { body: TrustReasonDto; response: unknown };
  /** Préparer une version */
  "POST /platform/trust/versions": { body: VersionDto; response: unknown };
  /** Valider une version (RSSI, distinct de l’auteur et des propriétaires) */
  "POST /platform/trust/versions/{v}/validate": { body: never; response: unknown };
  /** Publier une version validée (immuable) */
  "POST /platform/trust/versions/{v}/publish": { body: never; response: unknown };
  /** Ajouter un document de Govern One (partageable ou non) */
  "POST /platform/trust/documents": { body: DocumentDto; response: unknown };
  /** Publier une version de l’accord de confidentialité */
  "POST /platform/trust/nda": { body: NdaDto; response: unknown };
  /** Registre des demandes (exportable avec empreinte) */
  "GET /platform/trust/requests": { body: never; response: unknown };
  /** Accepter ou refuser une demande (motif) */
  "POST /platform/trust/requests/{id}/decide": { body: DecideDto; response: unknown };
  /** Révoquer un accès (effet immédiat sur tous les liens) */
  "POST /platform/trust/requests/{id}/revoke": { body: never; response: unknown };
  /** Page sécurité publique (dernière version publiée) */
  "GET /trust": { body: never; response: unknown };
  /** Historique public des versions */
  "GET /trust/versions": { body: never; response: unknown };
  /** Version publiée */
  "GET /trust/versions/{v}": { body: never; response: unknown };
  /** Documents partageables sous accord de confidentialité */
  "GET /trust/documents": { body: never; response: unknown };
  /** Accord de confidentialité en vigueur */
  "GET /trust/nda": { body: never; response: unknown };
  /** Demander des documents (accord accepté) */
  "POST /trust/requests": { body: RequestDto; response: unknown };
  /** Mes documents accordés */
  "GET /trust/access/{token}": { body: never; response: unknown };
  /** Lien signé de 15 minutes */
  "POST /trust/access/{token}/documents/{id}/link": { body: never; response: unknown };
  /** Télécharger un document (lien signé) */
  "GET /trust/download": { body: never; response: unknown };
  /** Demander l’export complet des données */
  "POST /exports": { body: never; response: unknown };
  /** Exports de l’organisation et leur avancement */
  "GET /exports": { body: never; response: unknown };
  /** État d’un export */
  "GET /exports/{id}": { body: never; response: unknown };
  /** Obtenir les liens de téléchargement */
  "POST /exports/{id}/links": { body: never; response: unknown };
  /** Registre des incidents */
  "GET /platform/incidents": { body: never; response: unknown };
  /** Ouvrir un incident */
  "POST /platform/incidents": { body: OpenIncidentDto; response: unknown };
  /** Synthèse annuelle (sans donnée client) */
  "GET /platform/incidents/annual-summary": { body: never; response: unknown };
  /** Journaux gelés par un incident en cours */
  "GET /platform/incidents/frozen-logs": { body: never; response: unknown };
  /** Fiches pays de notification */
  "GET /platform/incidents/country-sheets": { body: never; response: unknown };
  /** Enregistrer une fiche pays validée par un conseil */
  "POST /platform/incidents/country-sheets": { body: SheetDto; response: unknown };
  /** Contrôle avant ouverture de pays */
  "GET /platform/incidents/country-gate": { body: never; response: unknown };
  /** Mettre à jour la page de statut */
  "POST /platform/incidents/status": { body: StatusDto; response: unknown };
  /** Valider la page de statut (second lecteur) */
  "POST /platform/incidents/status/{id}/publish": { body: never; response: unknown };
  /** Manquements de détection du mois (indicateur) */
  "GET /platform/incidents/detection-misses": { body: never; response: unknown };
  /** Incident et son registre */
  "GET /platform/incidents/{id}": { body: never; response: unknown };
  /** Obligations de notification des pays concernés */
  "GET /platform/incidents/{id}/obligations": { body: never; response: unknown };
  /** Nommer les responsables (incident, communication) */
  "POST /platform/incidents/{id}/roles": { body: RolesDto; response: unknown };
  /** Ajouter une ligne au registre */
  "POST /platform/incidents/{id}/entries": { body: EntryDto; response: unknown };
  /** Confirmer l’impact sur un client */
  "POST /platform/incidents/{id}/client-impact": { body: ClientImpactDto; response: unknown };
  /** Décision signée de notifier ou de ne pas notifier */
  "POST /platform/incidents/{id}/notification-decision": { body: DecisionDto; response: unknown };
  /** Déclarer la remise en service */
  "POST /platform/incidents/{id}/resolved": { body: ResolveDto; response: unknown };
  /** Enregistrer l’analyse post-incident */
  "POST /platform/incidents/{id}/postmortem": { body: PostmortemDto; response: unknown };
  /** Analyser un manquement de détection */
  "POST /platform/incidents/{id}/detection-miss": { body: DetectionMissDto; response: unknown };
  /** Clore un incident */
  "POST /platform/incidents/{id}/close": { body: never; response: unknown };
  /** Informer les clients */
  "POST /platform/incidents/{id}/communications": { body: CommunicationDto; response: unknown };
  /** État des services Govern One */
  "GET /status": { body: never; response: unknown };
  /** Plage de couverture en UTC et heures locales */
  "GET /platform/operations/coverage": { body: never; response: unknown };
  /** Planning d’astreinte */
  "GET /platform/operations/oncall": { body: never; response: unknown };
  /** Publier une semaine d’astreinte */
  "POST /platform/operations/oncall": { body: PeriodDto; response: unknown };
  /** Contrôler les trous de planning (4 semaines) */
  "POST /platform/operations/oncall/check": { body: never; response: unknown };
  /** Alertes de supervision */
  "GET /platform/operations/alerts": { body: never; response: unknown };
  /** Recevoir une alerte de la supervision */
  "POST /platform/operations/alerts": { body: AlertDto; response: unknown };
  /** Acquitter une alerte */
  "POST /platform/operations/alerts/{id}/ack": { body: never; response: unknown };
  /** Revue de couverture (trimestre) */
  "GET /platform/operations/review": { body: never; response: unknown };
  /** Passer la plateforme en lecture seule (ou revenir) */
  "POST /platform/operations/read-only": { body: ReadOnlyDto; response: unknown };
  /** Démarrer un test de reprise ou de restauration */
  "POST /platform/operations/dr-tests": { body: DrStartDto; response: unknown };
  /** Test de reprise et rapport */
  "GET /platform/operations/dr-tests/{id}": { body: never; response: unknown };
  /** Enregistrer une étape (journal plateforme chaîné) */
  "POST /platform/operations/dr-tests/{id}/steps": { body: DrStepDto; response: unknown };
  /** Contrôle d’intégrité */
  "POST /platform/operations/dr-tests/{id}/integrity": { body: DrIntegrityDto; response: unknown };
  /** Signer le rapport (CTO) */
  "POST /platform/operations/dr-tests/{id}/sign": { body: never; response: unknown };
  /** Vérifier un rapport (recalcul de l’empreinte) */
  "POST /platform/operations/dr-tests/verify": { body: DrVerifyDto; response: unknown };
  /** Mode de la plateforme */
  "GET /status/mode": { body: never; response: unknown };
  /** Sorties de clients */
  "GET /platform/exits": { body: never; response: unknown };
  /** Ouvrir la sortie d’un client */
  "POST /platform/exits": { body: OpenExitDto; response: unknown };
  /** Sortie, destruction et certificat */
  "GET /platform/exits/{id}": { body: never; response: unknown };
  /** Approuver la destruction (RSSI puis CTO, distincts) */
  "POST /platform/exits/{id}/approve": { body: never; response: unknown };
  /** Exécuter la destruction */
  "POST /platform/exits/{id}/destroy": { body: never; response: unknown };
  /** Signer le certificat de destruction (CTO) */
  "POST /platform/exits/{id}/certificate/sign": { body: never; response: unknown };
  /** Sortie en cours (date de fin de grâce) */
  "GET /exit": { body: never; response: unknown };
  /** Accuser réception de l’export, ou y renoncer par écrit */
  "POST /exit/acknowledge": { body: AckDto; response: unknown };
  /** Confirmer par écrit la destruction des données (MFA) */
  "POST /exit/confirm": { body: ConfirmDto; response: unknown };
  /** Publier une version de la politique d’usage des données par l’IA */
  "POST /platform/ai/policy": { body: AiPolicyDto; response: unknown };
  /** Coupe-circuit (global ou par client) */
  "POST /platform/ai/killswitch": { body: KillDto; response: unknown };
  /** Approuver côté Govern One un engagement de levée de l’interdiction d’entraînement */
  "POST /platform/ai/tenants/{tenantId}/training": { body: CommitmentDto; response: unknown };
  /** Réglages IA */
  "GET /ai": { body: never; response: unknown };
  /** Politique d’usage des données par l’IA en vigueur */
  "GET /ai/policy": { body: never; response: unknown };
  /** Activer l’IA (MFA, politique acceptée, fournisseur approuvé) */
  "POST /ai/enable": { body: EnableAiDto; response: unknown };
  /** Désactiver l’IA */
  "POST /ai/disable": { body: never; response: unknown };
  /** Approuver côté client un engagement de levée de l’interdiction d’entraînement */
  "POST /ai/training": { body: CommitmentDto; response: unknown };
  /** Déposer une preuve (corps binaire) */
  "POST /evidence": { body: never; response: unknown };
  /** Lister les preuves du périmètre */
  "GET /evidence": { body: never; response: unknown };
  /** État des preuves attendues d’un contrôle ou d’une obligation (US-E08-11) */
  "GET /evidence/expected": { body: never; response: unknown };
  /** Déclarer une preuve attendue (US-E08-11) */
  "POST /evidence/expected": { body: ExpectedDto; response: unknown };
  /** Activer une preuve attendue Brouillon née d’un plan de conformité (D11.9) */
  "POST /evidence/expected/{id}/activate": { body: never; response: unknown };
  /** Poser un gel de conservation (US-E08-09.2) */
  "POST /legal-holds": { body: HoldDto; response: unknown };
  /** Gels de conservation actifs (US-E08-09.2) */
  "GET /legal-holds": { body: never; response: unknown };
  /** Un objet est-il gelé ? */
  "GET /legal-holds/check": { body: never; response: unknown };
  /** Demander ou confirmer la levée d’un gel */
  "POST /legal-holds/{id}/lift": { body: LiftDto; response: unknown };
  /** Détail d’une preuve */
  "GET /evidence/{id}": { body: never; response: unknown };
  /** Supprimer une preuve (refusé) */
  "DELETE /evidence/{id}": { body: never; response: unknown };
  /** Télécharger le fichier d’une preuve */
  "GET /evidence/{id}/content": { body: never; response: unknown };
  /** Remplacer le fichier (refusé) */
  "PUT /evidence/{id}/content": { body: never; response: unknown };
  /** Qualifier une preuve (US-E08-05.2) */
  "POST /evidence/{id}/qualify": { body: QualifyDto; response: unknown };
  /** Lier ou délier une preuve (US-E08-06) */
  "POST /evidence/{id}/links": { body: EvidenceLinkDto; response: unknown };
  /** Fixer la validité d’une preuve (US-E08-06) */
  "POST /evidence/{id}/validity": { body: ValidityDto; response: unknown };
  /** Générer un lot de preuves signé (archive tar : fichiers, manifeste, signature, clé publique, instructions) */
  "POST /evidence-exports": { body: ExportDto; response: unknown };
  /** Mes lots de preuves (conservés 7 jours) */
  "GET /evidence-exports": { body: never; response: unknown };
  /** Détail d’un lot : statut, fichiers, exclus, empreinte de l’archive */
  "GET /evidence-exports/{id}": { body: never; response: unknown };
  /** Lien de téléchargement signé de 15 minutes, réservé au demandeur (EVIDENCE.EXPORT_DOWNLOADED) */
  "POST /evidence-exports/{id}/link": { body: never; response: unknown };
  /** Envoyer le lot à un tiers : toujours refusé (403 EXTERNAL_SHARE_FORBIDDEN) */
  "POST /evidence-exports/{id}/send": { body: never; response: unknown };
  /** Couverture de la vérification d’intégrité (7 jours glissants) et écarts */
  "GET /evidence-integrity": { body: never; response: unknown };
  /** Lancer tout de suite la tranche de vérification du jour */
  "POST /evidence-integrity/run": { body: never; response: unknown };
  /** Demander un dossier de preuves (R1, R2, R5, R10) */
  "POST /audit-packs": { body: AuditPackDto; response: unknown };
  /** Mes dossiers */
  "GET /audit-packs": { body: never; response: unknown };
  /** Suivi d’un dossier (demandeur seul) */
  "GET /audit-packs/{id}": { body: never; response: unknown };
  /** Lien de téléchargement de 15 minutes (R8, R9 : 410 LINK_EXPIRED après 7 jours) */
  "POST /audit-packs/{id}/link": { body: never; response: unknown };
  /** Envoi à un tiers : toujours refusé (R10) */
  "POST /audit-packs/{id}/send": { body: never; response: unknown };
  /** Demander une preuve à un contributeur interne ou externe */
  "POST /evidence-requests": { body: CreateRequestDto; response: unknown };
  /** Mes demandes (envoyées ou reçues) */
  "GET /evidence-requests": { body: never; response: unknown };
  /** Demande et dépôts en zone d’attente (visibles du demandeur ; le contributeur ne voit que les siens) */
  "GET /evidence-requests/{id}": { body: never; response: unknown };
  /** Déposer (contributeur interne désigné) : corps binaire, en-têtes Content-Type et X-File-Name */
  "POST /evidence-requests/{id}/deposits": { body: never; response: unknown };
  /** Accepter un dépôt : la preuve entre dans la bibliothèque (source IMPORT), liée si demandé */
  "POST /evidence-requests/{id}/deposits/{depositId}/accept": { body: AcceptDto; response: unknown };
  /** Refuser un dépôt (motif de 20 caractères, contributeur informé) */
  "POST /evidence-requests/{id}/deposits/{depositId}/refuse": { body: ReasonDto; response: unknown };
  /** Prolonger le lien externe de 14 jours (2 fois au plus, motif) */
  "POST /evidence-requests/{id}/extend": { body: ReasonDto; response: unknown };
  /** Révoquer le lien externe (refus 410 immédiat) */
  "POST /evidence-requests/{id}/revoke-link": { body: never; response: unknown };
  /** Clôturer la demande (dépôts non acceptés supprimés 30 jours après) */
  "POST /evidence-requests/{id}/close": { body: never; response: unknown };
  /** Annuler la demande */
  "POST /evidence-requests/{id}/cancel": { body: never; response: unknown };
  /** Échéance, message et limites restantes du lien (aucune donnée de la bibliothèque) */
  "GET /evidence-drop/{tenantId}/{token}": { body: never; response: unknown };
  /** Déposer un fichier (corps binaire, en-têtes Content-Type et X-File-Name) */
  "POST /evidence-drop/{tenantId}/{token}": { body: never; response: unknown };
  /** Créer et affecter une action (US-E08-01.1) */
  "POST /actions": { body: CreateActionDto; response: unknown };
  /** Lister les actions */
  "GET /actions": { body: never; response: unknown };
  /** Ma vue personnelle (US-E08-04) */
  "GET /actions/me": { body: never; response: unknown };
  /** Publier un brouillon (US-E08-01.2) */
  "POST /actions/{id}/publish": { body: never; response: unknown };
  /** Détail d’une action */
  "GET /actions/{id}": { body: never; response: unknown };
  /** Accepter ou refuser une action affectée (US-E08-01.2) */
  "POST /actions/{id}/respond": { body: RespondDto; response: unknown };
  /** Réaffecter une action */
  "POST /actions/{id}/reassign": { body: ReassignDto; response: unknown };
  /** Déclarer l’avancement (US-E08-02.1) */
  "POST /actions/{id}/progress": { body: ProgressDto; response: unknown };
  /** Reporter l’échéance (US-E08-02.2) */
  "POST /actions/{id}/postpone": { body: PostponeDto; response: unknown };
  /** Soumettre la clôture (US-E08-03) */
  "POST /actions/{id}/closure": { body: ClosureDto; response: unknown };
  /** Valider ou refuser la clôture (US-E08-03) */
  "POST /actions/{id}/validate": { body: ValidateDto; response: unknown };
  /** Annuler une action */
  "POST /actions/{id}/cancel": { body: CancelDto; response: unknown };
  /** Traduire une version publiée (R3) : Draft */
  "POST /platform/regulatory/obligations/{key}/versions/{v}/translations": { body: TranslationDto; response: unknown };
  /** Traductions d’une obligation, par version et langue */
  "GET /platform/regulatory/obligations/{key}/translations": { body: never; response: unknown };
  /** Soumettre une traduction à la validation */
  "POST /platform/regulatory/translations/{id}/submit": { body: never; response: unknown };
  /** Validation experte, QA et publication (REG.TRANSLATION_PUBLISHED) */
  "POST /platform/regulatory/translations/{id}/review": { body: TranslationReviewDto; response: unknown };
  /** Relations et leurs versions */
  "GET /platform/regulatory/relations": { body: never; response: unknown };
  /** Brouillon de relation (prévaut sur, complète, équivalente à, en conflit avec) */
  "POST /platform/regulatory/relations": { body: RelationDto; response: unknown };
  /** Modifier ou retirer une relation : nouvelle version à valider */
  "POST /platform/regulatory/relations/{key}/versions": { body: RelationRevisionDto; response: unknown };
  /** Validation experte et publication (expert habilité, distinct de l’auteur) */
  "POST /platform/regulatory/relations/{key}/validate": { body: never; response: unknown };
  /** Modèles et versions */
  "GET /platform/regulatory/templates": { body: never; response: unknown };
  /** Créer un modèle (Draft) */
  "POST /platform/regulatory/templates": { body: TemplateDto; response: unknown };
  /** Nouvelle version (Draft) */
  "POST /platform/regulatory/templates/{key}/versions": { body: TemplateFieldsDto; response: unknown };
  /** Soumettre à la validation (In Review) */
  "POST /platform/regulatory/templates/{key}/submit": { body: never; response: unknown };
  /** Validation experte et publication (Published) */
  "POST /platform/regulatory/templates/{key}/validate": { body: never; response: unknown };
  /** Archiver un modèle (instances conservées) */
  "POST /platform/regulatory/templates/{key}/archive": { body: TemplateReasonDto; response: unknown };
  /** Demandes de pack (accusé en retard en tête) */
  "GET /platform/pack-requests": { body: never; response: unknown };
  /** Accuser réception d’une demande (P-MOT-19 : 2 jours ouvrés) */
  "POST /platform/pack-requests/{id}/acknowledge": { body: never; response: unknown };
  /** Registre des droits : Éditions qui incluent chaque pack, option premium */
  "GET /platform/pack-rights": { body: never; response: unknown };
  /** Ouvrir ou fermer un pack par Édition (R2, R4, R5) */
  "PUT /platform/pack-rights/{packKey}": { body: PackRightDto; response: unknown };
  /** Options octroyées par le pont de droits (D11.11) */
  "GET /platform/pack-rights/grants": { body: never; response: unknown };
  /** Proposer l’octroi d’une option à une organisation */
  "POST /platform/pack-rights/grants": { body: PackGrantDto; response: unknown };
  /** Seconde approbation de l’octroi (ENTL.PACK_GRANTED) */
  "POST /platform/pack-rights/grants/{id}/decision": { body: GrantDecisionDto; response: unknown };
  /** Proposer le retrait d’une option */
  "POST /platform/pack-rights/grants/{id}/revoke": { body: GrantRevokeDto; response: unknown };
  /** Seconde approbation du retrait (ENTL.PACK_REVOKED) */
  "POST /platform/pack-rights/grants/{id}/revoke/decision": { body: GrantDecisionDto; response: unknown };
  /** Registre de veille (hors cadence en tête) */
  "GET /platform/regulatory/watch": { body: never; response: unknown };
  /** Créer une entrée (R1, R2) */
  "POST /platform/regulatory/watch": { body: WatchEntryDto; response: unknown };
  /** Entrée, consultations et signaux */
  "GET /platform/regulatory/watch/{key}": { body: never; response: unknown };
  /** Demander un changement de cadence ou de SLA (R3, DE11) */
  "POST /platform/regulatory/watch/{key}/params": { body: WatchParamDto; response: unknown };
  /** Seconde approbation d’un changement (R3) */
  "POST /platform/regulatory/watch/{key}/params/approve": { body: WatchApproveDto; response: unknown };
  /** Proposer le calendrier de jours ouvrés (R11) */
  "POST /platform/regulatory/watch/{key}/calendar": { body: WatchCalendarDto; response: unknown };
  /** Approuver le calendrier (R11) */
  "POST /platform/regulatory/watch/{key}/calendar/approve": { body: never; response: unknown };
  /** Changer le responsable de veille (R10) */
  "PATCH /platform/regulatory/watch/{key}/owner": { body: WatchOwnerDto; response: unknown };
  /** Suspendre ou réactiver une entrée */
  "PATCH /platform/regulatory/watch/{key}/status": { body: WatchStatusDto; response: unknown };
  /** Enregistrer une consultation (R4, R6) */
  "POST /platform/regulatory/watch/{key}/consultations": { body: WatchConsultDto; response: unknown };
  /** Rattacher le texte enregistré à une détection (R6) */
  "POST /platform/regulatory/watch/{key}/detections/{id}/source": { body: WatchDetectionDto; response: unknown };
  /** Qualifier un signal de veille (R9) */
  "POST /platform/regulatory/watch/signals/{id}/qualify": { body: WatchQualifyDto; response: unknown };
  /** Tableau de suivi des revues (R8) */
  "GET /platform/regulatory/reviews": { body: never; response: unknown };
  /** Export CSV du suivi (R8, cellules neutralisées) */
  "GET /platform/regulatory/reviews/export": { body: never; response: unknown };
  /** Owner et SLA de mise à jour du pack */
  "PATCH /platform/regulatory/packs/{key}/review-settings": { body: PackReviewSettingsDto; response: unknown };
  /** Attester une revue sans modification (R6, R7) */
  "POST /platform/regulatory/packs/{key}/reviews/attest": { body: PackAttestDto; response: unknown };
  /** Écriture refusée (405) : valeurs calculées depuis le circuit */
  "GET /platform/regulatory/kpis": { body: never; response: unknown };
  /** Écriture refusée (405) : valeurs calculées depuis le circuit */
  "POST /platform/regulatory/kpis": { body: never; response: unknown };
  /** Écriture refusée (405) : valeurs calculées depuis le circuit */
  "PUT /platform/regulatory/kpis": { body: never; response: unknown };
  /** Écriture refusée (405) : valeurs calculées depuis le circuit */
  "DELETE /platform/regulatory/kpis": { body: never; response: unknown };
  /** Écriture refusée (405) : valeurs calculées depuis le circuit */
  "PATCH /platform/regulatory/kpis": { body: never; response: unknown };
  /** Écriture refusée (405) : valeurs calculées depuis le circuit */
  "OPTIONS /platform/regulatory/kpis": { body: never; response: unknown };
  /** Écriture refusée (405) : valeurs calculées depuis le circuit */
  "HEAD /platform/regulatory/kpis": { body: never; response: unknown };
  /** Écriture refusée (405) : valeurs calculées depuis le circuit */
  "SEARCH /platform/regulatory/kpis": { body: never; response: unknown };
  /** Export CSV des valeurs et règles (cellules neutralisées) ; REG.KPI_EXPORTED */
  "GET /platform/regulatory/kpis/export": { body: never; response: unknown };
  /** Écriture refusée (405) : valeurs calculées depuis le circuit */
  "GET /platform/regulatory/kpis/{path}": { body: never; response: unknown };
  /** Écriture refusée (405) : valeurs calculées depuis le circuit */
  "POST /platform/regulatory/kpis/{path}": { body: never; response: unknown };
  /** Écriture refusée (405) : valeurs calculées depuis le circuit */
  "PUT /platform/regulatory/kpis/{path}": { body: never; response: unknown };
  /** Écriture refusée (405) : valeurs calculées depuis le circuit */
  "DELETE /platform/regulatory/kpis/{path}": { body: never; response: unknown };
  /** Écriture refusée (405) : valeurs calculées depuis le circuit */
  "PATCH /platform/regulatory/kpis/{path}": { body: never; response: unknown };
  /** Écriture refusée (405) : valeurs calculées depuis le circuit */
  "OPTIONS /platform/regulatory/kpis/{path}": { body: never; response: unknown };
  /** Écriture refusée (405) : valeurs calculées depuis le circuit */
  "HEAD /platform/regulatory/kpis/{path}": { body: never; response: unknown };
  /** Écriture refusée (405) : valeurs calculées depuis le circuit */
  "SEARCH /platform/regulatory/kpis/{path}": { body: never; response: unknown };
  /** Formules versionnées (R8) */
  "GET /platform/regulatory/kpi-formulas": { body: never; response: unknown };
  /** Proposer une nouvelle version des formules (R8) */
  "POST /platform/regulatory/kpi-formulas": { body: KpiFormulaDto; response: unknown };
  /** Seconde approbation d’une version des formules (DE11) */
  "POST /platform/regulatory/kpi-formulas/{version}/decision": { body: KpiFormulaDecisionDto; response: unknown };
  /** Experts valideurs (E10-14) */
  "GET /platform/regulatory/experts": { body: never; response: unknown };
  /** Habiliter un expert par juridiction et période (E10-14) */
  "POST /platform/regulatory/experts": { body: ExpertDto; response: unknown };
  /** Déclarer un conflit d’intérêts (expert) */
  "POST /platform/regulatory/experts/me/conflicts": { body: ConflictDto; response: unknown };
  /** Textes sources */
  "GET /platform/regulatory/sources": { body: never; response: unknown };
  /** Enregistrer un texte source (E10-01.1) */
  "POST /platform/regulatory/sources": { body: SourceDto; response: unknown };
  /** Capturer la source officielle (E10-01.2) */
  "POST /platform/regulatory/sources/{key}/captures": { body: CaptureDto; response: unknown };
  /** Qualifier les droits de réutilisation (E10-16) */
  "POST /platform/regulatory/sources/{key}/rights": { body: RightsDto; response: unknown };
  /** Modifier, remplacer ou abroger un texte (E10-17) */
  "POST /platform/regulatory/sources/{key}/lifecycle": { body: LifecycleDto; response: unknown };
  /** Obligations */
  "GET /platform/regulatory/obligations": { body: never; response: unknown };
  /** Décomposer un texte en obligation (E10-02, 03) */
  "POST /platform/regulatory/obligations": { body: ObligationDto; response: unknown };
  /** Analyse à blanc ou reprise par lot (E10-10.1, 10.2) */
  "POST /platform/regulatory/obligations/import": { body: ImportDto; response: unknown };
  /** Reprise de l’existant par lot (E10-10.2) : obligations Draft « hérité, non validé » */
  "POST /platform/regulatory/imports": { body: LegacyImportDto; response: unknown };
  /** Rapport d’un lot de reprise et captures à compléter */
  "GET /platform/regulatory/imports/{batch}": { body: never; response: unknown };
  /** Annuler un lot (motif) : retrait logique tant que tout est Draft et non modifié */
  "POST /platform/regulatory/imports/{batch}/cancel": { body: ImportCancelDto; response: unknown };
  /** Détail d’une obligation et de ses versions */
  "GET /platform/regulatory/obligations/{key}": { body: never; response: unknown };
  /** Modifier le brouillon (auteur seul) */
  "POST /platform/regulatory/obligations/{key}/edit": { body: ContentDto; response: unknown };
  /** Nouvelle version (E10-09) */
  "POST /platform/regulatory/obligations/{key}/versions": { body: VersionDto; response: unknown };
  /** Soumettre à la revue experte (E10-04) */
  "POST /platform/regulatory/obligations/{key}/submit": { body: never; response: unknown };
  /** Revue experte (E10-05) */
  "POST /platform/regulatory/obligations/{key}/review": { body: ReviewDto; response: unknown };
  /** Approuver (E10-04) */
  "POST /platform/regulatory/obligations/{key}/approve": { body: never; response: unknown };
  /** Packs */
  "GET /platform/regulatory/packs": { body: never; response: unknown };
  /** Créer un pack (E10-07) */
  "POST /platform/regulatory/packs": { body: PackDto; response: unknown };
  /** Traduction française non officielle de la fiche (E11-18) */
  "POST /platform/regulatory/packs/{key}/translation": { body: PackTranslationDto; response: unknown };
  /** Détail d’un pack et de ses versions publiées */
  "GET /platform/regulatory/packs/{key}": { body: never; response: unknown };
  /** Composer le pack et déclarer sa maturité (E10-07) */
  "POST /platform/regulatory/packs/{key}/compose": { body: ComposeDto; response: unknown };
  /** Contrôles QA avant publication (E10-06) */
  "GET /platform/regulatory/packs/{key}/qa": { body: never; response: unknown };
  /** Publier une version (E10-08) */
  "POST /platform/regulatory/packs/{key}/publish": { body: PublishDto; response: unknown };
  /** Vérifier l’intégrité d’une version publiée (E10-09) */
  "GET /platform/regulatory/packs/{key}/versions/{v}/verify": { body: never; response: unknown };
  /** Exporter le contenu applicable à une date (E10-12.2) */
  "GET /regulatory/packs/{key}/export": { body: never; response: unknown };
  /** Écriture refusée (405) : consultation en lecture seule */
  "GET /regulatory/packs/{key}/asof": { body: never; response: unknown };
  /** Écriture refusée (405) : consultation en lecture seule */
  "POST /regulatory/packs/{key}/asof": { body: never; response: unknown };
  /** Écriture refusée (405) : consultation en lecture seule */
  "PUT /regulatory/packs/{key}/asof": { body: never; response: unknown };
  /** Écriture refusée (405) : consultation en lecture seule */
  "DELETE /regulatory/packs/{key}/asof": { body: never; response: unknown };
  /** Écriture refusée (405) : consultation en lecture seule */
  "PATCH /regulatory/packs/{key}/asof": { body: never; response: unknown };
  /** Écriture refusée (405) : consultation en lecture seule */
  "OPTIONS /regulatory/packs/{key}/asof": { body: never; response: unknown };
  /** Écriture refusée (405) : consultation en lecture seule */
  "HEAD /regulatory/packs/{key}/asof": { body: never; response: unknown };
  /** Écriture refusée (405) : consultation en lecture seule */
  "SEARCH /regulatory/packs/{key}/asof": { body: never; response: unknown };
  /** État d’un export à date en arrière-plan (E10-12.2 R4) */
  "GET /regulatory/exports/{id}": { body: never; response: unknown };
  /** Catalogue des packs publiés */
  "GET /regulatory/packs": { body: never; response: unknown };
  /** Activer un pack pour des entités */
  "POST /regulatory/packs/{key}/activate": { body: ActivateDto; response: unknown };
  /** Désactiver un pack (motif de 20 caractères) */
  "POST /regulatory/packs/{key}/deactivate": { body: DeactivateDto; response: unknown };
  /** Obligations applicables (lecture seule) */
  "GET /regulatory/obligations": { body: never; response: unknown };
  /** Politiques attendues manquantes (E03-06) */
  "GET /regulatory/expected-policies": { body: never; response: unknown };
  /** Lier un objet à une obligation applicable (E03-06) */
  "POST /regulatory/obligations/{key}/links": { body: ObligationLinkDto; response: unknown };
  /** Annoter une obligation (R1) */
  "POST /regulatory/obligations/{key}/annotations": { body: AnnotationDto; response: unknown };
  /** Annotations (« à relire » après changement de version) et exigences qui précisent l’obligation (R5, R6) */
  "GET /regulatory/obligations/{key}/overlay": { body: never; response: unknown };
  /** Relecture faite après changement de version (R6) */
  "POST /regulatory/annotations/{id}/reviewed": { body: never; response: unknown };
  /** Retirer une annotation : archivage avec historique (R9) */
  "POST /regulatory/annotations/{id}/archive": { body: OverlayReasonDto; response: unknown };
  /** Créer une exigence interne INT- (R3, R5) */
  "POST /regulatory/internal-requirements": { body: RequirementDto; response: unknown };
  /** Exigences internes d’une entité */
  "GET /regulatory/internal-requirements": { body: never; response: unknown };
  /** Indicateur distinct « exigences internes traitées » (R4) */
  "GET /regulatory/internal-requirements/indicator": { body: never; response: unknown };
  /** Export : texte source et ajouts de l’organisation en rubriques distinctes (R7) */
  "GET /regulatory/overlay/export": { body: never; response: unknown };
  /** Marquer une exigence interne traitée ou ouverte */
  "POST /regulatory/internal-requirements/{key}/status": { body: RequirementStatusDto; response: unknown };
  /** Retirer une exigence interne : archivage avec historique (R9) */
  "POST /regulatory/internal-requirements/{key}/archive": { body: OverlayReasonDto; response: unknown };
  /** Modification du contenu source refusée (403, AUTHZ.DENIED) */
  "PUT /regulatory/obligations/{key}": { body: never; response: unknown };
  /** Modification du contenu source refusée (403, AUTHZ.DENIED) */
  "PATCH /regulatory/obligations/{key}": { body: never; response: unknown };
  /** Modification du contenu source refusée (403, AUTHZ.DENIED) */
  "PUT /regulatory/obligations/{key}/{path}": { body: never; response: unknown };
  /** Modification du contenu source refusée (403, AUTHZ.DENIED) */
  "PATCH /regulatory/obligations/{key}/{path}": { body: never; response: unknown };
  /** Suppression refusée (409) : archivage seulement */
  "DELETE /regulatory/annotations/{id}": { body: never; response: unknown };
  /** Suppression refusée (409) : archivage seulement */
  "DELETE /regulatory/internal-requirements/{key}": { body: never; response: unknown };
  /** Points de vigilance (R1, R2, R6) */
  "GET /regulatory/entities/{id}/vigilance": { body: never; response: unknown };
  /** Export des arbitrages avec la mention « déclaré par l’organisation » (R10) */
  "GET /regulatory/entities/{id}/arbitrations/export": { body: never; response: unknown };
  /** Versions de l’arbitrage (R7) */
  "GET /regulatory/entities/{id}/vigilance/{relation}/arbitrations": { body: never; response: unknown };
  /** Arbitrer (R3, R4, R5, R7) */
  "POST /regulatory/entities/{id}/vigilance/{relation}/arbitration": { body: ArbitrationDto; response: unknown };
  /** Approuver un arbitrage (R5) */
  "POST /regulatory/entities/{id}/vigilance/{relation}/arbitration/approve": { body: never; response: unknown };
  /** Bibliothèque : modèles publiés des packs activés (R1) */
  "GET /regulatory/templates": { body: never; response: unknown };
  /** Modèle et ses instances dans le périmètre (R7) */
  "GET /regulatory/templates/{key}": { body: never; response: unknown };
  /** Instancier en Brouillon dans le module cible (R2, R4, R5, R6) */
  "POST /regulatory/templates/{key}/instantiate": { body: InstantiateDto; response: unknown };
  /** Mise à niveau groupée, 100 instances au plus (08.2 R6) */
  "POST /regulatory/template-instances/upgrade-batch": { body: UpgradeBatchDto; response: unknown };
  /** Instance : modèle source, version, écart au modèle, mise à niveau disponible */
  "GET /regulatory/template-instances/{id}": { body: never; response: unknown };
  /** Adapter la copie (R3) */
  "POST /regulatory/template-instances/{id}/adapt": { body: TemplateFieldsDto; response: unknown };
  /** Comparaison à trois voies (08.2 R2, R7) */
  "GET /regulatory/template-instances/{id}/upgrade": { body: never; response: unknown };
  /** Appliquer la mise à niveau (08.2 R3, R4, R8) */
  "POST /regulatory/template-instances/{id}/upgrade": { body: UpgradeDto; response: unknown };
  /** Refuser la mise à niveau avec motif (08.2 R5) */
  "POST /regulatory/template-instances/{id}/upgrade/decline": { body: TemplateReasonDto; response: unknown };
  /** Mes packs : inclus, option premium, non inclus (R1) */
  "GET /regulatory/my-packs": { body: never; response: unknown };
  /** Demander un pack complémentaire (R2, R3) */
  "POST /regulatory/packs/{key}/request": { body: never; response: unknown };
  /** Suppression refusée (409) : archivage seulement */
  "DELETE /regulatory/packs/{key}": { body: never; response: unknown };
  /** Suppression refusée (409) : archivage seulement */
  "DELETE /regulatory/packs/{key}/{path}": { body: never; response: unknown };
  /** Modèle d’import de contrôles (E05-01.3) : 10 champs obligatoires et valeurs admises */
  "GET /controls/import/template": { body: never; response: unknown };
  /** Aperçu d’un import (corps binaire, en-tête X-File-Name) : CSV ou XLSX, sans écriture */
  "POST /controls/imports": { body: never; response: unknown };
  /** État d’un import (aperçu, confirmation, annulation) */
  "GET /controls/imports/{id}": { body: never; response: unknown };
  /** Rapport CSV des erreurs (ligne, colonne, code) */
  "GET /controls/imports/{id}/report": { body: never; response: unknown };
  /** Confirmer l’import : avis de droits, tout ou rien ou lignes valides, contrôles au statut Brouillon */
  "POST /controls/imports/{id}/confirm": { body: ImportConfirmDto; response: unknown };
  /** Annuler un import sous 24 h (aucun contrôle modifié, activé, lié ou testé) */
  "POST /controls/imports/{id}/rollback": { body: never; response: unknown };
  /** Activer des contrôles Brouillon en lot : récapitulatif, puis résultat par contrôle (OWNER_INVALID) */
  "POST /controls/activate-batch": { body: ActivateBatchDto; response: unknown };
  /** Mes tests, charge utile légère pour le téléphone (E05-09) */
  "GET /control-tests/mine/mobile": { body: never; response: unknown };
  /** Rattacher une pièce de terrain à un élément (idempotent par test, élément, empreinte) */
  "POST /control-tests/{id}/pieces": { body: PieceDto; response: unknown };
  /** Synchroniser une file hors ligne : pièces, puis résultats, puis soumission */
  "POST /control-tests/{id}/sync": { body: SyncDto; response: unknown };
  /** Créer un contrôle (E05-01.1) */
  "POST /controls": { body: CreateControlDto; response: unknown };
  /** Bibliothèque des contrôles */
  "GET /controls": { body: never; response: unknown };
  /** Importer des contrôles depuis un CSV (E05-01.3) */
  "POST /controls/import": { body: ImportControlsDto; response: unknown };
  /** Contrôles recommandés par les packs activés (E05-02.1) */
  "GET /controls/recommendations": { body: never; response: unknown };
  /** Accepter, adapter ou refuser un contrôle recommandé (E05-02.1) */
  "POST /controls/recommendations/decide": { body: DecideDto; response: unknown };
  /** Matrice risques-contrôles et anomalies (E05-08) */
  "GET /controls/matrix": { body: never; response: unknown };
  /** Détail d’un contrôle */
  "GET /controls/{id}": { body: never; response: unknown };
  /** Modifier un contrôle : nouvelle version (E05-01.2) */
  "POST /controls/{id}/versions": { body: UpdateControlDto; response: unknown };
  /** Réaffecter un contrôle (E05-01.2) */
  "POST /controls/{id}/reassign": { body: ReassignControlDto; response: unknown };
  /** Activer un contrôle Brouillon né d’un plan de conformité (D11.9) */
  "POST /controls/{id}/activate": { body: ControlFieldsDto; response: unknown };
  /** Désactiver un contrôle (E05-01.2) */
  "POST /controls/{id}/deactivate": { body: ReasonDto; response: unknown };
  /** Lever le signal « à réexaminer » (E05-02.2) */
  "POST /controls/{id}/review-flag/clear": { body: ReasonDto; response: unknown };
  /** Définir le plan de test (E05-03.1) et générer le calendrier (03.2) */
  "POST /controls/{id}/test-plan": { body: PlanDto; response: unknown };
  /** Calendrier des tests (E05-03.2) */
  "GET /control-tests": { body: never; response: unknown };
  /** Détail d’un test */
  "GET /control-tests/{id}": { body: never; response: unknown };
  /** Tirer l’échantillon (E05-04.1) */
  "POST /control-tests/{id}/start": { body: StartDto; response: unknown };
  /** Consigner les résultats par élément (E05-04.1) */
  "POST /control-tests/{id}/results": { body: ResultsDto; response: unknown };
  /** Proposer une conclusion (E05-04.1) */
  "POST /control-tests/{id}/submit": { body: SubmitTestDto; response: unknown };
  /** Relire, valider et figer la conclusion (E05-04.2) */
  "POST /control-tests/{id}/review": { body: ReviewTestDto; response: unknown };
  /** Déficiences (E05-06) */
  "GET /deficiencies": { body: never; response: unknown };
  /** Déclarer une déficience issue d’un audit ou d’une auto-évaluation (E05-06.1) */
  "POST /deficiencies": { body: DeficiencyDto; response: unknown };
  /** Détail d’une déficience */
  "GET /deficiencies/{id}": { body: never; response: unknown };
  /** Qualifier une déficience (E05-06.1) */
  "POST /deficiencies/{id}/qualify": { body: QualifyDeficiencyDto; response: unknown };
  /** Lier une action de remédiation (E05-06.2) */
  "POST /deficiencies/{id}/actions": { body: LinkActionDto; response: unknown };
  /** Demander un retest (E05-06.2) */
  "POST /deficiencies/{id}/retest": { body: RetestDto; response: unknown };
  /** Accepter une déficience (E05-06.2) */
  "POST /deficiencies/{id}/accept": { body: ReasonDto; response: unknown };
  /** Lancer une campagne (R1) */
  "POST /csa-campaigns": { body: LaunchCsaDto; response: unknown };
  /** Campagnes du périmètre */
  "GET /csa-campaigns": { body: never; response: unknown };
  /** Campagne et taux de réponse */
  "GET /csa-campaigns/{id}": { body: never; response: unknown };
  /** Tâches de la campagne (suivi des réponses) */
  "GET /csa-campaigns/{id}/tasks": { body: never; response: unknown };
  /** Écarts auto-évaluation et test (R7) */
  "GET /csa-campaigns/{id}/gaps": { body: never; response: unknown };
  /** Clôturer avant la date de fin (R9) */
  "POST /csa-campaigns/{id}/close": { body: CsaCloseDto; response: unknown };
  /** Mes tâches d’auto-évaluation */
  "GET /csa-tasks/mine": { body: never; response: unknown };
  /** Tâche (propriétaire ou lecteur du périmètre) */
  "GET /csa-tasks/{id}": { body: never; response: unknown };
  /** Répondre (R2 à R4, R8) */
  "POST /csa-tasks/{id}/answer": { body: CsaAnswerDto; response: unknown };
  /** Réaffecter une tâche (R6) */
  "POST /csa-tasks/{id}/reassign": { body: CsaReassignDto; response: unknown };
  /** Ouvrir un envoi par fragments (taille, format, empreinte contrôlés avant tout octet) */
  "POST /uploads": { body: OpenUploadDto; response: unknown };
  /** État d’un envoi : blocs reçus et manquants, taille de fragment conseillée */
  "GET /uploads/{id}": { body: never; response: unknown };
  /** Annuler un envoi (fragments supprimés) */
  "DELETE /uploads/{id}": { body: never; response: unknown };
  /** Envoyer un fragment (application/octet-stream, en-tête X-Fragment-SHA256) */
  "PUT /uploads/{id}/fragments/{start}": { body: never; response: unknown };
  /** Finaliser : empreinte recalculée, fichier confié au dépôt des preuves */
  "POST /uploads/{id}/complete": { body: never; response: unknown };
  /** Durée de conservation des signalements clos (US-E01-16 R8) */
  "GET /ethics/whistleblowing-retention": { body: never; response: unknown };
  /** Fixer la durée de conservation des signalements clos (US-E01-16 R8) */
  "PUT /ethics/whistleblowing-retention": { body: RetentionDto; response: unknown };
  /** Paramètres anticorruption d’une entité (E07-02.1) */
  "GET /ethics/settings": { body: never; response: unknown };
  /** Paramétrer seuils, plafond et circuit (E07-02.1) */
  "PUT /ethics/settings/{entityId}": { body: SettingsDto; response: unknown };
  /** Fonction conformité, suppléant et référents (E07-10) */
  "GET /ethics/designation": { body: never; response: unknown };
  /** Désigner la fonction conformité anticorruption (E07-10) */
  "PUT /ethics/designation": { body: DesignationDto; response: unknown };
  /** Déclarer un cadeau ou une invitation (E07-01) */
  "POST /ethics/gifts": { body: GiftDto; response: unknown };
  /** Mes déclarations, à approuver, ou registre (fonction conformité) */
  "GET /ethics/gifts": { body: never; response: unknown };
  /** Détail d’une déclaration */
  "GET /ethics/gifts/{id}": { body: never; response: unknown };
  /** Approuver ou refuser (E07-02.2) */
  "POST /ethics/gifts/{id}/decide": { body: GiftDecisionDto; response: unknown };
  /** Retirer sa déclaration en attente */
  "POST /ethics/gifts/{id}/withdraw": { body: never; response: unknown };
  /** Déclarer un conflit d’intérêts (E07-03.1) */
  "POST /ethics/conflicts": { body: CoiDto; response: unknown };
  /** Mes déclarations ou registre (fonction conformité) */
  "GET /ethics/conflicts": { body: never; response: unknown };
  /** Qualifier un conflit et fixer la récusation (E07-03.1, 03.2) */
  "POST /ethics/conflicts/{id}/qualify": { body: QualifyCoiDto; response: unknown };
  /** Mettre fin à une situation de conflit */
  "POST /ethics/conflicts/{id}/end": { body: EndCoiDto; response: unknown };
  /** Lancer une campagne (R1, R2) */
  "POST /ethics/campaigns": { body: LaunchDeclarationCampaignDto; response: unknown };
  /** Campagnes (Responsable éthique et lecteurs anticorruption) */
  "GET /ethics/campaigns": { body: never; response: unknown };
  /** Mes tâches de campagne */
  "GET /ethics/campaign-tasks/mine": { body: never; response: unknown };
  /** Répondre « rien à déclarer » (R3) */
  "POST /ethics/campaign-tasks/{id}/nothing-to-declare": { body: never; response: unknown };
  /** Campagne et taux de complétion (R6) */
  "GET /ethics/campaigns/{id}": { body: never; response: unknown };
  /** Suivi nominatif des réponses (Responsable éthique, R9) */
  "GET /ethics/campaigns/{id}/responses": { body: never; response: unknown };
  /** Clôturer (R8) */
  "POST /ethics/campaigns/{id}/close": { body: never; response: unknown };
  /** Tableau des indicateurs (R1) */
  "GET /ethics/reporting": { body: never; response: unknown };
  /** Export signé des compteurs affichés (R7, E09-06) */
  "GET /ethics/reporting/export": { body: never; response: unknown };
  /** Formations (réponses attendues visibles du seul Responsable éthique) */
  "GET /trainings": { body: never; response: unknown };
  /** Créer une formation : lien https par langue, questionnaire optionnel (05.1 R1, R2) */
  "POST /trainings": { body: TrainingDto; response: unknown };
  /** Formation et ses versions */
  "GET /trainings/{id}": { body: never; response: unknown };
  /** Nouvelle version (les affectations existantes gardent la leur) */
  "POST /trainings/{id}/versions": { body: VersionDto; response: unknown };
  /** Déposer un fichier de contenu (25 Mo au plus, antivirus, empreinte) : nouvelle version */
  "POST /trainings/{id}/files": { body: never; response: unknown };
  /** Affecter à une population figée avec échéance (05.1 R3, R4, R10) */
  "POST /trainings/{id}/assignments": { body: AssignDto; response: unknown };
  /** Suivi : taux de réalisation, masqué sous P-REP-01 hors Responsable éthique (05.1 R6, R8) */
  "GET /training-assignments/{id}": { body: never; response: unknown };
  /** Affectation additionnelle après le lancement, avec sa propre échéance (05.1 R3) */
  "POST /training-assignments/{id}/recipients": { body: AddRecipientsDto; response: unknown };
  /** Mes formations */
  "GET /training-tasks": { body: never; response: unknown };
  /** Mon équipe : statut et date, jamais réponses ni score (05.2 R7) */
  "GET /training-tasks/team": { body: never; response: unknown };
  /** Ma formation : contenu dans ma langue, questionnaire sans réponses attendues */
  "GET /training-tasks/{id}": { body: never; response: unknown };
  /** Contenu fichier, reprise par plage (Range) (05.1 R9) */
  "GET /training-tasks/{id}/content": { body: never; response: unknown };
  /** Valider une réponse, conservée après coupure (05.2 R8) */
  "PUT /training-tasks/{id}/answers/{qid}": { body: AnswerDto; response: unknown };
  /** Déclarer la formation terminée ou soumettre le questionnaire (05.2 R1 à R4) */
  "POST /training-tasks/{id}/submit": { body: SubmitDto; response: unknown };
  /** Exporter l’attestation : empreinte recalculée identique à la génération (05.2 R9) */
  "GET /training-tasks/{id}/attestation": { body: never; response: unknown };
  /** Synthèse par pays et par processus : pire niveau résiduel et distribution, jamais une moyenne (R6) */
  "GET /corruption-map/synthesis": { body: never; response: unknown };
  /** Export CSV daté, avec périmètre et filtres, journalisé (R9) */
  "GET /corruption-map/synthesis/export": { body: never; response: unknown };
  /** Risque de corruption : cotation (méthode active), scénarios, contrôles */
  "GET /corruption-map/risks/{riskId}": { body: never; response: unknown };
  /** Ajouter un scénario : processus, pays, type de tiers (R1, R2) */
  "POST /corruption-map/risks/{riskId}/scenarios": { body: ScenarioDto; response: unknown };
  /** Lier un contrôle de la bibliothèque (R5) */
  "POST /corruption-map/scenarios/{id}/controls": { body: ControlLinkDto; response: unknown };
  /** Exposition d’un pays saisie par l’organisation ; aucun indice fourni (R4) */
  "GET /corruption-map/countries/{code}": { body: never; response: unknown };
  /** Saisir le niveau d’exposition d’un pays et sa source (R4) */
  "PUT /corruption-map/countries/{code}": { body: CountryDto; response: unknown };
  /** Signalements (référents : tous ; enquêteur : les siens ; jamais ceux qui vous visent) */
  "GET /whistleblowing/reports": { body: never; response: unknown };
  /** Lire un signalement (contenu déchiffré, lecture journalisée) */
  "GET /whistleblowing/reports/{id}": { body: never; response: unknown };
  /** Accuser réception (sous 7 jours) */
  "POST /whistleblowing/reports/{id}/acknowledge": { body: never; response: unknown };
  /** Qualifier et affecter un enquêteur (E07-07.1) */
  "POST /whistleblowing/reports/{id}/qualify": { body: QualifyReportDto; response: unknown };
  /** Écrire au lanceur d’alerte (E07-06.2) */
  "POST /whistleblowing/reports/{id}/messages": { body: MessageDto; response: unknown };
  /** Conclure l’enquête (E07-07.2, enquêteur) */
  "POST /whistleblowing/reports/{id}/conclude": { body: ConcludeDto; response: unknown };
  /** Clore et informer le lanceur d’alerte (E07-07.2) */
  "POST /whistleblowing/reports/{id}/close": { body: MessageDto; response: unknown };
  /** Déclarer un conflit et se récuser (US-E01-16 R5) */
  "POST /whistleblowing/reports/{id}/recuse": { body: ReasonDto; response: unknown };
  /** Télécharger une pièce jointe (instructeur habilité ; lecture journalisée sans contenu) */
  "GET /whistleblowing/reports/{id}/attachments/{n}": { body: never; response: unknown };
  /** Piste des accès au dossier (US-E01-16 R4) */
  "GET /whistleblowing/reports/{id}/access-trail": { body: never; response: unknown };
  /** Exporter un signalement (US-E01-16 R6) */
  "POST /whistleblowing/reports/{id}/export": { body: ReasonDto; response: unknown };
  /** Certificat de destruction signé (US-E01-16 R8) */
  "GET /whistleblowing/reports/{id}/certificate": { body: never; response: unknown };
  /** Formulaire léger (E07-12) : libellés dans la langue demandée, limites, jeton d’idempotence */
  "GET /whistleblowing/{tenantId}/form": { body: never; response: unknown };
  /** Ouvrir l’envoi d’une pièce par blocs de 256 Ko (jeton aléatoire, 24 h) */
  "POST /whistleblowing/{tenantId}/uploads": { body: WbUploadDto; response: unknown };
  /** Blocs reçus et manquants (reprise après coupure) */
  "GET /whistleblowing/{tenantId}/uploads/{token}": { body: never; response: unknown };
  /** Envoyer un fragment (1 à 4 blocs, en-tête X-Fragment-SHA256), idempotent */
  "PUT /whistleblowing/{tenantId}/uploads/{token}/fragments/{start}": { body: never; response: unknown };
  /** Déposer un signalement, anonyme ou nominatif (E07-06.1) */
  "POST /whistleblowing/{tenantId}/reports": { body: FileReportDto; response: unknown };
  /** Suivre son signalement (E07-06.2) */
  "POST /whistleblowing/{tenantId}/follow": { body: FollowDto; response: unknown };
  /** Écrire aux référents, ou signaler des représailles (E07-06.2, 07.2) */
  "POST /whistleblowing/{tenantId}/messages": { body: ReporterMessageDto; response: unknown };
  /** Référentiels */
  "GET /compliance/frameworks": { body: never; response: unknown };
  /** Créer un référentiel ou une version par import (E06-01.1, 01.2) */
  "POST /compliance/frameworks/import": { body: ImportFrameworkDto; response: unknown };
  /** Exigences d’un référentiel */
  "GET /compliance/frameworks/{key}": { body: never; response: unknown };
  /** Archiver un référentiel (E06-01.2) */
  "POST /compliance/frameworks/{key}/archive": { body: ReasonDto; response: unknown };
  /** État de conformité d’une entité sur un référentiel */
  "GET /compliance/frameworks/{key}/status": { body: never; response: unknown };
  /** Évaluer une exigence ou une obligation (E06-02.1, 02.2) */
  "POST /compliance/assessments": { body: AssessDto; response: unknown };
  /** Détail et historique d’une évaluation */
  "GET /compliance/assessments/{id}": { body: never; response: unknown };
  /** Approuver ou refuser une non-applicabilité (quatre yeux, E06-02.2) */
  "POST /compliance/assessments/{id}/na-decision": { body: DecisionDto; response: unknown };
  /** Dérogations (expirées signalées) */
  "GET /compliance/derogations": { body: never; response: unknown };
  /** Demander une dérogation (E06-09) */
  "POST /compliance/derogations": { body: DerogationDto; response: unknown };
  /** Approuver ou refuser une dérogation (E06-09) */
  "POST /compliance/derogations/{id}/decision": { body: DecisionDto; response: unknown };
  /** Matrice d’équivalences (R9, R12) */
  "GET /compliance/mappings": { body: never; response: unknown };
  /** Proposer une équivalence (R1, R5, R10) */
  "POST /compliance/mappings": { body: ProposeMappingDto; response: unknown };
  /** Équivalences validées d’un élément (R6, R7) */
  "GET /compliance/mappings/for-element": { body: never; response: unknown };
  /** Valider (RESP_CONF distinct, 14 jours, R2 à R4) */
  "POST /compliance/mappings/{id}/validate": { body: never; response: unknown };
  /** Retirer avec motif (R12) */
  "POST /compliance/mappings/{id}/revoke": { body: RevokeMappingDto; response: unknown };
  /** Inspections du périmètre */
  "GET /inspections": { body: never; response: unknown };
  /** Enregistrer une inspection « Annoncée » (R1, R2) */
  "POST /inspections": { body: OpenInspectionDto; response: unknown };
  /** Fiche : constats, actions liées, « sans réponse planifiée » */
  "GET /inspections/{id}": { body: never; response: unknown };
  /** Passer « En cours » */
  "POST /inspections/{id}/start": { body: never; response: unknown };
  /** Ajouter un constat de l’autorité (R3) */
  "POST /inspections/{id}/findings": { body: FindingDto; response: unknown };
  /** Rattacher une action d’E08-01 au constat (R4) */
  "POST /inspections/{id}/findings/{fid}/actions": { body: LinkActionDto; response: unknown };
  /** Constat « sans suite » motivé (R6) */
  "POST /inspections/{id}/findings/{fid}/no-follow-up": { body: ReasonDto; response: unknown };
  /** Clôturer (RESP_CONF, R6, R9) */
  "POST /inspections/{id}/close": { body: NoteDto; response: unknown };
  /** Addendum daté après clôture (R9) */
  "POST /inspections/{id}/addenda": { body: NoteDto; response: unknown };
  /** Transmission à l’autorité : toujours refusée hors diffusion approuvée (R8) */
  "POST /inspections/{id}/transmit": { body: never; response: unknown };
  /** Checklists du périmètre, résumé « x sur y éléments prêts » */
  "GET /readiness-checklists": { body: never; response: unknown };
  /** Générer la checklist depuis un référentiel actif (R1, R2) */
  "POST /readiness-checklists": { body: CreateChecklistDto; response: unknown };
  /** Checklist recalculée : éléments, causes, dernière vérification, résumé en effectifs (R3, R4, R7) */
  "GET /readiness-checklists/{id}": { body: never; response: unknown };
  /** Ajouter un élément manuel, 200 au plus (R5, R6) */
  "POST /readiness-checklists/{id}/items": { body: ManualItemDto; response: unknown };
  /** Déclaration « Prêt » d’un élément manuel par son responsable (R5) */
  "POST /readiness-checklists/{id}/items/{itemId}/ready": { body: DeclareReadyDto; response: unknown };
  /** Figer un instantané en lecture seule, avec empreinte SHA-256 (R11) */
  "POST /readiness-checklists/{id}/snapshots": { body: FreezeDto; response: unknown };
  /** Instantanés figés */
  "GET /readiness-checklists/{id}/snapshots": { body: never; response: unknown };
  /** Export CSV d’un instantané avec la mention « outil d’aide » (R11) */
  "GET /readiness-checklists/{id}/snapshots/{sid}/export": { body: never; response: unknown };
  /** Revues menées pour un calendrier */
  "GET /review-sessions": { body: never; response: unknown };
  /** Ouvrir une revue : dossier daté en lecture seule (R1, R10) */
  "POST /review-sessions": { body: OpenSessionDto; response: unknown };
  /** Revue : éléments, « non revus », décisions référencées, signature */
  "GET /review-sessions/{id}": { body: never; response: unknown };
  /** Reconfirmer avec rejeu des conditions d’E06-02.2 (R2, R3) */
  "POST /review-sessions/{id}/items/{code}/reconfirm": { body: never; response: unknown };
  /** Relier la nouvelle évaluation saisie par E06-02.1 (R4) */
  "POST /review-sessions/{id}/items/{code}/modified": { body: never; response: unknown };
  /** Marquer « non revu » avec un motif (R5) */
  "POST /review-sessions/{id}/items/{code}/skip": { body: SkipDto; response: unknown };
  /** Référencer une décision d’E03-03 (revue de direction, R9) */
  "POST /review-sessions/{id}/decisions": { body: DecisionRefDto; response: unknown };
  /** Signer par un RESP_CONF distinct du préparateur et figer l’instantané (R6 à R8) */
  "POST /review-sessions/{id}/sign": { body: never; response: unknown };
  /** Vérifier l’intégrité de l’instantané (R12) */
  "POST /review-sessions/{id}/verify": { body: never; response: unknown };
  /** Export CSV de l’instantané signé (R12) */
  "GET /review-sessions/{id}/export": { body: never; response: unknown };
  /** Programmer une revue (R1 à R3) */
  "POST /compliance/reviews": { body: CreateReviewDto; response: unknown };
  /** Calendrier des revues (R8) */
  "GET /compliance/reviews": { body: never; response: unknown };
  /** Revues en retard et évaluations périmées (R6) */
  "GET /compliance/reviews/indicators": { body: never; response: unknown };
  /** Export signé du calendrier (R9, E09-06) */
  "GET /compliance/reviews/export": { body: never; response: unknown };
  /** Revue */
  "GET /compliance/reviews/{id}": { body: never; response: unknown };
  /** Replanifier (R7) */
  "PATCH /compliance/reviews/{id}": { body: RescheduleReviewDto; response: unknown };
  /** Ma langue (US-E01-17) */
  "GET /preferences/language": { body: never; response: unknown };
  /** Changer ma langue (US-E01-17 R2, R7) */
  "PUT /preferences/language": { body: LanguageDto; response: unknown };
  /** Langue par défaut de l’organisation (P-I18N-02) */
  "PUT /organization/language": { body: LanguageDto; response: unknown };
  /** Fiches pays (P-LOC-02) */
  "GET /platform/countries": { body: never; response: unknown };
  /** Fiche d’un pays et son historique */
  "GET /platform/countries/{code}": { body: never; response: unknown };
  /** Enregistrer l’avis du conseil local (COUNTRY.CLEARANCE_RECORDED) */
  "PUT /platform/countries/{code}/clearance": { body: ClearanceDto; response: unknown };
  /** Marquer une condition remplie (RC4 : pas le rédacteur) */
  "POST /platform/countries/{code}/conditions/{index}/fulfil": { body: never; response: unknown };
  /** Activer le pays (COUNTRY.ACTIVATED) */
  "POST /platform/countries/{code}/activate": { body: never; response: unknown };
  /** Localisation des données par pays activé (US-E02-22) */
  "GET /trust/data-location": { body: never; response: unknown };
  /** Clés publiques de signature de l’organisation */
  "GET /signatures/{tenantId}/keys": { body: never; response: unknown };
  /** Vérifier un document signé (E09-06) */
  "POST /signatures/{tenantId}/verify": { body: VerifyDto; response: unknown };
  /** Univers d’audit classé par priorité (E06-03.1) */
  "GET /audits/programs/{year}/proposal": { body: never; response: unknown };
  /** Établir ou réviser le programme annuel (E06-03.1) */
  "PUT /audits/programs/{year}": { body: ProgramDto; response: unknown };
  /** Programme annuel et ses versions */
  "GET /audits/programs/{year}": { body: never; response: unknown };
  /** Soumettre le programme à l’approbation */
  "POST /audits/programs/{year}/submit": { body: never; response: unknown };
  /** Approuver ou refuser le programme (quatre yeux, E06-03.1) */
  "POST /audits/programs/{year}/decision": { body: DecisionDto; response: unknown };
  /** Charge des auditeurs sur l’année (E06-03.2) */
  "GET /audits/workload": { body: never; response: unknown };
  /** Ouvrir une mission (E06-04.1) */
  "POST /audits/missions": { body: MissionDto; response: unknown };
  /** Missions visibles */
  "GET /audits/missions": { body: never; response: unknown };
  /** Détail d’une mission et avancement */
  "GET /audits/missions/{id}": { body: never; response: unknown };
  /** Programme de travail (E06-04.1) */
  "PUT /audits/missions/{id}/work-program": { body: WorkProgramDto; response: unknown };
  /** Audités de la mission */
  "PUT /audits/missions/{id}/auditees": { body: AuditeesDto; response: unknown };
  /** Passer à l’étape suivante (E06-04.1, 04.3) */
  "POST /audits/missions/{id}/advance": { body: ReasonDto; response: unknown };
  /** Annuler une mission (motivé) */
  "POST /audits/missions/{id}/cancel": { body: ReasonDto; response: unknown };
  /** Affecter un auditeur (E06-03.2) */
  "POST /audits/missions/{id}/team": { body: AssignDto; response: unknown };
  /** Déclarer son indépendance, ou un conflit (retrait de la mission) */
  "POST /audits/missions/{id}/independence": { body: IndependenceDto; response: unknown };
  /** Retirer un membre de l’équipe (motivé) */
  "POST /audits/missions/{id}/team/{userId}/withdraw": { body: ReasonDto; response: unknown };
  /** Feuilles de travail de la mission */
  "GET /audits/missions/{id}/workpapers": { body: never; response: unknown };
  /** Documenter une étape (E06-04.2) */
  "POST /audits/missions/{id}/workpapers": { body: WorkpaperDto; response: unknown };
  /** Modifier sa feuille (brouillon ou renvoyée), versions conservées */
  "PATCH /audits/workpapers/{id}": { body: WorkpaperUpdateDto; response: unknown };
  /** Soumettre sa feuille à la supervision */
  "POST /audits/workpapers/{id}/submit": { body: never; response: unknown };
  /** Superviser une feuille (E06-04.3) */
  "POST /audits/workpapers/{id}/review": { body: ReviewDto; response: unknown };
  /** Demandes d’information de la mission (retards signalés) */
  "GET /audits/missions/{id}/requests": { body: never; response: unknown };
  /** Adresser une demande d’information à un audité (E06-11) */
  "POST /audits/missions/{id}/requests": { body: RequestDto; response: unknown };
  /** Clore une demande d’information */
  "POST /audits/requests/{id}/close": { body: CommentDto; response: unknown };
  /** Constats de la mission */
  "GET /audits/missions/{id}/findings": { body: never; response: unknown };
  /** Formaliser un constat (E06-05.1) */
  "POST /audits/missions/{id}/findings": { body: FindingDto; response: unknown };
  /** Modifier un constat avant envoi (versions conservées) */
  "PATCH /audits/findings/{id}": { body: FindingUpdateDto; response: unknown };
  /** Envoyer le constat à l’audité (E06-05.2) */
  "POST /audits/findings/{id}/send": { body: never; response: unknown };
  /** Position de l’audit sur un désaccord (E06-05.2) */
  "POST /audits/findings/{id}/position": { body: TextDto; response: unknown };
  /** Établir le projet de rapport (E06-05.3) */
  "POST /audits/missions/{id}/report": { body: ReportDraftDto; response: unknown };
  /** Émettre le rapport (E06-05.3) */
  "POST /audits/reports/{id}/issue": { body: never; response: unknown };
  /** Préparer un erratum (nouvelle version motivée) */
  "POST /audits/reports/{id}/erratum": { body: ErratumDto; response: unknown };
  /** Diffuser le rapport (E06-12) */
  "POST /audits/reports/{id}/distribution": { body: DistributionDto; response: unknown };
  /** Retirer un destinataire */
  "DELETE /audits/reports/{id}/distribution/{userId}": { body: never; response: unknown };
  /** Lire un rapport selon son niveau de diffusion (E06-12) */
  "GET /audits/reports/{id}": { body: never; response: unknown };
  /** Télécharger le PDF scellé (niveau intégral) */
  "GET /audits/reports/{id}/pdf": { body: never; response: unknown };
  /** Suivi des recommandations (E06-06) */
  "GET /audits/recommendations": { body: never; response: unknown };
  /** Rattacher une action de mise en œuvre (E06-06) */
  "POST /audits/findings/{id}/actions": { body: ActionDto; response: unknown };
  /** Vérifier la mise en œuvre (E06-06) */
  "POST /audits/findings/{id}/verify": { body: VerifyDto; response: unknown };
  /** Vue de l’audité (E06-11) */
  "GET /audits/auditee": { body: never; response: unknown };
  /** Répondre à une demande d’information (E06-11) */
  "POST /audits/auditee/requests/{id}/answer": { body: AnswerDto; response: unknown };
  /** Répondre à un constat dans le délai (E06-05.2) */
  "POST /audits/auditee/findings/{id}/response": { body: ResponseDto; response: unknown };
  /** Ma vue de tableau de bord (vue du rôle par défaut, ou personnalisée) */
  "GET /dashboard/view": { body: never; response: unknown };
  /** Enregistrer ma vue (12 widgets au plus, ordre compris ; 422 WIDGET_LIMIT) */
  "PUT /dashboard/view": { body: ViewDto; response: unknown };
  /** Revenir à la vue par défaut du rôle (filtres conservés) */
  "POST /dashboard/view/reset": { body: never; response: unknown };
  /** Mes filtres et ceux partagés avec mon rôle */
  "GET /dashboard/filters": { body: never; response: unknown };
  /** Enregistrer un filtre (20 au plus ; 422 FILTER_LIMIT), partageable avec un rôle (DASH.FILTER_SHARED) */
  "POST /dashboard/filters": { body: FilterDto; response: unknown };
  /** Appliquer un filtre : intersection avec mon périmètre (404 « filtre supprimé ») */
  "GET /dashboard/filters/{id}": { body: never; response: unknown };
  /** Supprimer un de mes filtres */
  "DELETE /dashboard/filters/{id}": { body: never; response: unknown };
  /** Enregistrements qui composent un indicateur (50 par page ; numérateur et dénominateur séparés pour un taux) */
  "GET /kpis/{key}/drill": { body: never; response: unknown };
  /** Chaîne obligation, risques, contrôles, tests et preuves en vigueur à une date (lecture seule) */
  "GET /obligations/{key}/chain": { body: never; response: unknown };
  /** Dossier de preuve signé (PDF) : chaîne, versions, empreintes recalculées à l’export */
  "GET /obligations/{key}/chain/dossier": { body: never; response: unknown };
  /** Planifier l’envoi périodique d’un rapport (E09-08) */
  "POST /report-schedules": { body: ScheduleDto; response: unknown };
  /** Planifications de votre périmètre */
  "GET /report-schedules": { body: never; response: unknown };
  /** Planification, occurrences et historique */
  "GET /report-schedules/{id}": { body: never; response: unknown };
  /** Mettre en pause, reprendre ou supprimer une planification (motif de 20 caractères) */
  "POST /report-schedules/{id}/{action}": { body: ScheduleReasonDto; response: unknown };
  /** Instantanés disponibles (E09-07) */
  "GET /kpi-snapshots": { body: never; response: unknown };
  /** Comparer deux dates (E09-07 R4 à R6) */
  "GET /kpi-snapshots/compare": { body: never; response: unknown };
  /** Courbe mensuelle d’un indicateur (E09-07 R7) */
  "GET /kpi-snapshots/curve": { body: never; response: unknown };
  /** Aperçu du recalcul de l’historique (valeurs touchées, 10 plus gros écarts) */
  "POST /kpi-snapshots/recompute/{key}/preview": { body: never; response: unknown };
  /** Approuver le recalcul (personne distincte, MFA ; 422 PREVIEW_REQUIRED si l’aperçu est absent ou périmé) */
  "POST /kpi-snapshots/recompute/{id}/approve": { body: never; response: unknown };
  /** Lire un instantané, filtré à votre périmètre (E09-07 R10) */
  "GET /kpi-snapshots/{id}": { body: never; response: unknown };
  /** Refusé : un instantané est immuable (409 SNAPSHOT_IMMUTABLE) */
  "PUT /kpi-snapshots/{id}": { body: never; response: unknown };
  /** Refusé : un instantané est immuable (409 SNAPSHOT_IMMUTABLE) */
  "PATCH /kpi-snapshots/{id}": { body: never; response: unknown };
  /** Refusé : un instantané est immuable (409 SNAPSHOT_IMMUTABLE) */
  "DELETE /kpi-snapshots/{id}": { body: never; response: unknown };
  /** Tableau de bord d’une entité (E09-03.2) */
  "GET /dashboard": { body: never; response: unknown };
  /** Mesures disponibles pour les indicateurs */
  "GET /kpis/catalog": { body: never; response: unknown };
  /** Indicateurs définis et leur version courante */
  "GET /kpis": { body: never; response: unknown };
  /** Définir un indicateur (E09-03.1) */
  "POST /kpis": { body: KpiDto; response: unknown };
  /** Indicateur et ses versions */
  "GET /kpis/{key}": { body: never; response: unknown };
  /** Nouvelle version de formule (E09-03.1) */
  "POST /kpis/{key}/versions": { body: KpiRevisionDto; response: unknown };
  /** Historique des mesures d’un indicateur */
  "GET /kpis/{key}/history": { body: never; response: unknown };
  /** Mesurer maintenant (en plus de la mesure quotidienne) */
  "POST /kpis/measure": { body: never; response: unknown };
  /** Gabarits de rapport */
  "GET /report-templates": { body: never; response: unknown };
  /** Créer ou versionner un gabarit (E09-05.1) */
  "PUT /report-templates": { body: TemplateDto; response: unknown };
  /** Publier une version en brouillon (US-E01-18 R2) */
  "POST /report-templates/{key}/versions/{version}/publish": { body: never; response: unknown };
  /** Rapports du périmètre */
  "GET /reports": { body: never; response: unknown };
  /** Générer un rapport (E09-05.1, 05.2) */
  "POST /reports": { body: GenerateDto; response: unknown };
  /** Rapport et son circuit */
  "GET /reports/{id}": { body: never; response: unknown };
  /** Rafraîchir l’instantané d’un brouillon */
  "POST /reports/{id}/refresh": { body: never; response: unknown };
  /** Soumettre à validation (E09-12) */
  "POST /reports/{id}/submit": { body: never; response: unknown };
  /** Valider ou renvoyer (E09-12, 05.2) */
  "POST /reports/{id}/review": { body: ReviewDto; response: unknown };
  /** Figer et signer (E09-12) */
  "POST /reports/{id}/freeze": { body: never; response: unknown };
  /** Préparer un erratum (E09-12) */
  "POST /reports/{id}/erratum": { body: ErratumDto; response: unknown };
  /** Préparer la version dans l’autre langue (US-E01-18 R4) */
  "POST /reports/{id}/translation": { body: TranslationDto; response: unknown };
  /** Export signé (E09-06) */
  "GET /reports/{id}/export": { body: never; response: unknown };
  /** Manifeste de signature détachée (E09-06) */
  "GET /reports/{id}/signature": { body: never; response: unknown };
  /** Huit indicateurs du programme de tests et des déficiences (R1 à R6) */
  "GET /control-indicators": { body: never; response: unknown };
  /** Export CSV journalisé (R8) */
  "GET /control-indicators/export": { body: never; response: unknown };
  /** Liste filtrée d’un indicateur (R2), de même nombre que la tuile */
  "GET /control-indicators/{key}": { body: never; response: unknown };
  /** Modèles de consolidation et leurs versions */
  "GET /consolidation/models": { body: never; response: unknown };
  /** Créer un modèle (Brouillon v1, CONSOL.MODEL_CREATED) */
  "POST /consolidation/models": { body: ModelDto; response: unknown };
  /** Modèle, versions, bandeau d’attestation */
  "GET /consolidation/models/{id}": { body: never; response: unknown };
  /** Modifier le Brouillon (409 MODEL_FROZEN sinon) */
  "PUT /consolidation/models/{id}": { body: ModelDto; response: unknown };
  /** Nouvelle version Brouillon d’un modèle approuvé */
  "POST /consolidation/models/{id}/versions": { body: never; response: unknown };
  /** Demander l’approbation (auteur ; 409 RATE_MISSING si une paire de devises manque) */
  "POST /consolidation/models/{id}/request-approval": { body: never; response: unknown };
  /** Approuver (personne distincte, MFA récente, sous 14 jours ; CONSOL.MODEL_APPROVED en écriture fermée) */
  "POST /consolidation/models/{id}/approve": { body: never; response: unknown };
  /** Déclarer l’attestation d’un expert-comptable (non vérifiée par Govern One) */
  "POST /consolidation/models/{id}/versions/{v}/attestation": { body: AttestationDto; response: unknown };
  /** Lancer une exécution (immuable) sur le périmètre autorisé */
  "POST /consolidation/models/{id}/runs": { body: RunDto; response: unknown };
  /** Exécutions d’un modèle visibles dans votre périmètre */
  "GET /consolidation/models/{id}/runs": { body: never; response: unknown };
  /** Résultat d’une exécution : valeurs, détail par entité, distribution, rapprochement, taux, bandeaux, empreintes */
  "GET /consolidation/runs/{id}": { body: never; response: unknown };
  /** Proposer une fusion, une scission ou une sortie (RESTRUCT.PROPOSED, aperçu par compteurs) */
  "POST /restructurings": { body: ProposeDto; response: unknown };
  /** Demandes de restructuration de votre périmètre */
  "GET /restructurings": { body: never; response: unknown };
  /** Demande, aperçu, lots de transfert et résultat */
  "GET /restructurings/{id}": { body: never; response: unknown };
  /** Approuver (personne distincte du demandeur, MFA récente, sous 14 jours ; écriture fermée) */
  "POST /restructurings/{id}/approve": { body: never; response: unknown };
  /** Annuler avant la date d’effet (motif ; 409 RESTRUCT_ALREADY_EXECUTED ensuite) */
  "POST /restructurings/{id}/cancel": { body: ReasonDto; response: unknown };
  /** Reprendre une exécution en échec (idempotente) */
  "POST /restructurings/{id}/resume": { body: never; response: unknown };
  /** Carte centrée sur un objet, avec liste indentée équivalente */
  "GET /relations-map": { body: never; response: unknown };
  /** Exporter la liste de relations affichée (CSV) */
  "GET /relations-map/export": { body: never; response: unknown };
  /** Exporter la carte affichée en image (PNG, 10.4 R1, R6) */
  "GET /relations-map/export.png": { body: never; response: unknown };
  /** État d’un export asynchrone (10.4 R4) */
  "GET /relations-map/exports/{id}": { body: never; response: unknown };
  /** Objets orphelins et chaînes rompues selon les règles en vigueur */
  "GET /relations-map/breaks": { body: never; response: unknown };
  /** Règles de chaîne (versions, date d’effet) */
  "GET /chain-rules": { body: never; response: unknown };
  /** Proposer une règle ou une nouvelle version (422 CHAIN_RULE_INVALID) */
  "POST /chain-rules": { body: RuleDto; response: unknown };
  /** Approuver (personne distincte ; CHAIN.RULE_CHANGED en écriture fermée) */
  "POST /chain-rules/{key}/approve": { body: never; response: unknown };
  /** Registre des types de rétention et politique de chacun */
  "GET /retention/types": { body: never; response: unknown };
  /** Proposer une politique (durée de 1 jour à 50 ans, événement de départ, référence d’avis) */
  "POST /retention/types/{key}/policies": { body: ProposeDto; response: unknown };
  /** Aperçu d’impact de la politique en attente à la date d’effet (aucune suppression) */
  "GET /retention/types/{key}/preview": { body: never; response: unknown };
  /** Approuver la politique en attente (personne distincte, MFA, date d’effet ≥ 30 jours) */
  "POST /retention/types/{key}/approve": { body: ApproveDto; response: unknown };
  /** Produire maintenant les listes de purge (sinon le 1er du mois) */
  "POST /retention/purge-lists": { body: never; response: unknown };
  /** Listes de purge et leur statut */
  "GET /retention/purge-lists": { body: never; response: unknown };
  /** Liste de purge : objets, compteurs, empreinte, validation, délai de grâce */
  "GET /retention/purge-lists/{id}": { body: never; response: unknown };
  /** Valider une liste (personne distincte, MFA) : grâce de 48 h puis purge */
  "POST /retention/purge-lists/{id}/validate": { body: never; response: unknown };
  /** Exclure un objet pendant le délai de grâce (motif de 20 caractères) */
  "POST /retention/purge-lists/{id}/exclude": { body: ExcludeDto; response: unknown };
  /** Annuler le lot avant l’exécution (motif de 20 caractères) */
  "POST /retention/purge-lists/{id}/cancel": { body: ReasonDto; response: unknown };
  /** Certificat de purge signé (compteurs, validateurs, politique, avis ; sans contenu) */
  "GET /retention/purge-lists/{id}/certificate": { body: never; response: unknown };
  /** Créer un document (version 1.0) : corps binaire */
  "POST /documents": { body: never; response: unknown };
  /** Documents lisibles (listes et recherche filtrées par les droits ; corbeille exclue) */
  "GET /documents": { body: never; response: unknown };
  /** Document, versions, références ; 404 uniforme s’il n’est pas lisible */
  "GET /documents/{id}": { body: never; response: unknown };
  /** Mettre en corbeille (motif de 20 caractères ; aucune destruction) */
  "DELETE /documents/{id}": { body: ReasonDto; response: unknown };
  /** Nouvelle version (mineure 2.3 → 2.4, majeure → 3.0) : corps binaire, en-tête X-Comment */
  "POST /documents/{id}/versions": { body: never; response: unknown };
  /** Restaurer une ancienne version : crée une nouvelle version (même empreinte, « restaurée depuis ») */
  "POST /documents/{id}/restore": { body: RestoreDto; response: unknown };
  /** Télécharger une version */
  "GET /documents/{id}/versions/{number}/content": { body: never; response: unknown };
  /** Modifier une version : toujours refusé (409 IMMUTABLE) */
  "PUT /documents/{id}/versions/{number}": { body: never; response: unknown };
  /** Modifier une version : toujours refusé (409 IMMUTABLE) */
  "PATCH /documents/{id}/versions/{number}": { body: never; response: unknown };
  /** Supprimer une version : 409 REFERENCED si un objet figé la cite, sinon 409 IMMUTABLE */
  "DELETE /documents/{id}/versions/{number}": { body: never; response: unknown };
  /** Référencer une version précise depuis un objet (contrôle, audit, politique…) */
  "POST /documents/{id}/versions/{number}/references": { body: ReferenceDto; response: unknown };
  /** Ajouter une personne à la liste d’accès nominative (20 au plus) */
  "POST /documents/{id}/access": { body: UserDto; response: unknown };
  /** Retirer une personne de la liste d’accès (effet immédiat) */
  "DELETE /documents/{id}/access/{userId}": { body: never; response: unknown };
  /** Accorder la lecture à une autre entité de l’organisation (droit de validation dans les deux entités) */
  "POST /documents/{id}/shares": { body: EntityDto; response: unknown };
  /** Révoquer le partage avec une entité */
  "DELETE /documents/{id}/shares/{entityId}": { body: never; response: unknown };
  /** Ranger le document dans un dossier de son entité (null : racine) */
  "POST /documents/{id}/move": { body: MoveDto; response: unknown };
  /** Poser ou renouveler le verrou d’édition (30 min, 8 h au plus) */
  "POST /documents/{id}/lock": { body: never; response: unknown };
  /** Relâcher mon verrou */
  "DELETE /documents/{id}/lock": { body: never; response: unknown };
  /** Lever le verrou d’un autre (motif de 20 caractères, journalisé) */
  "POST /documents/{id}/lock/break": { body: ReasonDto; response: unknown };
  /** Restaurer depuis la corbeille (dossier d’origine ou racine) */
  "POST /documents/{id}/restore-from-trash": { body: ReasonDto; response: unknown };
  /** Destruction définitive : toujours refusée (403) ; seule la purge selon la rétention détruit */
  "DELETE /documents/{id}/permanent": { body: never; response: unknown };
  /** Partager hors de l’organisation : refusé sans consentement actif (403 EXTERNAL_SHARE_FORBIDDEN) */
  "POST /documents/{id}/external-share": { body: never; response: unknown };
  /** Créer un dossier (6 niveaux, nom de 1 à 100 caractères, restrictions dans la matrice) */
  "POST /document-folders": { body: FolderDto; response: unknown };
  /** Arbre des dossiers lisibles d’une entité */
  "GET /document-folders": { body: never; response: unknown };
  /** Recherche plein texte (titre et contenu, toutes versions), documents lisibles seulement */
  "GET /document-search": { body: never; response: unknown };
  /** Corbeille (documents lisibles), avec motif */
  "GET /document-trash": { body: never; response: unknown };
  /** Catalogue des packs publiés (maturité, juridictions, version, nombre d’obligations) */
  "GET /engine/packs": { body: never; response: unknown };
  /** Fiche d’un pack publié */
  "GET /engine/packs/{key}": { body: never; response: unknown };
  /** « Me prévenir » à la disponibilité d’un pack (une demande par organisation) */
  "POST /engine/packs/{key}/interest": { body: never; response: unknown };
  /** Activer un pack à version épinglée pour 1 à 5 entités */
  "POST /engine/packs/{key}/activate": { body: ActivateDto; response: unknown };
  /** Activations (entité, pack, version épinglée, statut) */
  "GET /engine/subscriptions": { body: never; response: unknown };
  /** Désactiver une activation (motif de 20 caractères, MFA) */
  "POST /engine/subscriptions/{id}/deactivate": { body: DeactivateDto; response: unknown };
  /** Fiche de qualification de l’entité et registre des attributs */
  "GET /engine/entities/{id}/qualification": { body: never; response: unknown };
  /** Qualifier l’entité (attributs du registre, juridictions d’exercice) */
  "PUT /engine/entities/{id}/qualification": { body: QualificationDto; response: unknown };
  /** Simulation de qualification, sans écriture */
  "POST /engine/entities/{id}/simulate": { body: SimulateDto; response: unknown };
  /** Obligations de l’entité à une date : applicabilité expliquée, dates d’effet, source citée */
  "GET /engine/entities/{id}/obligations": { body: never; response: unknown };
  /** Décisions d’applicabilité de l’entité */
  "GET /engine/entities/{id}/decisions": { body: never; response: unknown };
  /** Demander une décision : non applicable, partiellement applicable ou dérogation */
  "POST /engine/entities/{id}/decisions": { body: DecisionDto; response: unknown };
  /** Approuver une décision (personne distincte ; MFA pour une obligation critique) */
  "POST /engine/decisions/{id}/approve": { body: never; response: unknown };
  /** Rejeter une décision (motif de 20 caractères) ; l’obligation reste applicable */
  "POST /engine/decisions/{id}/reject": { body: ReasonDto; response: unknown };
  /** Couverture d’un pack : états dérivés, taux par pack et par thème, formule versionnée */
  "GET /engine/entities/{id}/coverage": { body: never; response: unknown };
  /** Aperçu du plan de conformité d’une activation (aucune création) */
  "POST /engine/plans": { body: PlanDto; response: unknown };
  /** Aperçu ou plan généré, avec compteurs (à décider, sans propriétaire) */
  "GET /engine/plans/{id}": { body: never; response: unknown };
  /** Décider des propositions : accepter, adapter, refuser (motif), relier à l’existant */
  "PUT /engine/plans/{id}/decisions": { body: PlanDecisionsDto; response: unknown };
  /** Créer le plan : tout au statut Brouillon en une transaction, ou rien */
  "POST /engine/plans/{id}/confirm": { body: PlanConfirmDto; response: unknown };
  /** Affecter propriétaire et échéance en masse (500 au plus), résultat par élément */
  "POST /engine/plans/{id}/assign": { body: PlanAssignDto; response: unknown };
  /** Indicateur de couverture du tableau de bord (E11-17 R2) */
  "GET /engine/entities/{id}/coverage-status": { body: never; response: unknown };
  /** Écarts de couverture : filtres, tri déterministe (critique, date d’effet, identifiant), pagination */
  "GET /engine/entities/{id}/coverage/table": { body: never; response: unknown };
  /** Objets liés à une obligation (contrôles, preuves, actions) avec lien retour */
  "GET /engine/entities/{id}/obligations/{key}/links": { body: never; response: unknown };
  /** Exporter la couverture (Excel ou PDF) : date de calcul, formule, version de pack, taux, détail cité */
  "GET /engine/entities/{id}/coverage/export": { body: never; response: unknown };
  /** État d’un export asynchrone et lien signé de 15 minutes */
  "GET /engine/coverage-exports/{id}": { body: never; response: unknown };
  /** Comparer la version épinglée à une version cible (lecture seule) */
  "GET /engine/subscriptions/{id}/compare": { body: never; response: unknown };
  /** Adopter une version (MFA récent) : atomique pour l’entité */
  "POST /engine/subscriptions/{id}/adopt": { body: AdoptDto; response: unknown };
  /** Adopter une version pour 1 à 5 entités, résultat par entité */
  "POST /engine/packs/{key}/adopt": { body: AdoptManyDto; response: unknown };
  /** Écarter une version avec un motif de 20 caractères ; l’état « non alignée » demeure */
  "POST /engine/subscriptions/{id}/discard": { body: DiscardDto; response: unknown };
  /** Chronologie des versions : publication, effet, adoption, écart */
  "GET /engine/subscriptions/{id}/timeline": { body: never; response: unknown };
  /** Mes notifications de changement réglementaire (envoyée, lue, prise en compte ; urgente) */
  "GET /engine/regulatory-changes": { body: never; response: unknown };
  /** Ouvrir une notification (statut « Lue ») : journal d’impact et contrôles touchés par entité */
  "GET /engine/regulatory-changes/{id}": { body: never; response: unknown };
  /** Indiquer la prise en compte (commentaire facultatif) ; arrête les rappels */
  "POST /engine/regulatory-changes/{id}/acknowledge": { body: AckDto; response: unknown };
  /** Lancer une opération par lot (activation, adoption, recalcul de couverture) jusqu’à 200 entités */
  "POST /engine/batches": { body: BatchDto; response: unknown };
  /** Mes lots (progression et résultat par entité) */
  "GET /engine/batches": { body: never; response: unknown };
  /** État d’un lot : en file, en cours, terminé, terminé avec échecs, annulé */
  "GET /engine/batches/{id}": { body: never; response: unknown };
  /** Annuler un lot ; les entités déjà traitées sont conservées */
  "POST /engine/batches/{id}/cancel": { body: never; response: unknown };
  /** Relancer uniquement les entités en échec, dans un nouveau lot lié */
  "POST /engine/batches/{id}/retry-failures": { body: never; response: unknown };
  /** Rapport de conformité à une date d’arrêté (extrait non validé) */
  "GET /engine/entities/{id}/report": { body: never; response: unknown };
  /** Rapports de plusieurs entités dans une archive ZIP avec index des taux par entité */
  "POST /engine/reports/bundle": { body: BundleDto; response: unknown };
  /** Dispositif de l’entité : mode, paramètres manquants, titulaires, alertes */
  "GET /lcbft/entities/{id}": { body: never; response: unknown };
  /** Activer le dispositif (R1, R2) */
  "POST /lcbft/entities/{id}/activate": { body: ActivateLcbftDto; response: unknown };
  /** Proposer un responsable LCB-FT ou un suppléant */
  "POST /lcbft/entities/{id}/designations": { body: DesignationDto; response: unknown };
  /** Approuver une désignation (R3) */
  "POST /lcbft/entities/{id}/designations/{did}/approve": { body: never; response: unknown };
  /** Retirer un titulaire (R4) */
  "POST /lcbft/entities/{id}/holders/{userId}/withdraw": { body: WithdrawDto; response: unknown };
  /** Désigner un analyste LCB-FT (responsable seulement) */
  "POST /lcbft/entities/{id}/analysts": { body: AnalystDto; response: unknown };
  /** Proposer les paramètres P-LCB-01 à 05 */
  "POST /lcbft/entities/{id}/params": { body: LcbftParamsDto; response: unknown };
  /** Approuver les paramètres (second titulaire) */
  "POST /lcbft/entities/{id}/params/approve": { body: never; response: unknown };
  /** Activer la détection (R5) */
  "POST /lcbft/entities/{id}/detection/enable": { body: never; response: unknown };
  /** Versions de l’évaluation */
  "GET /lcbft/entities/{id}/assessments": { body: never; response: unknown };
  /** Nouvelle version (brouillon), à partir de la dernière approuvée */
  "POST /lcbft/entities/{id}/assessments": { body: never; response: unknown };
  /** Comparer deux versions approuvées (R3) */
  "GET /lcbft/entities/{id}/assessments/compare": { body: never; response: unknown };
  /** Facteurs et risques E04 (R2 : 409 FROZEN après soumission) */
  "PUT /lcbft/entities/{id}/assessments/{v}/lines": { body: AssessmentLinesDto; response: unknown };
  /** Soumettre (R1 : 422 FACTOR_MISSING) */
  "POST /lcbft/entities/{id}/assessments/{v}/submit": { body: never; response: unknown };
  /** Approuver au nom de l’instance et figer */
  "POST /lcbft/entities/{id}/assessments/{v}/approve": { body: AssessmentApprovalDto; response: unknown };
  /** Tableau de bord des listes (R3 : « périmée » au-delà de P-LCB-15) */
  "GET /lcbft/lists": { body: never; response: unknown };
  /** Déclarer une liste (sanctions, gel, PPE) */
  "POST /lcbft/lists": { body: ListDto; response: unknown };
  /** Versions importées */
  "GET /lcbft/lists/{key}/versions": { body: never; response: unknown };
  /** Importer une version immuable (R4 : 409 DOUBLON) */
  "POST /lcbft/lists/{key}/versions": { body: ListVersionDto; response: unknown };
  /** Aperçu sans écriture (R1 : 422 MAPPING_REQUIRED) */
  "POST /lcbft/lists/{key}/preview": { body: ListImportDto; response: unknown };
  /** Activer une version (R2 : filtrage de rattrapage planifié) */
  "POST /lcbft/lists/{key}/versions/{v}/activate": { body: never; response: unknown };
  /** Dossiers clients personnes physiques de l’entité */
  "GET /lcbft/entities/{id}/clients": { body: never; response: unknown };
  /** Créer un dossier KYC (identité chiffrée) */
  "POST /lcbft/entities/{id}/clients": { body: KycCreateDto; response: unknown };
  /** Import (E16) ou API (R5 : « à vérifier ») */
  "POST /lcbft/entities/{id}/clients/import": { body: KycImportDto; response: unknown };
  /** Dossier (R4 : 403 journalisé sans rôle LCB-FT) */
  "GET /lcbft/entities/{id}/clients/{cid}": { body: never; response: unknown };
  /** Modifier le dossier (la vérification tombe) */
  "PATCH /lcbft/entities/{id}/clients/{cid}": { body: KycUpdateDto; response: unknown };
  /** Déposer une pièce (corps binaire) */
  "POST /lcbft/entities/{id}/clients/{cid}/documents": { body: never; response: unknown };
  /** Valider le dossier (R1 422 DOSSIER_INCOMPLET, R2 409 DOCUMENT_EXPIRED, R3 403 SOD_VIOLATION) */
  "POST /lcbft/entities/{id}/clients/{cid}/validate": { body: never; response: unknown };
  /** Créer un dossier de personne morale (KYB) */
  "POST /lcbft/entities/{id}/legal-clients": { body: KybCreateDto; response: unknown };
  /** Dossier KYB */
  "GET /lcbft/entities/{id}/legal-clients/{cid}": { body: never; response: unknown };
  /** Arbre de détention (R1 OWNERSHIP_OVER_100, R4 OWNERSHIP_CYCLE ; R2 bénéficiaires proposés au-delà de P-LCB-10) */
  "PUT /lcbft/entities/{id}/legal-clients/{cid}/ownership": { body: OwnershipDto; response: unknown };
  /** Confirmer un bénéficiaire effectif proposé */
  "POST /lcbft/entities/{id}/legal-clients/{cid}/ubos/{ppId}/confirm": { body: never; response: unknown };
  /** Valider (R3 : sans bénéficiaire, dirigeant retenu à défaut puis approbation du responsable) */
  "POST /lcbft/entities/{id}/legal-clients/{cid}/validate": { body: KybValidateDto; response: unknown };
  /** Approbation du responsable LCB-FT (dirigeant retenu à défaut) */
  "POST /lcbft/entities/{id}/legal-clients/{cid}/fallback/approve": { body: never; response: unknown };
  /** Proposer une version du modèle de score (P-LCB-11) */
  "POST /lcbft/entities/{id}/score-models": { body: ScoreModelDto; response: unknown };
  /** Activer une version (second titulaire ; R2 : recalcul en lot, tâches de revue) */
  "POST /lcbft/entities/{id}/score-models/{v}/approve": { body: never; response: unknown };
  /** Fiche de score avec explication */
  "GET /lcbft/entities/{id}/clients/{cid}/risk": { body: never; response: unknown };
  /** Saisir les facteurs et calculer le score (R1 plancher PPE) */
  "PUT /lcbft/entities/{id}/clients/{cid}/risk/factors": { body: FactorsDto; response: unknown };
  /** Revue : appliquer le niveau recalculé */
  "POST /lcbft/entities/{id}/clients/{cid}/risk/review": { body: never; response: unknown };
  /** Demander une dérogation motivée (R3) */
  "POST /lcbft/entities/{id}/clients/{cid}/risk/override": { body: OverrideDto; response: unknown };
  /** Approuver la dérogation (responsable ; abaissement : deux approbations distinctes) */
  "POST /lcbft/entities/{id}/clients/{cid}/risk/override/approve": { body: never; response: unknown };
  /** Qualité de PPE du client */
  "GET /lcbft/entities/{id}/clients/{cid}/pep": { body: never; response: unknown };
  /** Qualifier PPE (déclaration, correspondance de liste, décision) */
  "POST /lcbft/entities/{id}/clients/{cid}/pep": { body: PepFlagDto; response: unknown };
  /** Fin de fonction (R2 : « ancienne PPE », revue après P-LCB-14) */
  "POST /lcbft/entities/{id}/clients/{cid}/pep/end": { body: PepEndDto; response: unknown };
  /** Approbation d’un membre de la direction désigné (E03), figée */
  "POST /lcbft/entities/{id}/clients/{cid}/pep/senior-approval": { body: PepApprovalDto; response: unknown };
  /** Exécuter le filtrage de rattrapage planifié (R4) */
  "POST /lcbft/screenings/{sid}/run": { body: never; response: unknown };
  /** Filtrer un client contre les listes actives */
  "POST /lcbft/entities/{id}/clients/{cid}/screen": { body: never; response: unknown };
  /** File des correspondances (R5 : escalade E08 passé P-LCB-18) */
  "GET /lcbft/entities/{id}/matches": { body: never; response: unknown };
  /** Décider : faux positif, confirmée (gel proposé sur liste de gel), à approfondir */
  "POST /lcbft/entities/{id}/matches/{mid}/decide": { body: MatchDecisionDto; response: unknown };
  /** Revues de l’entité */
  "GET /lcbft/entities/{id}/reviews": { body: never; response: unknown };
  /** Calcul quotidien des revues dues (R1) */
  "POST /lcbft/entities/{id}/reviews/run": { body: ReviewRunDto; response: unknown };
  /** Clôturer (R2 : 409 REVIEW_INCOMPLETE sans validation du dossier) */
  "POST /lcbft/entities/{id}/reviews/{rid}/complete": { body: never; response: unknown };
  /** Importer un lot (CSV en corps binaire) */
  "POST /lcbft/entities/{id}/transactions/batches": { body: never; response: unknown };
  /** Lots importés et rejetés */
  "GET /lcbft/entities/{id}/transactions/batches": { body: never; response: unknown };
  /** Règles et versions */
  "GET /lcbft/entities/{id}/rules": { body: never; response: unknown };
  /** Définir une règle (brouillon) */
  "POST /lcbft/entities/{id}/rules": { body: RuleDto; response: unknown };
  /** Modifier les seuils (R2 : nouvelle version si active) */
  "PUT /lcbft/entities/{id}/rules/{key}": { body: RuleParamsDto; response: unknown };
  /** Simuler sur l’historique (R3 : sans écriture d’alerte) */
  "POST /lcbft/entities/{id}/rules/{key}/versions/{v}/simulate": { body: PeriodDto; response: unknown };
  /** Activer (R1 : 409 SIMULATION_REQUIRED) */
  "POST /lcbft/entities/{id}/rules/{key}/versions/{v}/activate": { body: never; response: unknown };
  /** Exécuter les règles actives sur une période (alertes) */
  "POST /lcbft/entities/{id}/detection/run": { body: PeriodDto; response: unknown };
  /** Alertes (escalade E08 passé P-LCB-04) */
  "GET /lcbft/entities/{id}/alerts": { body: never; response: unknown };
  /** Alerte (récusation : RECUSED) */
  "GET /lcbft/entities/{id}/alerts/{aid}": { body: never; response: unknown };
  /** Assigner (R2 : 409 RECUSED en cas de conflit déclaré) */
  "POST /lcbft/entities/{id}/alerts/{aid}/assign": { body: AssignDto; response: unknown };
  /** Documenter une vérification */
  "POST /lcbft/entities/{id}/alerts/{aid}/notes": { body: NoteDto; response: unknown };
  /** Joindre une pièce (corps binaire, X-File-Name) */
  "POST /lcbft/entities/{id}/alerts/{aid}/documents": { body: never; response: unknown };
  /** Clore (sans suite, surveillance renforcée, préparer une déclaration) */
  "POST /lcbft/entities/{id}/alerts/{aid}/close": { body: CloseAlertDto; response: unknown };
  /** Déclarations visibles par l’utilisateur */
  "GET /lcbft/entities/{id}/reports": { body: never; response: unknown };
  /** Déclaration (404 pour toute autre personne) */
  "GET /lcbft/entities/{id}/reports/{rid}": { body: never; response: unknown };
  /** Rédiger (chiffré) */
  "PUT /lcbft/entities/{id}/reports/{rid}": { body: StrContentDto; response: unknown };
  /** Piste confidentielle du dossier (titulaires) */
  "GET /lcbft/entities/{id}/reports/{rid}/trail": { body: never; response: unknown };
  /** Désigner nominativement une personne */
  "POST /lcbft/entities/{id}/reports/{rid}/designate": { body: StrDesignateDto; response: unknown };
  /** Valider (R2 : second valideur P-LCB-22) */
  "POST /lcbft/entities/{id}/reports/{rid}/validate": { body: never; response: unknown };
  /** Exporter (R3 : filigrane, empreinte, lien de 15 minutes) */
  "POST /lcbft/entities/{id}/reports/{rid}/export": { body: never; response: unknown };
  /** Télécharger un export (lien valable 15 minutes) */
  "GET /lcbft/reports/download/{token}": { body: never; response: unknown };
  /** Consigner la transmission (date, mode, référence) */
  "POST /lcbft/entities/{id}/reports/{rid}/transmission": { body: StrTransmissionDto; response: unknown };
  /** Mesures de gel (délai confirmation → exécution mesuré) */
  "GET /lcbft/entities/{id}/freezes": { body: never; response: unknown };
  /** Enregistrer la mesure et sa base */
  "POST /lcbft/entities/{id}/freezes/{fid}/record": { body: FreezeBasisDto; response: unknown };
  /** Déposer la preuve d’exécution (corps binaire, X-File-Name) */
  "POST /lcbft/entities/{id}/freezes/{fid}/documents": { body: never; response: unknown };
  /** Marquer exécutée (R1 : 422 EVIDENCE_REQUIRED) */
  "POST /lcbft/entities/{id}/freezes/{fid}/execute": { body: never; response: unknown };
  /** Demander la levée (référence de décision) */
  "POST /lcbft/entities/{id}/freezes/{fid}/lift": { body: LiftDto; response: unknown };
  /** Approuver la levée (R2 : deux approbations distinctes) */
  "POST /lcbft/entities/{id}/freezes/{fid}/lift/approve": { body: never; response: unknown };
  /** Versions des rapports périodiques */
  "GET /lcbft/entities/{id}/reports-periodic": { body: never; response: unknown };
  /** Produire une version du rapport (R1 : « < seuil » sous P-LCB-24) */
  "POST /lcbft/entities/{id}/reports-periodic": { body: ProduceReportDto; response: unknown };
  /** Rapport (R2 : sourceChanged si les données ont changé) */
  "GET /lcbft/entities/{id}/reports-periodic/{rid}": { body: never; response: unknown };
  /** Valider et figer (titulaire distinct, signature, empreinte) */
  "POST /lcbft/entities/{id}/reports-periodic/{rid}/freeze": { body: never; response: unknown };
  /** Consigner la fin de relation (départ de la conservation P-LCB-25) */
  "POST /lcbft/entities/{id}/clients/{cid}/end-relationship": { body: EndRelationshipDto; response: unknown };
  /** Demander la purge d’un dossier échu */
  "POST /lcbft/entities/{id}/retention/purges": { body: PurgeDto; response: unknown };
  /** Valider et exécuter la purge (titulaire distinct, certificat signé) */
  "POST /lcbft/entities/{id}/retention/purges/{pid}/validate": { body: never; response: unknown };
  /** Accès inspecteurs ouverts */
  "GET /lcbft/entities/{id}/inspectors": { body: never; response: unknown };
  /** Ouvrir un accès inspecteur en lecture seule, borné (responsable) */
  "POST /lcbft/entities/{id}/inspectors": { body: InspectorGrantDto; response: unknown };
  /** Ouvrir une déclaration à l’inspecteur, dossier par dossier (responsable) */
  "POST /lcbft/entities/{id}/inspectors/{gid}/reports/{rid}": { body: never; response: unknown };
  /** Inspecteur : dossiers clients (lecture seule) */
  "GET /lcbft/entities/{id}/inspection/clients": { body: never; response: unknown };
  /** Inspecteur : alertes (lecture seule) */
  "GET /lcbft/entities/{id}/inspection/alerts": { body: never; response: unknown };
  /** Inspecteur : déclaration ouverte par le responsable */
  "GET /lcbft/entities/{id}/inspection/reports/{rid}": { body: never; response: unknown };
  /** DPD désignés */
  "GET /privacy/designation": { body: never; response: unknown };
  /** Désigner les DPD (DPD_VIE_PRIVEE), sans accès aux données pour l’administrateur */
  "PUT /privacy/designation": { body: PrivacyDesignationDto; response: unknown };
  /** Profils par juridiction et état de validation */
  "GET /privacy/profiles": { body: never; response: unknown };
  /** Créer un profil vierge (R1 : aucun champ prérempli) */
  "POST /privacy/profiles": { body: CreateProfileDto; response: unknown };
  /** Créer les profils vierges des pays du réseau (P-PRV-40) */
  "POST /privacy/profiles/network": { body: never; response: unknown };
  /** Calculer une échéance (R5, R8, A1, A2) */
  "POST /privacy/deadlines": { body: DeadlineDto; response: unknown };
  /** Profil, versions et état */
  "GET /privacy/profiles/{j}": { body: never; response: unknown };
  /** Enregistrer un bloc avec sa source (R2 : 422 SOURCE_REQUISE) */
  "PUT /privacy/profiles/{j}/blocks/{block}": { body: BlockDto; response: unknown };
  /** Soumettre la version (date d’effet ≥ soumission) */
  "POST /privacy/profiles/{j}/submit": { body: SubmitProfileDto; response: unknown };
  /** Approuver (RESP_CONF distinct de l’auteur, R6, R11) */
  "POST /privacy/profiles/{j}/approve": { body: never; response: unknown };
  /** Enregistrer l’attestation d’un conseil local (R4) */
  "POST /privacy/profiles/{j}/counsel": { body: CounselDto; response: unknown };
  /** Export PDF (R9 : version, état, avertissement) */
  "GET /privacy/profiles/{j}/export": { body: never; response: unknown };
  /** Questionnaire PDF pour le conseil local (R10) */
  "GET /privacy/profiles/{j}/questionnaire": { body: never; response: unknown };
  /** Registre : fiches en vigueur (filtre entité, statut, finalité) */
  "GET /privacy/register": { body: never; response: unknown };
  /** Créer une fiche (R1 entité, R2 finalité) */
  "POST /privacy/register": { body: RecordDto; response: unknown };
  /** Fiche et versions (différence champ par champ) */
  "GET /privacy/register/{rid}": { body: never; response: unknown };
  /** Modifier (R8 : nouvelle version si validée) */
  "PUT /privacy/register/{rid}": { body: RecordDto; response: unknown };
  /** Supprimer un brouillon jamais validé ; sinon archiver avec motif (R11) */
  "DELETE /privacy/register/{rid}": { body: ArchiveDto; response: unknown };
  /** Version consultable */
  "GET /privacy/register/{rid}/versions/{v}": { body: never; response: unknown };
  /** Soumettre à validation (R3 champs obligatoires, R10 transferts) */
  "POST /privacy/register/{rid}/submit": { body: never; response: unknown };
  /** Valider (DPD distinct de l’auteur et du propriétaire, R6, R7) */
  "POST /privacy/register/{rid}/validate": { body: never; response: unknown };
  /** Mettre en service (R5 : attestation d’analyse d’impact si marqueur) */
  "POST /privacy/register/{rid}/in-service": { body: never; response: unknown };
  /** Demandes (filtre statut ; « à paramétrer » : échéance non calculée) */
  "GET /privacy/requests": { body: never; response: unknown };
  /** Saisir une demande reçue hors formulaire (R5 : date réelle, jamais future) */
  "POST /privacy/requests": { body: EnterRequestDto; response: unknown };
  /** Ouvrir une demande (PRIV.REQUEST.VIEWED) */
  "GET /privacy/requests/{id}": { body: never; response: unknown };
  /** Joindre une preuve, une pièce d’identité ou un mandat (corps binaire, X-File-Name, X-Document-Kind) */
  "POST /privacy/requests/{id}/documents": { body: never; response: unknown };
  /** Demander l’identification (départ des relances J+7, J+30) */
  "POST /privacy/requests/{id}/identification-request": { body: never; response: unknown };
  /** Enregistrer la vérification d’identité (R6, R9) */
  "POST /privacy/requests/{id}/identity": { body: IdentityDto; response: unknown };
  /** Passer en instruction (R7 : identification concluante requise) */
  "POST /privacy/requests/{id}/instruction": { body: never; response: unknown };
  /** Clore sans suite (R8, motif) */
  "POST /privacy/requests/{id}/close-no-followup": { body: ReasonDto; response: unknown };
  /** Personne citée dans un signalement : données exclues de la vue du DPD (R7) */
  "POST /privacy/requests/{id}/exclude-whistleblowing": { body: never; response: unknown };
  /** Décider par occurrence (R1 à R3, R6) */
  "POST /privacy/requests/{id}/decision": { body: DecideDto; response: unknown };
  /** Contre-signer un rejet (second utilisateur, D15.7) */
  "POST /privacy/requests/{id}/countersign": { body: never; response: unknown };
  /** Joindre la réponse envoyée (R8 ; preuve d’envoi : pièce « response-proof ») */
  "POST /privacy/requests/{id}/answer": { body: AnswerDto; response: unknown };
  /** Confirmation ou compte rendu d’exécution (R4, R5) */
  "POST /privacy/requests/{id}/execution": { body: ExecutionDto; response: unknown };
  /** Contre-signer le compte rendu d’exécution (R5) */
  "POST /privacy/requests/{id}/execution/countersign": { body: never; response: unknown };
  /** Clore (R9 : 409 éléments manquants ; R10 : motif si hors délai) */
  "POST /privacy/requests/{id}/close": { body: CloseDto; response: unknown };
  /** Plan d’exécution : proposé depuis les occurrences acceptées, ou enregistré (R1) */
  "GET /privacy/requests/{id}/erasure": { body: never; response: unknown };
  /** Enregistrer le plan : une action par occurrence acceptée (R1) */
  "PUT /privacy/requests/{id}/erasure": { body: ErasurePlanDto; response: unknown };
  /** Contre-valider la suppression d’objets (RESP_CONF distinct de l’auteur) */
  "POST /privacy/requests/{id}/erasure/countervalidate": { body: never; response: unknown };
  /** Exécuter le plan (R2, R5, R7, R9, R11, R12) */
  "POST /privacy/requests/{id}/erasure/execute": { body: never; response: unknown };
  /** Clore une tâche « informer le destinataire » (R7) */
  "POST /privacy/requests/{id}/erasure/tasks/{index}": { body: ErasureTaskDto; response: unknown };
  /** Lever une limitation (DPD, motif de 100 caractères, R8) */
  "POST /privacy/requests/{id}/erasure/lift": { body: LiftRestrictionDto; response: unknown };
  /** Violations (DPD) */
  "GET /privacy/breaches": { body: never; response: unknown };
  /** Enregistrer une violation potentielle (04.1 R2) */
  "POST /privacy/breaches": { body: ReportBreachDto; response: unknown };
  /** Fiche (PRIV.BREACH.VIEWED) */
  "GET /privacy/breaches/{id}": { body: never; response: unknown };
  /** Ajouter une entrée (ou rectifier) à la chronologie (R9) */
  "POST /privacy/breaches/{id}/timeline": { body: EntryDto; response: unknown };
  /** Qualifier et signer (R6) */
  "POST /privacy/breaches/{id}/qualification": { body: QualifyDto; response: unknown };
  /** Décider de notifier (R7, R8) */
  "POST /privacy/breaches/{id}/decision": { body: BreachDecisionDto; response: unknown };
  /** Contre-signer une non-notification (second utilisateur) */
  "POST /privacy/breaches/{id}/countersign": { body: never; response: unknown };
  /** Décision motivée : échéance non calculable (R4) */
  "POST /privacy/breaches/{id}/profile-decision": { body: ReasonDto; response: unknown };
  /** Gabarit PDF de notification (04.2 R1) ; Govern One n’envoie rien */
  "GET /privacy/breaches/{id}/template": { body: never; response: unknown };
  /** Enregistrer la notification faite à l’autorité (04.2 R3 à R5, R7) */
  "POST /privacy/breaches/{id}/authority-notifications": { body: AuthorityNotificationDto; response: unknown };
  /** Notification non requise pour une juridiction (motif) */
  "POST /privacy/breaches/{id}/authority-not-required/{jurisdiction}": { body: ReasonDto; response: unknown };
  /** Enregistrer l’information des personnes (04.2 R6) */
  "POST /privacy/breaches/{id}/persons-notifications": { body: PersonsNotificationDto; response: unknown };
  /** Clore avec retour d’expérience (validation par un tiers) */
  "POST /privacy/breaches/{id}/close": { body: CloseBreachDto; response: unknown };
  /** Exporter le registre d’une entité (R1 à R6) */
  "GET /privacy/register-checks/export": { body: never; response: unknown };
  /** État d’un export en arrière-plan (R6) */
  "GET /privacy/register-checks/exports/{id}": { body: never; response: unknown };
  /** Télécharger un export prêt : demandeur seul, 15 minutes (P-ISO-02), 410 ensuite */
  "GET /privacy/register-checks/exports/{id}/download": { body: never; response: unknown };
  /** Revues dues ou à 30 jours (R7) */
  "GET /privacy/register-checks/reviews": { body: never; response: unknown };
  /** Écarts du registre (R8, R9) */
  "GET /privacy/register-checks/gaps": { body: never; response: unknown };
  /** Retrouver les occurrences d’une personne (R3 à R8, R10) */
  "POST /privacy/search": { body: PersonalSearchDto; response: unknown };
  /** Générer le dossier (R1, R2, R4) */
  "POST /privacy/copies": { body: GenerateCopyDto; response: unknown };
  /** Relecture du DPD (R2) */
  "POST /privacy/copies/{id}/review": { body: ReviewCopyDto; response: unknown };
  /** Livrer par lien à usage unique (R3, R5) */
  "POST /privacy/copies/{id}/deliver": { body: never; response: unknown };
  /** Critères de déclenchement (R1) */
  "GET /privacy/dpia/criteria": { body: never; response: unknown };
  /** Activer les critères avec leur source (R1) */
  "PUT /privacy/dpia/criteria": { body: CriteriaDto; response: unknown };
  /** Évaluer une fiche validée (R2, R3) */
  "GET /privacy/dpia/evaluate/{recordId}": { body: never; response: unknown };
  /** Créer une analyse depuis la fiche (R5) */
  "POST /privacy/dpia/analyses": { body: CreateDpiaDto; response: unknown };
  /** Analyse */
  "GET /privacy/dpia/analyses/{id}": { body: never; response: unknown };
  /** Nécessité, proportionnalité, parties consultées (R5, R9) */
  "PUT /privacy/dpia/analyses/{id}": { body: DpiaSectionsDto; response: unknown };
  /** Coter un risque pour les personnes (R6, R7) */
  "POST /privacy/dpia/analyses/{id}/risks": { body: DpiaRiskDto; response: unknown };
  /** Soumettre pour avis (R8) */
  "POST /privacy/dpia/analyses/{id}/submit": { body: never; response: unknown };
  /** Avis du DPD (R1, R2) */
  "POST /privacy/dpia/analyses/{id}/opinion": { body: OpinionDto; response: unknown };
  /** Décision de la direction (R3 à R5) */
  "POST /privacy/dpia/analyses/{id}/decision": { body: DpiaDecisionDto; response: unknown };
  /** Nouvelle version (R6) ; la version validée reste consultable */
  "POST /privacy/dpia/analyses/{id}/revise": { body: never; response: unknown };
  /** Décision motivée « analyse maintenue » (R7) */
  "POST /privacy/dpia/analyses/{id}/maintain": { body: MaintainDto; response: unknown };
  /** Transferts actifs (DPD, responsable conformité, auditeur) */
  "GET /privacy/transfers": { body: never; response: unknown };
  /** Déclarer un transfert (DPD) */
  "POST /privacy/transfers": { body: TransferDto; response: unknown };
  /** Écarts : concordance avec les fiches et transferts sans mécanisme (R2, R4) */
  "GET /privacy/transfers/gaps": { body: never; response: unknown };
  /** Modifier un transfert (DPD) */
  "PATCH /privacy/transfers/{id}": { body: TransferPatchDto; response: unknown };
  /** Supprimer, ou archiver avec motif si une fiche En service le référence (R7) */
  "DELETE /privacy/transfers/{id}": { body: ArchiveDto; response: unknown };
  /** Indicateurs (nombre et date de calcul UTC) et taux de réponse dans le délai (R1, R4) */
  "GET /privacy/dashboard": { body: never; response: unknown };
  /** Export CSV : nombres et références, sans donnée nominative (R8) */
  "GET /privacy/dashboard/export": { body: never; response: unknown };
  /** Liste filtrée d’un indicateur, de même nombre que l’indicateur (R2) */
  "GET /privacy/dashboard/lists/{key}": { body: never; response: unknown };
  /** Mentions et leurs versions */
  "GET /privacy/notices": { body: never; response: unknown };
  /** Enregistrer une mention (brouillon, R1) */
  "POST /privacy/notices": { body: NoticeDto; response: unknown };
  /** Fiches sur base « consentement » sans mention publiée (R2) */
  "GET /privacy/notices/gaps": { body: never; response: unknown };
  /** Modifier : brouillon modifié, ou nouvelle version si publiée (R1) */
  "PATCH /privacy/notices/{ref}": { body: NoticePatchDto; response: unknown };
  /** Publier : version figée avec empreinte du texte */
  "POST /privacy/notices/{ref}/publish": { body: never; response: unknown };
  /** Saisir une preuve de consentement (R3, R5) */
  "POST /privacy/consents": { body: ConsentDto; response: unknown };
  /** Import CSV : aperçu et rapport d’erreurs (R4, 50 000 lignes au plus) */
  "POST /privacy/consents/imports": { body: never; response: unknown };
  /** Valider l’import après aperçu */
  "POST /privacy/consents/imports/{id}/confirm": { body: never; response: unknown };
  /** Recherche par identifiant, dans le périmètre d’entités (R7) */
  "POST /privacy/consents/search": { body: SearchDto; response: unknown };
  /** Retrait : preuve conservée, tâche d’arrêt pour le propriétaire (R6) */
  "POST /privacy/consents/{id}/withdraw": { body: WithdrawDto; response: unknown };
  /** Consentements actifs et retirés d’une fiche (R6) */
  "GET /privacy/consents/stats": { body: never; response: unknown };
  /** PDF figé et signé : versions, avis, décision, durée d’acceptation, empreinte (R9) */
  "GET /privacy/dpia/analyses/{id}/export": { body: never; response: unknown };
  /** Aperçu : objets ouverts calculés avec une version antérieure, échéance avant et après */
  "GET /privacy/profiles/{jurisdiction}/recalculation": { body: never; response: unknown };
  /** Recalcul confirmé par le DPD (jamais en silence) */
  "POST /privacy/profiles/{jurisdiction}/recalculation": { body: never; response: unknown };
  /** Page du formulaire (rendu serveur, ≤ 300 Ko) */
  "GET /privacy-form/{tenantId}/{entityId}": { body: never; response: unknown };
  /** Envoyer une demande (idempotent ; 429 au-delà de 5 par heure) */
  "POST /privacy-form/{tenantId}/{entityId}": { body: PublicRequestDto; response: unknown };
  /** Page de saisie du code (sans JavaScript) */
  "GET /privacy-copy/{tenantId}/{token}": { body: never; response: unknown };
  /** Télécharger (un seul usage ; 403 PRIV.COPY.DENIED sinon) */
  "POST /privacy-copy/{tenantId}/{token}": { body: CopyCodeDto; response: unknown };
  /** Demandes reçues (relais en retard en tête) */
  "GET /platform/privacy/relays": { body: never; response: unknown };
  /** Enregistrer un message reçu et envoyer la réponse standard (R4, R8) */
  "POST /platform/privacy/relays": { body: ReceiveRelayDto; response: unknown };
  /** Message reçu (consultation journalisée) */
  "GET /platform/privacy/relays/{id}": { body: never; response: unknown };
  /** Relayer au DPD du client (R5, R9) */
  "POST /platform/privacy/relays/{id}/forward": { body: ForwardRelayDto; response: unknown };
  /** Désigner l’organisation interne isolée (R1) */
  "PUT /platform/privacy/internal": { body: InternalOrgDto; response: unknown };
  /** Charger le gabarit des six fiches propres, en brouillon (R2) */
  "POST /platform/privacy/internal/template": { body: never; response: unknown };
  /** Cohérence fiches propres ↔ registre des sous-traitants (R3) */
  "GET /platform/privacy/internal/consistency": { body: never; response: unknown };
  /** Accords de traitement par client ; « accord non enregistré » sans blocage (R10) */
  "GET /platform/privacy/clients": { body: never; response: unknown };
  /** Enregistrer l’accord de traitement d’un client (référence, version, date) */
  "PUT /platform/privacy/clients/{tenantId}/dpa": { body: ClientDpaDto; response: unknown };
  /** Aperçu : finalités, catégories et sous-traitants des seules fiches propres validées */
  "GET /platform/privacy/internal/trust-summary": { body: never; response: unknown };
  /** Préparer l’affirmation « vie privée » du Trust Center (publiée ensuite par la version validée du Trust Center) */
  "POST /platform/privacy/internal/trust-summary": { body: never; response: unknown };
}
