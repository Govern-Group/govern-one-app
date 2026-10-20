# Maquettes Stitch — govern-one-app

Chaque dossier `screens/<slug>/` contient `screen.png` (rendu) et `code.html` (export Stitch HTML + Tailwind).
Le système de design commun est décrit dans `DESIGN.md`.

| Maquette | Écran | Route | Fichier |
| --- | --- | --- | --- |
| `tableau-de-bord` | Tableau de bord | `/accueil` | `src/app/(organisation)/accueil/page.tsx` |
| `packs-catalogue` | Packs réglementaires | `/packs` | `src/app/(organisation)/packs/page.tsx` |
| `plan-conformite` | Plan de conformité | `/plan-conformite` | `src/app/(organisation)/plan-conformite/page.tsx` |
| `gouvernance-reunions` | Gouvernance — réunions | `/gouvernance/reunions` | `src/app/(organisation)/gouvernance/reunions/page.tsx` |
| `gouvernance-politiques` | Gouvernance — politiques | `/gouvernance/politiques` | `src/app/(organisation)/gouvernance/politiques/page.tsx` |
| `risques-registre` | Risques — registre | `/risques` | `src/app/(organisation)/risques/page.tsx` |
| `risques-cartographie` | Risques — cartographie | `/risques/cartographie` | `src/app/(organisation)/risques/cartographie/page.tsx` |
| `risques-fiche` | Risques — fiche détaillée | `/risques/[riskId]` | `src/app/(organisation)/risques/[riskId]/page.tsx` |
| `controle-interne-tests` | Contrôle interne — plan de tests | `/controle-interne/tests` | `src/app/(organisation)/controle-interne/tests/page.tsx` |
| `controle-interne-matrice` | Contrôle interne — matrice risques-contrôles | `/controle-interne/matrice` | `src/app/(organisation)/controle-interne/matrice/page.tsx` |
| `audits-mission` | Audits — mission et constats | `/audits/missions` | `src/app/(organisation)/audits/missions/page.tsx` |
| `audits-recommandations` | Audits — recommandations | `/audits/recommandations` | `src/app/(organisation)/audits/recommandations/page.tsx` |
| `anti-corruption-declarations` | Anti-corruption — déclarations | `/anti-corruption/declarations` | `src/app/(organisation)/anti-corruption/declarations/page.tsx` |
| `anti-corruption-signalements` | Anti-corruption — signalements | `/anti-corruption/signalements` | `src/app/(organisation)/anti-corruption/signalements/page.tsx` |
| `mes-actions` | Mes actions | `/actions` | `src/app/(organisation)/actions/page.tsx` |
| `preuves-documents` | Preuves & documents | `/preuves` | `src/app/(organisation)/preuves/page.tsx` |
| `rapports` | Rapports | `/rapports` | `src/app/(organisation)/rapports/page.tsx` |
| `govern-ai` | Govern AI | `/govern-ai` | `src/app/(organisation)/govern-ai/page.tsx` |
| `tiers` | Tiers | `/tiers` | `src/app/(organisation)/tiers/page.tsx` |
| `vie-privee` | Vie privée | `/vie-privee` | `src/app/(organisation)/vie-privee/page.tsx` |
| `administration-utilisateurs` | Administration — utilisateurs | `/administration/utilisateurs` | `src/app/(organisation)/administration/utilisateurs/page.tsx` |
| `administration-securite` | Administration — sécurité | `/administration/securite` | `src/app/(organisation)/administration/securite/page.tsx` |
| `startup-accueil` | Startup Edition — accueil | `/startup` | `src/app/(startup)/startup/page.tsx` |
| `startup-passeport` | Startup Edition — passeport | `/startup/passeport` | `src/app/(startup)/startup/passeport/page.tsx` |
| `partenaire-cohortes` | Partenaire — pilotage de cohorte | `/partenaire/cohortes` | `src/app/(partenaire)/partenaire/cohortes/page.tsx` |
| `partenaire-commissions` | Partenaire — commissions | `/partenaire/commissions` | `src/app/(partenaire)/partenaire/commissions/page.tsx` |
| `externe-signalement` | Canal de signalement | `/externe/signalement/[organisation]` | `src/app/(externe)/externe/signalement/[organisation]/page.tsx` |
| `externe-questionnaire` | Questionnaire tiers | `/externe/questionnaire/[token]` | `src/app/(externe)/externe/questionnaire/[token]/page.tsx` |
