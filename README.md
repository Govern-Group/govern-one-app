# govern-one-app

Application cliente (organisation, Startup Edition, partenaire, pages externes) — Govern One.

## Démarrer
```bash
npm install
npm run dev
```
Puis ouvrir http://localhost:3000.

## Statut
Initialisation : arborescence, routes et design tokens en place. Chaque page affiche
un écran provisoire qui pointe vers sa maquette Stitch. Aucune logique métier.

## Écrans
| Route | Écran | Maquette |
| --- | --- | --- |
| `/accueil` | Tableau de bord | `design/screens/tableau-de-bord` |
| `/packs` | Packs réglementaires | `design/screens/packs-catalogue` |
| `/plan-conformite` | Plan de conformité | `design/screens/plan-conformite` |
| `/gouvernance/reunions` | Gouvernance — réunions | `design/screens/gouvernance-reunions` |
| `/gouvernance/politiques` | Gouvernance — politiques | `design/screens/gouvernance-politiques` |
| `/risques` | Risques — registre | `design/screens/risques-registre` |
| `/risques/cartographie` | Risques — cartographie | `design/screens/risques-cartographie` |
| `/risques/[riskId]` | Risques — fiche détaillée | `design/screens/risques-fiche` |
| `/controle-interne/tests` | Contrôle interne — plan de tests | `design/screens/controle-interne-tests` |
| `/controle-interne/matrice` | Contrôle interne — matrice risques-contrôles | `design/screens/controle-interne-matrice` |
| `/audits/missions` | Audits — mission et constats | `design/screens/audits-mission` |
| `/audits/recommandations` | Audits — recommandations | `design/screens/audits-recommandations` |
| `/anti-corruption/declarations` | Anti-corruption — déclarations | `design/screens/anti-corruption-declarations` |
| `/anti-corruption/signalements` | Anti-corruption — signalements | `design/screens/anti-corruption-signalements` |
| `/actions` | Mes actions | `design/screens/mes-actions` |
| `/preuves` | Preuves & documents | `design/screens/preuves-documents` |
| `/rapports` | Rapports | `design/screens/rapports` |
| `/govern-ai` | Govern AI | `design/screens/govern-ai` |
| `/tiers` | Tiers | `design/screens/tiers` |
| `/vie-privee` | Vie privée | `design/screens/vie-privee` |
| `/administration/utilisateurs` | Administration — utilisateurs | `design/screens/administration-utilisateurs` |
| `/administration/securite` | Administration — sécurité | `design/screens/administration-securite` |
| `/startup` | Startup Edition — accueil | `design/screens/startup-accueil` |
| `/startup/passeport` | Startup Edition — passeport | `design/screens/startup-passeport` |
| `/partenaire/cohortes` | Partenaire — pilotage de cohorte | `design/screens/partenaire-cohortes` |
| `/partenaire/commissions` | Partenaire — commissions | `design/screens/partenaire-commissions` |
| `/externe/signalement/[organisation]` | Canal de signalement | `design/screens/externe-signalement` |
| `/externe/questionnaire/[token]` | Questionnaire tiers | `design/screens/externe-questionnaire` |

Les règles de développement sont dans `CLAUDE.md`.
