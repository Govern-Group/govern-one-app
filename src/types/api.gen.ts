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
  code?:
    | "PERMISSION_DENIED"
    | "NOT_IN_EDITION"
    | "QUOTA_EXCEEDED"
    | "PRIVILEGE_ESCALATION"
    | "SELF_GRANT_FORBIDDEN"
    | "RECENT_MFA_REQUIRED"
    | "MFA_CODE_INVALID"
    | "MFA_LOCKED"
    | "MFA_ALREADY_ENABLED"
    | "MFA_NOT_ENROLLING"
    | "MFA_RESET_MULTI_TENANT"
    | "FLOW_TOKEN_INVALID"
    | "PASSWORD_TOO_SHORT"
    | "PASSWORD_REUSED"
    | "SESSION_EXPIRED"
    | "SESSION_REVOKED"
    | "DOMAIN_CONFLICT"
    | "RISK_INVALID"
    | "RISK_DUPLICATE"
    | "RISK_CLOSED"
    | "STATUS_TRANSITION_FORBIDDEN"
    | "COTATION_MISSING"
    | "CATEGORY_IN_USE"
    | "CATEGORY_NOT_SELECTABLE"
    | "CATEGORIES_MAX"
    | "CATEGORIE_EXISTANTE"
    | "REGLE_INVALIDE"
    | "REGLE_IMPOSSIBLE"
    | "REGLE_ABSENTE"
    | "VERSION_FIGEE"
    | "DEUXIEME_APPROBATEUR_ABSENT"
    | "PRESET_INTERDIT_EN_PRODUCTION"
    | "NOMINATIVE_SESSION_REQUIRED"
    | "ACCESS_REQUEST_INVALID"
    | "ACCESS_REQUEST_CLOSED"
    | "ACCESS_GRANT_NOT_ACTIVE"
    | "ACCESS_GRANT_ENDED"
    | "STAFF_ROUTE_FORBIDDEN"
    | "PLATFORM_ROLE_REQUIRED"
    | "PLATFORM_TOKEN_LEGACY"
    | "LAST_PLATFORM_ADMIN"
    | "TOKEN_INVALID"
    | "INVITATION_NOT_PENDING"
    | "SOD_VIOLATION"
    | "LAST_ORG_ADMIN"
    | "ROLE_IN_USE"
    | "PARAMSET_UNKNOWN"
    | "PARAMSET_INVALID"
    | "PARAMSET_NOT_ACTIVE"
    | "DRAFT_EXISTS"
    | "ALREADY_APPROVED"
    | "EFFECTIVE_DATE_PAST"
    | "VERSION_IMMUTABLE"
    | "VERSION_CHANGED";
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
  name: string;
  email: string;
  password: string;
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
  status: "active" | "disabled";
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
  entityId?: string;
  /** 5 à 200 caractères. */
  title?: string;
  event?: string;
  causes?: string;
  consequences?: string;
  assumptions?: string;
  /** 1 à 120 mois. */
  horizonMonths?: number;
  ownerId?: string;
  riskIds?: Array<string>;
  controlIds?: Array<string>;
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
  roles: Array<"platform-admin" | "platform-security" | "platform-cto" | "platform-content" | "platform-support">;
};

export type UpdatePlatformAccountDto = {
  roles?: Array<"platform-admin" | "platform-security" | "platform-cto" | "platform-content" | "platform-support">;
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
  /** Version à simuler (brouillon compris) ; absente : version en vigueur. */
  version?: number;
  /** Appliquer le quorum de seconde convocation. */
  useSecondCall?: boolean;
  /** Comptes en têtes (1 à 200 votants). */
  counts?: SimulationCountsDto;
  /** Ou membres un par un (voix pondérées). */
  voters?: Array<SimulationVoterDto>;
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
  direction: "up" | "down";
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
  title: string;
  kind: "management" | "board" | "compliance" | "audit-synthesis";
  /** Sections : text, kpis, compliance, audit-synthesis, risks-top, actions-overdue. */
  sections: Array<string>;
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
  reason: string;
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
  entityId: string;
  obligationKey: string;
  controlKey: string;
  decision: "accepted" | "adapted" | "refused";
  reason?: string;
  fields?: ControlFieldsDto;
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
  kind: "action" | "cause" | "impact" | "decision" | "severity" | "correction";
  text: string;
  severity?: "S1" | "S2" | "S3" | "S4";
};

export type ClientImpactDto = {
  tenantId: string;
  scope: string;
  from: string;
  to?: string;
  personalData?: boolean;
};

export type DecisionDto = {
  approve: boolean;
  reason?: string;
  /** Instance qui a statué (comité d’audit…). */
  instance?: string;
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
  /** Lundi de la semaine. */
  weekStart: string;
  primary: PersonDto;
  backup: PersonDto;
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
  /** Export livré dont la réception est accusée. */
  exportId?: string;
  /** Renonciation écrite à l’export (20 caractères). */
  waiver?: string;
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
  /** Requis pour la demande de levée (20 caractères). */
  reason?: string;
};

