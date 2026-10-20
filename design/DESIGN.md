---
name: Sovereign Institutional GRC
colors:
  surface: '#f9faf8'
  surface-dim: '#d9dad8'
  surface-bright: '#f9faf8'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f3f4f2'
  surface-container: '#edeeec'
  surface-container-high: '#e7e8e6'
  surface-container-highest: '#e2e3e1'
  on-surface: '#191c1b'
  on-surface-variant: '#414844'
  inverse-surface: '#2e3130'
  inverse-on-surface: '#f0f1ef'
  outline: '#717973'
  outline-variant: '#c1c8c2'
  surface-tint: '#3f6653'
  primary: '#012d1d'
  on-primary: '#ffffff'
  primary-container: '#1b4332'
  on-primary-container: '#86af99'
  inverse-primary: '#a5d0b9'
  secondary: '#2c694e'
  on-secondary: '#ffffff'
  secondary-container: '#aeeecb'
  on-secondary-container: '#316e52'
  tertiary: '#401b1b'
  on-tertiary: '#ffffff'
  tertiary-container: '#5a302f'
  on-tertiary-container: '#d29895'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#c1ecd4'
  primary-fixed-dim: '#a5d0b9'
  on-primary-fixed: '#002114'
  on-primary-fixed-variant: '#274e3d'
  secondary-fixed: '#b1f0ce'
  secondary-fixed-dim: '#95d4b3'
  on-secondary-fixed: '#002114'
  on-secondary-fixed-variant: '#0e5138'
  tertiary-fixed: '#ffdad8'
  tertiary-fixed-dim: '#f5b7b4'
  on-tertiary-fixed: '#331111'
  on-tertiary-fixed-variant: '#673a39'
  background: '#f9faf8'
  on-background: '#191c1b'
  surface-variant: '#e2e3e1'
typography:
  headline-xl:
    fontFamily: IBM Plex Sans
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: IBM Plex Sans
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 36px
    letterSpacing: -0.015em
  headline-md:
    fontFamily: IBM Plex Sans
    fontSize: 22px
    fontWeight: '600'
    lineHeight: 30px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: IBM Plex Sans
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 26px
    letterSpacing: -0.005em
  body-lg:
    fontFamily: IBM Plex Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: IBM Plex Sans
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 21px
  body-sm:
    fontFamily: IBM Plex Sans
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 18px
  label-md:
    fontFamily: IBM Plex Sans
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
  label-sm:
    fontFamily: IBM Plex Sans
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.01em
  caption:
    fontFamily: IBM Plex Sans
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 14px
    letterSpacing: 0.02em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-desktop: 1.5rem
  margin: 1rem
  margin-desktop: 2rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 0.75rem
  space-lg: 1rem
  space-xl: 1.25rem
  space-2xl: 1.5rem
  space-3xl: 2rem
  space-4xl: 3rem
---

## Brand & Style

This design system serves regulated financial organizations, commercial banks, insurance conglomerates, and fintech operators across the UEMOA, CEMAC, and French jurisdictions. The aesthetic philosophy is rooted in institutional authority, sovereign stability, and austere precision.

### Core Visual Principles
- **Institutional Gravitas:** Pure utilitarian clarity over decorative flair. The interface must communicate permanence, auditability, and regulatory conformity at all times.
- **Zero Distraction:** Absolutely no playful micro-illustrations, saturated drop shadows, or glassmorphic blurs. Every visual element exists to verify compliance, assess exposure, or track remediation workflows.
- **Linguistic & Regulatory Precision:** The system defaults to French formal syntax (BCEAO, COBAC, ACPR/AMF standards). Data representations, audit logs, and risk matrices must prioritize compact scanning and legal certainty.
- **High Legibility & Contrast:** WCAG AA/AAA compliance across all tabular screens, status states, and forms.

## Colors

The palette balances authoritative deep forest green with neutral slate and stone undertones to minimize eye fatigue during prolonged auditing sessions.

