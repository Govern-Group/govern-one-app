# PROGRESS — implémentation des maquettes Stitch

Mémoire de travail de l'implémentation. Mise à jour après chaque étape.

## Phases
- [x] Phase 0 — Plan
- [ ] Phase 1 — Design system (`src/components/ui`, page `/dev/composants`)
- [ ] Phase 2 — Cadres (`src/components/layout`)
- [ ] Phase 3 — Types, mocks, API
- [ ] Phase 4 — Écrans
- [ ] Phase 5 — Contrôle final

## Outillage
- `scripts/visual-compare.mjs <slug> <route>` : capture pleine page à 1280 px (Chrome installé, via `playwright-core`)
  et tranches côte à côte maquette | implémentation dans `.captures/<slug>/` (ignoré par git).
- Toutes les maquettes ont été rendues à 1280 px de large (barre latérale de 240 px ≈ 18,75 % de l'image).

## Composants à créer (`src/components/ui`)
| Composant | Statut |
| --- | --- |
| Icon (Material Symbols, tailles tokenisées) | à faire |
| Button (primary, secondary, ghost, danger, outline-primary ; tailles sm/md) | à faire |
| IconButton | à faire |
| Badge (tons neutral, success, warning, danger, info, primary, ai…) | à faire |
| StatusBadge (statuts métier → ton) | à faire |
| RiskChip (Faible, Modéré, Élevé, Critique + score) | à faire |
| KpiCard | à faire |
| Card / CardHeader | à faire |
| DataTable (en-têtes, lignes, cellules, pagination) | à faire |
| Pagination | à faire |
| FilterBar | à faire |
| Tabs (client) | à faire |
| Breadcrumb | à faire |
| PageHeader | à faire |
| Stepper | à faire |
| ProgressBar | à faire |
| Drawer (client) | à faire |
| Modal (client) | à faire |
| Toast (client) | à faire |
| Avatar (initiales / icône) | à faire |
| Input, Select, Textarea, Checkbox, Radio, Toggle | à faire |
| SearchBar | à faire |
| EmptyState | à faire |
| Heatmap (matrice 5 × 5) | à faire |
| AiTag | à faire |

## Écrans
| # | Slug | Route | Statut |
| --- | --- | --- | --- |
| 1 | tableau-de-bord | `/accueil` | à faire |
| 2 | packs-catalogue | `/packs` | à faire |
| 3 | plan-conformite | `/plan-conformite` | à faire |
| 4 | gouvernance-reunions | `/gouvernance/reunions` | à faire |
| 5 | gouvernance-politiques | `/gouvernance/politiques` | à faire |
| 6 | risques-registre | `/risques` | à faire |
| 7 | risques-cartographie | `/risques/cartographie` | à faire |
| 8 | risques-fiche | `/risques/[riskId]` | à faire |
| 9 | controle-interne-tests | `/controle-interne/tests` | à faire |
| 10 | controle-interne-matrice | `/controle-interne/matrice` | à faire |
| 11 | audits-mission | `/audits/missions` | à faire |
| 12 | audits-recommandations | `/audits/recommandations` | à faire |
| 13 | anti-corruption-declarations | `/anti-corruption/declarations` | à faire |
| 14 | anti-corruption-signalements | `/anti-corruption/signalements` | à faire |
| 15 | mes-actions | `/actions` | à faire |
| 16 | preuves-documents | `/preuves` | à faire |
| 17 | rapports | `/rapports` | à faire |
| 18 | govern-ai | `/govern-ai` | à faire |
| 19 | tiers | `/tiers` | à faire |
| 20 | vie-privee | `/vie-privee` | à faire |
| 21 | administration-utilisateurs | `/administration/utilisateurs` | à faire |
| 22 | administration-securite | `/administration/securite` | à faire |
| 23 | startup-accueil | `/startup` | à faire |
| 24 | startup-passeport | `/startup/passeport` | à faire |
| 25 | partenaire-cohortes | `/partenaire/cohortes` | à faire |
| 26 | partenaire-commissions | `/partenaire/commissions` | à faire |
| 27 | externe-signalement | `/externe/signalement/[organisation]` | à faire |
| 28 | externe-questionnaire | `/externe/questionnaire/[token]` | à faire |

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
6. **Commits** : un commit initial du socle existant (le dépôt n'en avait aucun), puis un commit par écran.

## Écarts restants
_(rempli au fil de la phase 4)_
