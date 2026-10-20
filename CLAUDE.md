@AGENTS.md

# govern-one-app — Application cliente (organisation, Startup Edition, partenaire, pages externes)

Frontend Next.js (App Router, TypeScript, Tailwind CSS v4). Données mockées uniquement : pas de backend pour l'instant.

## Règles du projet
- Tous les textes de l'interface sont en français (typographie française : espace insécable avant « : ; ? ! »).
- Chaque écran reproduit sa maquette Stitch : `design/screens/<slug>/screen.png` (rendu) et `code.html` (structure et classes).
  La correspondance écran → route est dans `design/INDEX.md`.
- Jamais de couleur, taille ou rayon en dur : uniquement les tokens de `src/app/globals.css`
  (mêmes noms que les maquettes Stitch, donc les classes du HTML exporté se réutilisent).
- Montants, ratios, scores et références : classe `tabular`.
- Les composants ne lisent jamais les mocks directement : ils passent par `src/lib/api/`
  qui lit `src/mocks/` aujourd'hui et appellera l'API réelle demain (variable `NEXT_PUBLIC_API_URL`).
- Un écran = une route. La logique métier d'un module vit dans `src/features/<module>/`.
- Composants génériques (Button, Badge, Table, Card…) dans `src/components/ui/`, cadres de page dans `src/components/layout/`.
- Icônes : Material Symbols Outlined (`<span className="material-symbols-outlined">…</span>`), comme dans les maquettes.

## Groupes de routes
- `(organisation)` : Produit GRC complet — cadre avec barre latérale organisation
- `(startup)` : Startup Edition — cadre simplifié
- `(partenaire)` : Espace partenaire (incubateurs, Business Unit)
- `(externe)` : Pages externes sécurisées accessibles par lien, sans navigation

## Arborescence
- `design/` — exports Stitch (référence, non livrés en production)
- `src/app/` — routes
- `src/components/ui/` — design system
- `src/components/layout/` — cadres (barre latérale, en-tête)
- `src/features/<module>/` — composants et logique propres à un module
- `src/lib/api/` — accès aux données (mocks pour l'instant)
- `src/mocks/data/` — données fictives JSON
- `src/types/` — types métier partagés