### Core Swatches
- **Primary Green:** `#1B4332` (Primary CTA, active navigation rail items, primary checkboxes)
- **Primary Dark (Hover/Active):** `#143326` (Pressed and active interaction states)
- **Secondary Green:** `#2D6A4F` (Secondary actions, active filter pills, segment controls)
- **Primary Tint:** `#E8F1EC` (Selected table row backgrounds, active state fills)
- **Canvas Neutral:** `#F7F8F6` (Root workspace background)
- **Surface Neutral:** `#FFFFFF` (Card modules, data tables, flyout panels, sheets)
- **Text Primary:** `#1A1F1C` (High-contrast headings, cell values, form input text)
- **Text Secondary:** `#5B6660` (Metadata, input labels, timestamps, breadcrumbs)
- **Border Neutral:** `#DDE3DF` (Consistent 1px architectural divider)

### Semantic System
- **Succès:** Text `#2E7D32`, Surface Tint `#EAF5EA`, Border `#BEE3C0`
- **Avertissement:** Text `#B7791F`, Surface Tint `#FEF6E7`, Border `#F6DCA6`
- **Danger / Erreur:** Text `#B42318`, Surface Tint `#FDF2F2`, Border `#FECDCA`
- **Information:** Text `#1D4E89`, Surface Tint `#EBF3FC`, Border `#BED6F6`

### Risk Matrix Heatmap Tokens (Matrice des Risques)
- **Faible:** Background `#CFE8D5`, Foreground `#18522A`
- **Modéré:** Background `#F3E3A0`, Foreground `#705106`
- **Élevé:** Background `#F2B880`, Foreground `#7E340D`
- **Critique:** Background `#B42318`, Foreground `#FFFFFF`

## Typography

Typography relies on IBM Plex Sans across all contexts. Its structured, mechanical humanist characteristics preserve clarity in dense regulatory matrices, governance org charts, and compliance frameworks.

### Numeric & Tabular Formats
All financial amounts (EUR, XOF, XAF), ratios, percentages, risk ratings, and reference IDs (`REF-8942-BCEAO`) must enforce `font-variant-numeric: tabular-nums` to guarantee vertical baseline alignment across dense data tables.

### French Regulatory Typography Conventions
- Honor formal French punctuation rules: use non-breaking spaces before colons, semicolons, and question marks (`Risque net : Faible`).
- Capitalize official entities and abbreviations cleanly (`Loi 2016-1691`, `COBAC R-2020/01`, `ACPR`).
- Display headings must remain restrained and legible; never use uppercase letter-spacing for standard body copy or titles.

## Layout & Spacing

The layout is grounded in a strict 8px rhythm (with a 4px sub-grid for badges, table padding, and compact density controls).

### Layout System
- **Desktop Application Workspace:** Fixed persistent vertical navigation rail (width 260px desktop, collapsed 72px) with a fluid data canvas spanning `12` columns. Maximum content container width of `1600px` for high-density tabular visibility.
- **Breakpoints:**
  - `Mobile / Compact`: `< 768px` (Fluid single-column reflow, stacked forms, horizontal table scroll with pinned ID column).
  - `Tablet / Medium`: `768px – 1024px` (6-column fluid grid, overlay navigation rail).
  - `Desktop / Expanded`: `> 1024px` (12-column grid, split panels, fixed multi-pane inspection sheets).
- **Component Insets:**
  - Compact tables: `8px` vertical cell padding, `12px` horizontal.
  - Standard cards and sheet panels: `20px` to `24px` internal padding.

## Elevation & Depth

This design system rejects synthetic floating layers. Depth is constructed almost entirely through solid 1px structural boundaries (`#DDE3DF`) and tonal contrast between `#F7F8F6` (canvas) and `#FFFFFF` (surfaces).

### Elevation Rules
- **Flat In-Page Containers:** Cards, data tables, audit panels, and toolbars have zero box-shadow. They rely exclusively on `border: 1px solid #DDE3DF`.
- **Transient Elements (Dropdowns, Context Menus, Tooltips):**
  - Border: `1px solid #DDE3DF`
  - Shadow: `0px 4px 12px rgba(27, 67, 50, 0.08)`
