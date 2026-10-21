# PROGRESS — implémentation des maquettes Stitch

Mémoire de travail de l'implémentation. Mise à jour après chaque étape.

## Phases
- [x] Phase 0 — Plan
- [x] Phase 1 — Design system (`src/components/ui`, page `/dev/composants`)
- [x] Phase 2 — Cadres (`src/components/layout`)
- [x] Phase 3 — Types, mocks, API (un fichier par module dans src/types, src/mocks/data, src/lib/api)
- [x] Phase 4 — Écrans (28/28)
- [x] Phase 5 — Contrôle final

## Outillage
- `scripts/crawl-routes.mjs` : parcourt toutes les routes (statut HTTP, erreurs console, pages vides, liens internes cassés).
- `scripts/visual-compare.mjs <slug> <route>` : capture pleine page à 1280 px (Chrome installé, via `playwright-core`)
  et tranches côte à côte maquette | implémentation dans `.captures/<slug>/` (ignoré par git).
- Toutes les maquettes ont été rendues à 1280 px de large (barre latérale de 240 px ≈ 18,75 % de l'image).

## Composants à créer (`src/components/ui`)
| Composant | Statut |
| --- | --- |
| Icon (Material Symbols, tailles tokenisées) | fait |
| Button (primary, secondary, ghost, danger, outline-primary ; tailles sm/md) | fait |
| IconButton | fait |
| Badge (tons neutral, success, warning, danger, info, primary, ai…) | fait |
| StatusBadge (statuts métier → ton) | fait |
| RiskChip (Faible, Modéré, Élevé, Critique + score) | fait |
| KpiCard | fait |
| Card / CardHeader | fait |
| DataTable (en-têtes, lignes, cellules, pagination) | fait |
| Pagination | fait |
| FilterBar | fait |
| Tabs (client) | fait |
| Breadcrumb | fait |
| PageHeader | fait |
| Stepper | fait |
| ProgressBar | fait |
| Drawer (client) | fait |
| Modal (client) | fait |
| Toast (client) | fait |
| Avatar (initiales / icône) | fait |
| Input, Select, Textarea, Checkbox, Radio, Toggle | fait |
| SearchBar | fait |
| EmptyState | fait |
| Heatmap (matrice 5 × 5) | fait |
| AiTag | fait |

## Écrans
| # | Slug | Route | Statut |
| --- | --- | --- | --- |
| 1 | tableau-de-bord | `/accueil` | fait |
| 2 | packs-catalogue | `/packs` | fait |
| 3 | plan-conformite | `/plan-conformite` | fait |
| 4 | gouvernance-reunions | `/gouvernance/reunions` | fait |
| 5 | gouvernance-politiques | `/gouvernance/politiques` | fait |
| 6 | risques-registre | `/risques` | fait |
| 7 | risques-cartographie | `/risques/cartographie` | fait |
| 8 | risques-fiche | `/risques/[riskId]` | fait |
| 9 | controle-interne-tests | `/controle-interne/tests` | fait |
| 10 | controle-interne-matrice | `/controle-interne/matrice` | fait |
| 11 | audits-mission | `/audits/missions` | fait |
| 12 | audits-recommandations | `/audits/recommandations` | fait |
| 13 | anti-corruption-declarations | `/anti-corruption/declarations` | fait |
| 14 | anti-corruption-signalements | `/anti-corruption/signalements` | fait |
| 15 | mes-actions | `/actions` | fait |
| 16 | preuves-documents | `/preuves` | fait |
| 17 | rapports | `/rapports` | fait |
| 18 | govern-ai | `/govern-ai` | fait |
| 19 | tiers | `/tiers` | fait |
| 20 | vie-privee | `/vie-privee` | fait |
| 21 | administration-utilisateurs | `/administration/utilisateurs` | fait |
| 22 | administration-securite | `/administration/securite` | fait |
| 23 | startup-accueil | `/startup` | fait |
| 24 | startup-passeport | `/startup/passeport` | fait |
| 25 | partenaire-cohortes | `/partenaire/cohortes` | fait |
| 26 | partenaire-commissions | `/partenaire/commissions` | fait |
| 27 | externe-signalement | `/externe/signalement/[organisation]` | fait |
| 28 | externe-questionnaire | `/externe/questionnaire/[token]` | fait |

## Décisions
1. **Valeurs arbitraires des maquettes → tokens.** Les exports Stitch utilisent `text-[18px]`, `bg-[#F3E3A0]`,
   `h-[38px]`… Tout est converti en tokens ajoutés à `globals.css` (aucune nouvelle couleur) :
   - tailles d'icônes : `text-icon-2xs` (12) … `text-icon-4xl` (32) ; les tailles intermédiaires 13/15/17/26 px
     sont arrondies au palier le plus proche (écart ≤ 1–2 px, invisible) ;
   - tailles de texte sans interligne imposé : `text-nano` (8), `text-micro` (9), `text-tiny` (10), `text-mini` (11),
     `text-small` (12), `text-compact` (13), `text-regular` (14), `text-medium` (15), `text-display` (42) ;
   - dimensions : `w-sidebar` (240), `h-input` (38), `h-control-sm` (34), conteneurs `max-w-content` (1600),
     `max-w-content-lg` (1560), `max-w-content-md` (1520), `max-w-content-sm` (1440), `max-w-content-xs` (1400) ;
     les autres largeurs en px passent par l'échelle d'espacement Tailwind (`max-w-52`, `min-w-42.5`…) ;
   - ombres : `shadow-hairline`, `shadow-hairline-soft`, `shadow-top`, `shadow-bar`, `shadow-divider-top`, `shadow-divider-inset` ;
   - couleurs hexadécimales des maquettes → tokens sémantiques existants (`#F3E3A0` → `risk-modere`,
     `#DEF7EC`/`#03543F` → `success-tint`/`success`, `#FEE2E2` → `danger-tint`, `#FEF3C7` → `warning-tint`, `white` → `surface-container-lowest`/`on-primary`…).
2. **Cadre organisation unique** : barre latérale de `tableau-de-bord` (240 px) pour tous les écrans organisation,
   même si certaines maquettes utilisaient une variante de 256 px (léger décalage horizontal accepté).
3. **Entrées de navigation sans route** (« Cyber & continuité », « Support réglementaire »…) : rendues à l'identique
   mais comme éléments désactivés (`aria-disabled`, info-bulle « Bientôt disponible ») plutôt que des liens morts.
4. **Données** : fonctions `src/lib/api/*` marquées `"use cache"` (Cache Components activé) pour que les pages
   restent prérendues ; routes dynamiques avec `generateStaticParams` à partir des mocks.
5. **Dépendance ajoutée** : `playwright-core` (devDependency) pour la boucle de vérification visuelle ; utilise le
   navigateur Chrome déjà installé (aucun téléchargement de navigateur).
6. **Composant ajouté** : `ToastButton` (bouton dont l'action simulée se conclut par une notification) et `ToastProvider` monté dans chaque cadre.
7. **Liens externes** : « Suivre un dossier », « Garanties légales » pointent vers des ancres de la page de signalement ; « Mon parcours » / « Mes risques » (Startup) vers des ancres de /startup.
8. **Parallélisation** : les écrans sont répartis par module entre sous-agents ; chacun ne modifie que src/features/<module>, src/types|mocks/data|lib/api/<module>.ts et ses pages. Seul l'agent principal modifie src/components/ui, layout, globals.css et PROGRESS.md, et fait les commits.
9. **Commits** : un commit initial du socle existant (le dépôt n'en avait aucun), puis un commit par écran (ou par module quand deux écrans partagent leurs données).
10. **Typographie française** : espace insécable ajoutée avant « : » quand la maquette l'omettait.
11. **Éléments sans route** (onglets « Instances », « KRI », « Bibliothèque »…, exports, envois) : rendus à l'identique ; onglets désactivés (« Bientôt disponible »), actions simulées par une notification.
12. **Maquettes incohérentes** : les compteurs sont calculés à partir des données (5 constats d'audit annoncés → 5 cartes ; « Tous (6) » signalements → 6 dossiers ; 142 risques au registre, dont 7 repris des maquettes et 135 générés de façon déterministe).
13. **Seuils de criticité des risques** : Critique ≥ 17, Élevé 10–16, Modéré 5–9 (seule grille compatible avec toutes les pastilles des maquettes risques).
14. **Routes dynamiques** : lecture de `params` sous `<Suspense>` (Partial Prefetching), `generateStaticParams` sur les mocks, identifiant inconnu → `notFound()`.
15. **Variantes locales** créées par module faute de variante dans `src/components/ui` : interrupteurs de tailles diverses, menus de filtre « Libellé : valeur ▾ », menus ⋮, onglets à pastilles, anneau de progression, tiroir et modale à en-tête personnalisé. Candidats à intégrer au design system lors d'une itération ultérieure.

## Contrôle final (phase 5)
- `npm run build` : succès, aucun avertissement. `npm run lint` : 0 erreur, 0 avertissement. `tsc --noEmit` : 0 erreur.
- `node scripts/crawl-routes.mjs` : 29 routes en 200, 0 erreur console, 0 page vide, 52 liens internes vérifiés, 0 lien cassé.
- Couleurs hexadécimales dans src/ hors globals.css : aucune (seule occurrence : le texte « Session Certifiée #884-27A »). Aucune valeur arbitraire en px.
- Recapture des 28 écrans à 1280 px et comparaison aux maquettes : aucune régression.

## Tableau final
| Écran | Statut | Écarts restants |
| --- | --- | --- |
| tableau-de-bord | fait | Retours à la ligne liés à la police (titre d'accueil, libellés de packs). |
| packs-catalogue | fait | Aucun visible (la maquette inclut le tiroir fermé hors champ, d'où sa largeur de 1 856 px). |
| plan-conformite | fait | Contenu ~15 px plus bas ; 129/165 conservé (plan de l'entité Sénégal), le tableau de bord consolidé affiche 142/165. |
| gouvernance-reunions | fait | Onglet « Politiques & Chartes » : 24 (référentiel réel) au lieu de 12. |
| gouvernance-politiques | fait | Barre « Réseau d'agences » à 70 % (53/76 calculé) au lieu de 78 %. |
| risques-registre | fait | 25 lignes par page (valeur du sélecteur de la maquette) au lieu des 6 dessinées : page plus longue ; 6 premières lignes identiques. |
| risques-cartographie | fait | Case P4×I5 : R-052 et R-134 (R-087 a un résiduel de 12/25). |
| risques-fiche | fait | Retours à la ligne uniquement. |
| controle-interne-tests | fait | Retours à la ligne ; page 40–70 px moins haute. |
| controle-interne-matrice | fait | Retours à la ligne uniquement. |
| audits-mission | fait | 5e carte constat ajoutée (5 annoncés, 4 dessinés). |
| audits-recommandations | fait | Retours à la ligne uniquement. |
| anti-corruption-declarations | fait | Retours à la ligne uniquement. |
| anti-corruption-signalements | fait | 6 dossiers listés (« Tous (6) ») au lieu de 4 dessinés. |
| mes-actions | fait | ACT-CYBER-101 porte deux libellés différents selon les maquettes (conservés tels quels). |
| preuves-documents | fait | 8e dossier racine ajouté (« 8 dossiers racines » annoncés, 7 dessinés). |
| rapports | fait | Case à cocher verte (token) au lieu du bleu navigateur. |
| govern-ai | fait | Compteur de saisie réel (0 / 2000) au lieu de 42. |
| tiers | fait | Retours à la ligne uniquement. |
| vie-privee | fait | Retours à la ligne uniquement. |
| administration-utilisateurs | fait | « Adesuwa » (référentiel commun) au lieu de « Adesua ». |
| administration-securite | fait | Lignes RBAC ~2 px plus hautes. |
| startup-accueil | fait | Retours à la ligne uniquement. |
| startup-passeport | fait | Retours à la ligne uniquement. |
| partenaire-cohortes | fait | Retours à la ligne uniquement. |
| partenaire-commissions | fait | Retours à la ligne uniquement. |
| externe-signalement | fait | En dev, une organisation inconnue affiche la 404 avec un statut HTTP 200 (streaming sous Suspense). |
| externe-questionnaire | fait | Compteur Q2.2 réel (475) au lieu de 542. |

Écarts transversaux : barre latérale organisation de 240 px partout (certaines maquettes : 256 px) ; la police IBM Plex Sans variable auto-hébergée provoque de légers retours à la ligne différents de la police statique Google des maquettes.

## Régularisation des marges et paddings (itération 2)
- Gabarit commun `src/components/layout/page.tsx` : `PageMain` (zone sous la barre du haut), `PageBody` (gouttière `px-space-xl`
  identique à la barre du haut, `py-space-xl`, `gap-space-xl` entre blocs), `PageBand` (bandeau pleine largeur, même gouttière) ;
  variante `externe` (`max-w-content` centré, `px-gutter-desktop`, comme l'en-tête externe). Utilisé par les 28 pages.
- Plus aucun `max-w-*`/`mx-auto` de page, ni marge externe sur les blocs de premier niveau ; grilles et colonnes en `gap-space-xl` ;
  cartes de premier niveau en `p-space-xl` ; barre du haut partenaire passée en `px-space-xl`.
- Correction : `pt-16` écrasait `py-space-xl` sur plusieurs pages (contenu collé à la barre du haut) : 20 px partout désormais.
- En-têtes de page (titre + actions) empilés sous 1536 px (`2xl:flex-row`) quand les actions comprimaient le titre sur 3 à 5 lignes ;
  /preuves : arborescence des dossiers au-dessus du tableau sous 1536 px et noms de fichiers sécables.
- Écart assumé vis-à-vis des maquettes : l'espacement suit désormais ce gabarit unique plutôt que les variations propres à chaque maquette.

## Menu utilisateur et page profil (itération 3)
- Barre du haut (espace organisation) : le bloc utilisateur ouvre un menu de compte (`src/components/layout/menu-utilisateur.tsx`) :
  identité, rôle et entité, Mon profil, Sécurité du compte (`/profil#securite`), Préférences (`/profil#preferences`), Mes actions,
  Administration, Aide & support et Se déconnecter (notifications simulées). Fermeture au clic extérieur, sur Échap et au changement
  de page ; navigation au clavier (flèches).
- Nouvelle route `/profil` (sans maquette Stitch, construite avec le design system) : carte d'identité et indicateurs, informations
  personnelles éditables, rôles et matrice d'habilitations, préférences (langue, fuseau, canaux de notification), sécurité du compte
  (MFA, certificat eIDAS, sessions révocables), délégations, activité récente.
- Données : module `profil` (`src/types|mocks/data|lib/api/profil.ts`) ; `getProfilCourant()` réunit la fiche collaborateur
  (`organisation`), le compte d'administration (`administration`) et les compléments de profil — mêmes données que l'écran
  Administration — utilisateurs. Govern AI retiré de la barre latérale (accessible depuis la barre du haut).
- Le menu utilisateur est générique (entrées et affichage du nom passés en props) et présent dans les trois cadres :
  organisation (Adesuwa Okonkwo, liens vers /profil), Startup Edition (Sarah Diallo : tableau de bord, parcours, risques, passeport)
  et partenaire (Mamadou Ndiaye : cohortes, commissions, bascule vers la vue client). Ces deux espaces n'ont pas de page profil :
  leurs menus ne renvoient que vers des routes existantes. Identités servies par `getSessionEspace()` (module `profil`).
- Startup Edition : le bloc utilisateur (Sarah Diallo) est retiré du bas de la barre latérale ; l'utilisateur apparaît désormais dans la barre du haut (nom, fonction et menu de compte).
- Espace organisation : « Administration » retiré de la barre latérale (accessible depuis le menu utilisateur de la barre du haut).
- Espace organisation : « Support réglementaire » retiré de la barre latérale (l'aide reste disponible dans le menu utilisateur).

## Menu de notifications (itération 4)
- La cloche des trois barres du haut ouvre un menu de notifications (`src/components/layout/menu-notifications.tsx`) :
  compteur de non lues (pastille et en-tête), filtre Toutes / Non lues, « Tout marquer comme lu », pastille lu/non lu par
  notification, clic → page concernée (notification marquée lue), état vide, lien « Paramètres de notification »
  (`/profil#preferences`, espace organisation). L'état lu/non lu persiste pendant la navigation (porté par le cadre).
- Données : module `notifications` (`getNotifications(espace)`), 6 notifications organisation (3 non lues), 4 Startup (2), 4 partenaire (3),
  cohérentes avec les écrans (R-052, circulaire BCEAO n°04-2025, ACT-CYBER-101, SIG-2025-04, AUD-2025-03, Kemet Health AI…).
- Logique d'ouverture/fermeture des menus de la barre du haut mutualisée dans `use-menu-deroulant.ts` (clic extérieur, Échap,
  changement de page, focus et flèches clavier), utilisée par le menu utilisateur et le menu de notifications.

## Barre latérale repliable (itération 5)
- Les trois cadres (organisation 240 px, Startup et partenaire 288 px) ont une barre latérale repliable à 72 px
  (`--spacing-sidebar-collapsed`, largeur prévue par DESIGN.md) : bouton « Replier / Déplier le menu » en bas de la barre.
- Repliée : icônes seules centrées avec info-bulle (libellé), titres de section, encarts (plan, incubateur, Account Executive,
  version) et badges masqués ; logo et sélecteur d'entité réduits à leur pictogramme.
- `CadreRepliable` (`src/components/layout/barre-repliable.tsx`) expose la variable `--largeur-barre` utilisée par la barre latérale,
  la barre du haut fixe et le décalage du contenu : toutes les pages s'adaptent sans modification (transition 200 ms).
  Classes partagées dans `src/components/layout/repli.ts`.
- Préférence mémorisée dans le navigateur (`localStorage`, par utilisateur), restaurée après chargement ; le rendu serveur est déplié.
- Contrôle : 27 routes × 2 états — contenu aligné sur la barre, aucun débordement horizontal, aucune erreur.
- Administration : onglet « Gouvernance Govern AI » retiré des deux écrans (utilisateurs, sécurité).
- Administration : un seul composant d'onglets (`OngletsAdministration`, style souligné de l'écran sécurité) pour tous les écrans du module ; pastille de l'onglet actif passée en prop (« 148 membres », « Conforme ISO/BCEAO »).
- Administration — sécurité : badge « Niveau d'assurance » déplacé du fil d'Ariane à l'extrémité droite de la ligne du titre.

## Administration : quatre nouveaux onglets (itération 6)
- Nouvelles routes (sans maquette Stitch, construites avec le design system dans le style des écrans d'administration) :
  `/administration/roles` (catalogue RBAC de 8 rôles / 148 membres, matrice éditable, séparation des tâches, journal des droits),
  `/administration/entites` (organigramme du groupe, fiche et paramètres par entité, synthèse packs × entités),
  `/administration/offre` (offre Enterprise, consommation, modules et packs, comparaison des offres, factures, paiement masqué),
  `/administration/export` (plan de réversibilité, assistant d'export avec progression simulée, historique, planifications, API, test annuel).
- En-tête commun `EnTeteAdministration` (`src/features/administration/en-tete.tsx`) pour les six écrans du module ; données dans
  `src/types|mocks/data|lib/api/administration-<roles|entites|offre|export>.ts`, cohérentes avec l'annuaire (148 comptes), les filiales,
  le catalogue de packs et l'espace Govern AI.
- Les références réglementaires citées (numéros de circulaires, articles DORA/ACPR) sont plausibles mais non vérifiées.
- Onglets des autres modules (Risques, Audits, Gouvernance, Contrôle interne, Mes actions, Vie privée) alignés sur le style de l'administration via `src/components/layout/barre-onglets.tsx`.

## Gouvernance : trois nouveaux onglets (itération 7)
- `/gouvernance/instances` : 4 instances (CA, Comité d'Audit et de Conformité, Comité des Risques, Comité des Rémunérations & Nominations),
  composition détaillée, mandats arrivant à échéance, attributions, calendrier 2025 (séances existantes), évaluation annuelle.
- `/gouvernance/decisions` : registre de 18 décisions et mandats (dont D-2025-01 et D-2025-02 lues dans les séances existantes),
  filtres, tri, tiroir de détail (vote, livrables, jalons, preuves, historique), relance et marquage « exécutée ».
- `/gouvernance/delegations` : 6 délégations de pouvoirs et de signature (dont DEL-2025-04 et DEL-2025-02 du profil),
  alertes (échéance, conflit SoD), détail et acte signé, chaîne de délégation, création / révocation / prolongation contrôlées.
- Date de situation commune : 15/03/2025 (séance CA-2025-S1). Les compteurs des onglets sont respectés et calculés depuis les données.
  Personnages ajoutés hors annuaire (DG Ibrahima Sarr, administrateurs…) et références réglementaires plausibles mais non vérifiées.

## Risques : quatre nouveaux onglets (itération 8)
- `/risques/kri` : 28 indicateurs clés de risque rattachés au registre (dont KRI-SEC-01 et KRI-SEC-04 de la fiche R-052), statut calculé
  depuis les seuils (vigilance / limite de tolérance, sens défavorable hausse ou baisse), couverture par catégorie, limites franchies,
  tableau filtrable avec courbe 6 mois, tiroir de détail (graphique, historique) et saisie d'une mesure qui recalcule le statut.
- `/risques/incidents` : base de 14 incidents et pertes 2025 classés selon les 7 catégories Bâle II, montants en M FCFA (brut, récupérations,
  net), consommation de l'enveloppe d'appétence (750 M FCFA, hypothèse), pertes par catégorie, évolution mensuelle, tiroir de détail
  (causes, mesures, déclaration au superviseur) et formulaire « Déclarer un incident ».
- `/risques/plans` : 37 plans dérivés du registre (tous les risques résiduels critiques et élevés, plus les modérés à 8/25 dont le plan
  est avancé à moins de 80 %) ; statut, avancement et retard lus dans le libellé de plan du registre, stratégie COSO (réduire / transférer /
  éviter), score cible, budget, actions générées depuis des modèles par catégorie (actions réelles de la fiche R-052), lignes dépliables.
- `/risques/campagnes` : campagne T1 2025 cohérente avec le registre (94 %, 134/142 revues validées, 8 en validation, clôture 31/03, J-14),
  frise des phases, avancement par propriétaire et par entité, campagnes précédentes, file de validation de 2nde ligne
  (valider / renvoyer / tout valider) et liste complète paginée.
- Communs : `src/features/risques/vue-commune.tsx` (en-tête, cartes indicateurs, pied de traçabilité), `filtres-vue.tsx` (filtres),
  `src/lib/format.ts` (nombres et montants au format français), `src/lib/kri.ts` (statut d'un KRI, partagé serveur / client).
- Date de situation : 17/03/2025. Les compteurs des onglets (28, 14, 37) sont calculés depuis les données. Montants, seuils et
  références réglementaires plausibles mais fictifs.