export type QualifyDto = {
  /** Type de preuve (rapport, capture, extrait, attestation…). */
  type?: string;
  periodFrom?: {
    [cle: string]: unknown;
  };
  periodTo?: {
    [cle: string]: unknown;
  };
  source?: {
    [cle: string]: unknown;
  };
  /** Date de production ou de capture ; pas dans le futur. */
  capturedAt?: {
    [cle: string]: unknown;
  };
  classification?: "internal" | "confidential";
  description?: {
    [cle: string]: unknown;
  };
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

export type Habilitation = {
  code: "CI" | "SN" | "CM" | "BJ" | "TG" | "BF" | "ML" | "NE" | "GA" | "OHADA" | "UEMOA" | "CEMAC" | "CIMA" | "INTL" | "UNIVERSAL";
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
  jurisdiction: "CI" | "SN" | "CM" | "BJ" | "TG" | "BF" | "ML" | "NE" | "GA" | "OHADA" | "UEMOA" | "CEMAC" | "CIMA" | "INTL" | "UNIVERSAL";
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
  sourceKey: string;
  key?: string;
};

export type ImportDto = {
  /** Analyse à blanc (E10-10.1) sans écriture. */
  dryRun: boolean;
  batch: string;
  items: Array<ObligationDto>;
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
};

export type ReviewDto = {
  approve: boolean;
  comment?: string;
};

export type PackDto = {
  key: string;
  title: string;
  jurisdiction: "CI" | "SN" | "CM" | "BJ" | "TG" | "BF" | "ML" | "NE" | "GA" | "OHADA" | "UEMOA" | "CEMAC" | "CIMA" | "INTL" | "UNIVERSAL";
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
  entityIds: Array<string>;
};

export type DeactivateDto = {
  reason: string;
};

export type ObligationLinkDto = {
  objectType: "policy" | "control" | "risk" | "requirement" | "action" | "evidence" | "decision";
  objectId: string;
  entityId: string;
  remove?: boolean;
  reason?: string;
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
  population: string;
  sampleSize: number;
  frequency: "monthly" | "quarterly" | "semiannual" | "annual";
  /** Testeur indépendant du propriétaire. */
  testerId: string;
  firstDue: string;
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
  holderId: string;
  deputyId?: {
    [cle: string]: unknown;
  };
  referents: Array<string>;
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

export type IdentityDto = {
  name?: string;
  email?: string;
};

export type FileReportDto = {
  category: "corruption" | "fraud" | "harassment" | "discrimination" | "safety" | "conflict-of-interest" | "other";
  description: string;
  factsDate?: {
    [cle: string]: unknown;
  };
  anonymous: boolean;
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

export type AssignDto = {
  userId: string;
  role: "lead" | "auditor" | "supervisor";
  allocatedDays: number;
  /** Motif si la charge annuelle dépasse la capacité. */
  overloadReason?: string;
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

export type AnswerDto = {
  text: string;
  evidenceIds?: Array<string>;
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

export type TranslationDto = {
  language: "fr" | "en";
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
  type: "merge" | "split" | "exit";
  sourceIds: Array<string>;
  /** Fusion : cible existante. */
  targetId?: string;
  /** Fusion : cible à créer à la date d’effet. */
  newTarget?: NewTargetDto;
  /** Scission : 2 à 10 cibles. */
  targetIds?: Array<string>;
  effectiveDate: string;
  reason: string;
  /** Fusion : transférer les objets ouverts vers la cible. */
  transferOpen?: boolean;
  /** Scission : affectation explicite des objets ouverts. */
  assignments?: Array<AssignmentDto>;
};

export type RuleDto = {
  key: string;
  label?: string;
  types: Array<string>;
  reason: string;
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
  /** Lire le journal */
  "GET /audit-logs": { body: never; response: Array<AuditLogView> };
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
  /** Piste des accès au dossier (US-E01-16 R4) */
  "GET /whistleblowing/reports/{id}/access-trail": { body: never; response: unknown };
  /** Exporter un signalement (US-E01-16 R6) */
  "POST /whistleblowing/reports/{id}/export": { body: ReasonDto; response: unknown };
  /** Certificat de destruction signé (US-E01-16 R8) */
  "GET /whistleblowing/reports/{id}/certificate": { body: never; response: unknown };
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
  /** Objets orphelins et chaînes rompues selon les règles en vigueur */
  "GET /relations-map/breaks": { body: never; response: unknown };
  /** Règles de chaîne (versions, date d’effet) */
  "GET /chain-rules": { body: never; response: unknown };
  /** Proposer une règle ou une nouvelle version (422 CHAIN_RULE_INVALID) */
  "POST /chain-rules": { body: RuleDto; response: unknown };
  /** Approuver (personne distincte ; CHAIN.RULE_CHANGED en écriture fermée) */
  "POST /chain-rules/{key}/approve": { body: never; response: unknown };
}