- **Modals & Slide-out Inspection Drawers:**
  - Backdrop: `rgba(26, 31, 28, 0.5)`
  - Container Border: `1px solid #DDE3DF`
  - Shadow: `0px 12px 32px rgba(20, 51, 38, 0.12)`

## Shapes

Shapes reflect precision and restraint. Geometries are squared off with minimal rounding to reinforce structural solidity.

### Corner Radius System
- **6px (`0.375rem`):** Buttons, text inputs, dropdown triggers, search bars, status badges, and risk chips.
- **8px (`0.5rem`):** Cards, panel containers, data table outer containers, modal dialog boxes, and slide-over drawers.
- **2px (`0.125rem`):** Checkbox square containers, progress bars, and risk matrix visual indicators.
- **Zero Full-Radius/Pills:** Pill shapes are prohibited to avoid a playful or consumer tone. Tags and chips must strictly maintain the standard 6px corner radius.

## Components

### Buttons (Boutons)
- **Primary:** Background `#1B4332`, Text `#FFFFFF`, Height `36px` (compact) or `40px` (standard), Border radius `6px`. Hover: `#143326`. Active: `#0E241B`.
- **Secondary / Outlined:** Background `#FFFFFF`, Border `1px solid #DDE3DF`, Text `#1A1F1C`. Hover: Background `#F7F8F6`, Border `#B5C0BA`.
- **Destructive:** Background `#B42318`, Text `#FFFFFF`. Hover: `#911C13`.
- **Focus Rings:** `outline: 2px solid #1B4332; outline-offset: 2px;` across all keyboard navigation states.

### Form Inputs & Selects (Champs de saisie & Menus déroulants)
- Surface `#FFFFFF`, Height `38px`, Border `1px solid #DDE3DF`, Radius `6px`, Text `#1A1F1C`, Typography `body-md` (`14px`).
- Placeholder text `#5B6660`.
- Focus state: Border `#1B4332`, Box-shadow `0 0 0 1px #1B4332`.
- Error state: Border `#B42318`, Error label text `#B42318` in `12px` medium.

### Data Tables (Tableaux de données réglementaires)
- **Header:** Background `#F7F8F6`, Text `#5B6660` uppercase tracking, Border bottom `1px solid #DDE3DF`, Height `40px`.
- **Rows:** Border bottom `1px solid #DDE3DF`, Height `48px`, Text `#1A1F1C`. Hover: `#FAFBF9`. Selected state: `#E8F1EC` with `2px solid #1B4332` on left edge.
- **Tabular Alignment:** Text left-aligned; numerical scores, currencies, dates, and risk scores right-aligned with tabular figures enabled.

### Badges & Risk Tags (Pastilles & Statuts de Risque)
- Height `24px`, Radius `6px`, Padding `2px 8px`, Font `12px` semibold.
- **Matrice des Risques:**
  - `Faible`: Bg `#CFE8D5`, Text `#18522A`
  - `Modéré`: Bg `#F3E3A0`, Text `#705106`
  - `Élevé`: Bg `#F2B880`, Text `#7E340D`
  - `Critique`: Bg `#B42318`, Text `#FFFFFF`

### Checkboxes & Radios
- Checkbox: 16px × 16px square, radius 2px, border `1.5px solid #5B6660`. When checked: Background `#1B4332`, Border `#1B4332`, checkmark icon `#FFFFFF`.
- Radio: 16px circular container, border `1.5px solid #5B6660`. Selected: Border `#1B4332`, inner circle `#1B4332` (8px).

### Cards & Audit Logs (Cartes & Panneaux d'audit)
- Background `#FFFFFF`, Border `1px solid #DDE3DF`, Radius `8px`, Padding `20px`.
- Section dividers within cards: `1px solid #DDE3DF`.
- Timestamp log styling: Monospaced reference ID and tabular date format (`YYYY-MM-DD HH:mm:ss UTC`).