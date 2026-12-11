import Link from "next/link";
import { Badge, Heatmap, Icon, KpiCard, ProgressBar, ToastButton, type HeatmapCell } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { Action, StatutAction } from "@/types/actions";
import type { AlerteReglementaire, ConformitePack, KpisCockpit, MatriceResiduelle, SupervisionFiliale, TonCellule } from "@/types/tableau-de-bord";
import { getT } from "@/i18n/serveur";

const PASTILLE = "rounded px-2 py-0.5 text-tiny font-bold tracking-wider uppercase";

/** Quatre indicateurs clés du cockpit. */
export async function KpisCockpitSection({ kpis }: { kpis: KpisCockpit }) {
  const trad = await getT();
  const { tauxConformite: t, risquesCritiques: r, actionsEnRetard: a, controlesEfficaces: c } = kpis;
  const pied = (gauche: string, pastille: string, ton: string) => (
    <div className="flex items-center justify-between text-body-sm">
      <span className="text-mini text-on-surface-variant">{gauche}</span>
      <span className={cn(PASTILLE, ton)}>{pastille}</span>
    </div>
  );
  return (
    <section className="grid grid-cols-1 gap-space-xl md:grid-cols-2 lg:grid-cols-4">
      <KpiCard
        label={trad("Taux de conformité globale")}
        icon="verified_user"
        value={`${t.valeur}%`}
        suffix={
          <span className="inline-flex items-center text-body-sm font-medium text-secondary">
            <Icon name="arrow_upward" size="sm" />+{t.variation} pts
          </span>
        }
      >
        <ProgressBar value={t.valeur} className="mb-space-sm" />
        {pied(trad("vs {precedent}% au T4 2024", { precedent: t.precedent }), trad("En progression conforme"), "bg-secondary-fixed text-on-secondary-fixed-variant")}
      </KpiCard>
      <KpiCard
        label={trad("Risques critiques résiduels")}
        icon="crisis_alert"
        iconClassName="text-error"
        value={r.valeur}
        valueClassName="text-error"
        suffix={<span className="text-body-sm font-medium text-on-surface-variant">{trad("sur {total} cartographiés", { total: r.total })}</span>}
      >
        <div className="mb-space-sm flex items-center gap-1.5">
          <ProgressBar value={75} barClassName="bg-error" className="flex-1" />
          <span className="font-mono text-mini font-medium text-on-surface-variant">{trad("Seuil max : {seuilMax}", { seuilMax: r.seuilMax })}</span>
        </div>
        {pied(trad("Tendance : {tendance}", { tendance: r.tendance }), trad("Dépassement de seuil"), "bg-error-container text-on-error-container")}
      </KpiCard>
      <KpiCard
        label={trad("Actions en retard")}
        icon="pending_actions"
        iconClassName="text-tertiary-container"
        value={a.valeur}
        valueClassName="text-on-surface"
        suffix={<span className="text-body-sm font-medium text-error">{trad("dont {directesBceao} directes BCEAO", { directesBceao: a.directesBceao })}</span>}
      >
        <div className="mb-space-sm flex items-center justify-between rounded-lg bg-error-container/40 px-2 py-1.5">
          <span className="flex items-center gap-1 text-mini font-semibold text-error">
            <Icon name="warning" size="xs" />
            {trad("Délai moyen remédiation")}
          </span>
          <span className="font-mono text-body-sm font-bold text-on-error-container tabular">{a.delaiMoyenJours} jours</span>
        </div>
        {pied(trad("Total encours : {encours}", { encours: a.encours }), trad("Plan d'alerte activé"), "bg-tertiary-fixed text-on-tertiary-fixed")}
      </KpiCard>
      <KpiCard
        label={trad("Contrôles efficaces")}
        icon="fact_check"
        value={`${c.valeur}%`}
        valueClassName="text-primary-container"
        suffix={
          <span className="text-body-sm font-medium text-on-surface-variant tabular">
            {c.efficaces} / {c.testes} testés
          </span>
        }
      >
        <ProgressBar value={c.valeur} barClassName="bg-secondary" className="mb-space-sm" />
        {pied(trad("Échantillon COSO audit Q1"), trad("COSO / Bâle Conforme"), "bg-secondary-fixed text-on-secondary-fixed-variant")}
      </KpiCard>
    </section>
  );
}

const CODE_TONS: Record<ConformitePack["codeTon"], string> = {
  primary: "bg-primary-container text-on-primary",
  tertiary: "bg-tertiary-container text-on-primary",
  neutral: "bg-surface-container-highest text-on-surface",
  muted: "bg-surface-dim text-on-surface-variant",
};
const BARRES: Record<ConformitePack["ton"], { barre: string; texte: string }> = {
  primary: { barre: "bg-primary-container", texte: "text-primary-container" },
  "secondary-alt": { barre: "bg-secondary", texte: "text-on-secondary-container" },
  secondary: { barre: "bg-secondary", texte: "text-secondary" },
  outline: { barre: "bg-outline", texte: "text-on-surface-variant" },
};
const NOTES: Record<ConformitePack["noteTon"], string> = {
  secondary: "text-secondary font-semibold",
  neutral: "text-on-surface-variant font-medium",
  strong: "text-on-surface font-semibold",
  tertiary: "text-on-tertiary-fixed-variant font-bold",
};

/** Conformité par pack réglementaire & directives. */
export async function ConformitePacks({ packs, total }: { packs: ConformitePack[]; total: number }) {
  const trad = await getT();
  return (
    <section className="rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
      <div className="mb-space-md flex items-center justify-between pb-space-md">
        <div className="flex items-center gap-space-sm">
          <Icon name="policy" size="xl" className="text-primary-container" />
          <h2 className="text-headline-sm text-primary">{trad("Conformité par pack réglementaire & directives")}</h2>
        </div>
        <Link href="/packs" className="flex items-center gap-1 text-body-sm font-semibold text-secondary transition-colors hover:text-primary">
          <span>{trad("Tous les {total} packs", { total })}</span>
          <Icon name="chevron_right" size="sm" />
        </Link>
      </div>
      <div className="space-y-space-lg">
        {packs.map((p) => (
          <div key={p.packId} className="rounded-xl bg-surface-container-low p-space-md">
            <div className="mb-2 flex flex-col justify-between gap-1 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2">
                <span className={cn("rounded px-1.5 py-0.5 font-mono text-mini font-bold", CODE_TONS[p.codeTon])}>{p.code}</span>
                <span className="text-body-md font-semibold text-on-surface">{trad(p.titre)}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-body-sm font-medium text-on-surface-variant tabular">
                  {p.obligationsConformes} / {p.obligationsTotal} obligations
                </span>
                <span className={cn("font-mono text-body-md font-bold tabular", BARRES[p.ton].texte)}>{p.pourcentage}%</span>
              </div>
            </div>
            <ProgressBar value={p.pourcentage} size="lg" barClassName={BARRES[p.ton].barre} />
            <div className="mt-2 flex items-center justify-between text-mini text-on-surface-variant">
              {p.alerte ? (
                <span className="flex items-center gap-1 font-semibold text-error">
                  <Icon name="report" size="xs" />
                  {p.alerte}
                </span>
              ) : (
                <span>{p.perimetre}</span>
              )}
              <span className={NOTES[p.noteTon]}>{p.notePrefixe ? `${p.notePrefixe} ${p.note}` : p.note}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

const TONS_CELLULE: Record<TonCellule, string> = {
  "gris-50": "bg-surface-container-low hover:bg-surface-container text-on-surface",
  gris: "bg-surface-container hover:bg-surface-container-high text-on-surface",
  "gris-150": "bg-surface-container-high hover:bg-surface-container-highest text-on-surface",
  "vert-40": "bg-secondary-fixed/40 hover:bg-secondary-fixed text-primary",
  "vert-50": "bg-secondary-fixed/50 hover:bg-secondary-fixed text-primary",
  "vert-60": "bg-secondary-fixed/60 hover:bg-secondary-fixed text-primary",
  vert: "bg-secondary-fixed text-primary",
  "rose-40": "bg-tertiary-fixed-dim/40 hover:bg-tertiary-fixed-dim text-tertiary",
  "rose-60": "bg-tertiary-fixed-dim/60 hover:bg-tertiary-fixed-dim text-tertiary",
  "rose-70": "bg-tertiary-fixed-dim/70 hover:bg-tertiary-fixed text-tertiary",
  rose: "bg-tertiary-fixed-dim hover:bg-tertiary-fixed text-tertiary",
  "rouge-80": "bg-error/80 hover:bg-error text-on-error",
  "rouge-85": "bg-error/85 hover:bg-error text-on-error shadow-xs",
  rouge: "bg-error hover:bg-on-error-container text-on-error",
  brun: "bg-tertiary-container hover:bg-tertiary text-on-tertiary",
};
const GRAISSES = { normal: "font-normal", medium: "font-medium", bold: "font-bold" } as const;

/** Matrice thermique des risques résiduels (5 × 5) et légende de criticité. */
/** Mode API : axes de la méthode en vigueur, sous-titre et appétit au risque réels (sans export de démonstration). */
export type ContexteMatrice = { axes?: { probabilite: string[]; impact: string[] }; sousTitre: string; appetence: string };

export async function MatriceThermique({ matrice, contexte }: { matrice: MatriceResiduelle; contexte?: ContexteMatrice }) {
  const trad = await getT();
  const probabilites = contexte?.axes ? contexte.axes.probabilite.map((l, k) => `${k + 1}. ${l}`).reverse() : ["5. Quotidien", "4. Fréquent", "3. Possible", "2. Rare", "1. Improbable"];
  const impacts = contexte?.axes ? contexte.axes.impact.map((l, k) => `${k + 1} - ${l}`) : ["1 - Négligeable", "2 - Faible", "3 - Modéré", "4 - Majeur", "5 - Critique"];
  const cellules: HeatmapCell[][] = matrice.lignes.map((ligne, i) =>
    ligne.map((c, j) => ({
      count: c.nombre,
      niveau: "faible",
      marker: c.marqueur === "point" ? "dot" : c.marqueur === "alerte" ? "ping" : undefined,
      title: trad("P{v1} x I{v2} : {nombre} risque{v4}", { v1: 5 - i, v2: j + 1, nombre: c.nombre, v4: c.nombre > 1 ? "s" : "" }),
      className: cn(TONS_CELLULE[c.ton], GRAISSES[c.graisse ?? "medium"], c.marqueur === "alerte" && "shadow-xs ring-2 ring-error"),
    })),
  );
  const { repartition: r, seuilAppetence: s } = matrice;
  const legende = [
    { libelle: trad("Négligeable"), valeur: r.negligeable, carre: "bg-surface-container-high", texte: "text-on-surface-variant", ligne: "font-medium" },
    { libelle: trad("Modéré"), valeur: r.modere, carre: "bg-secondary-fixed", texte: "text-primary", ligne: "font-medium" },
    { libelle: trad("Élevé"), valeur: r.eleve, carre: "bg-tertiary-fixed-dim", texte: "text-tertiary", ligne: "font-medium" },
    { libelle: trad("Critique"), valeur: r.critique, carre: "bg-error", texte: "text-error", ligne: "font-bold text-error" },
  ];
  return (
    <section className="rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
      <div className="mb-space-md flex flex-col justify-between gap-2 pb-space-md sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-space-sm">
            <Icon name="grid_view" size="xl" className="text-primary-container" />
            <h2 className="text-headline-sm text-primary">{trad("Matrice Thermique des Risques Résiduels (5 × 5)")}</h2>
          </div>
          <p className="mt-0.5 text-caption text-on-surface-variant">
            {contexte?.sousTitre ?? trad("{totalRisques} risques résiduels positionnés après déduction des contrôles effectifs", { totalRisques: matrice.totalRisques })}
          </p>
        </div>
        <Link
          href="/risques"
          className="flex items-center gap-1.5 rounded-lg bg-surface-container-high px-space-md py-1 text-body-sm font-medium text-on-surface transition-colors hover:bg-surface-dim"
        >
          <Icon name="filter_alt" size="sm" />
          <span>{trad("Filtrer le registre")}</span>
        </Link>
      </div>
      <div className="flex flex-col items-stretch gap-space-xl lg:flex-row">
        <Heatmap
          className="flex-1"
          cells={cellules}
          rowAxisLabel={trad("Probabilité")}
          rowLabels={probabilites}
          colLabels={impacts}
          colAxisLabel={
            <span className="flex items-center gap-1">
              <span>{trad("Impact Financier & Réglementaire (1 à 5)")}</span>
              <Icon name="arrow_forward" size="xs" />
            </span>
          }
        />
        <div className="flex w-full shrink-0 flex-col justify-between rounded-xl bg-surface-container-low p-space-md lg:w-56">
          <div>
            <span className="mb-space-sm block text-caption font-bold tracking-wider text-on-surface-variant uppercase">{trad("Niveaux de Criticité")}</span>
            <div className="space-y-2 text-body-sm">
              {legende.map((l) => (
                <div key={l.libelle} className="flex items-center justify-between">
                  <span className={cn("flex items-center gap-1.5", l.ligne)}>
                    <span className={cn("h-3 w-3 rounded", l.carre)} />
                    {trad(l.libelle)}
                  </span>
                  <span className={cn("font-mono font-bold tabular", l.texte)}>{l.valeur}</span>
                </div>
              ))}
            </div>
            {contexte ? (
              <div className="mt-space-lg rounded-lg bg-surface-container-lowest p-2.5">
                <div className="mb-1 flex items-center gap-1.5 text-on-tertiary-fixed-variant">
                  <Icon name="show_chart" size="sm" />
                  <span className="text-mini font-bold tracking-tight uppercase">{trad("Appétit au risque")}</span>
                </div>
                <p className="text-mini leading-tight text-on-surface-variant">{contexte.appetence}</p>
              </div>
            ) : (
              <div className="mt-space-lg rounded-lg bg-surface-container-lowest p-2.5">
                <div className="mb-1 flex items-center gap-1.5 text-on-tertiary-fixed-variant">
                  <Icon name="show_chart" size="sm" />
                  <span className="text-mini font-bold tracking-tight uppercase">{trad("Seuil d'Appétence CA")}</span>
                </div>
                <p className="text-mini leading-tight text-on-surface-variant">
                  {trad("Limite tolérée :")} <strong className="text-on-surface">{trad("Score ≤ {scoreMax}", { scoreMax: s.scoreMax })}</strong>{" "}
                  {trad("(zone rouge plafonnée à {zoneRougeMax} risques max).", { zoneRougeMax: s.zoneRougeMax })}
                </p>
                <div className="mt-2 flex items-center gap-1 font-mono text-tiny font-bold text-error">
                  <span className="h-1.5 w-1.5 rounded-full bg-error" />
                  {trad("Écart constaté : +{ecart} risques", { ecart: s.ecart })}
                </div>
              </div>
            )}
          </div>
          {contexte ? (
            <Link
              href="/risques/cartographie"
              className="mt-space-md w-full rounded bg-surface-container-highest px-space-sm py-1.5 text-center text-caption font-semibold tracking-wider text-on-surface uppercase transition-colors hover:bg-surface-dim"
            >
              {trad("Ouvrir la cartographie")}
            </Link>
          ) : (
            <ToastButton
              toast={trad("Matrice exportée")}
              toastDescription={trad("Export PDF/XBRL horodaté de la matrice résiduelle.")}
              className="mt-space-md w-full rounded bg-surface-container-highest px-space-sm py-1.5 text-center text-caption font-semibold tracking-wider text-on-surface uppercase transition-colors hover:bg-surface-dim"
            >
              {trad("Exporter la matrice (PDF/XBRL)")}
            </ToastButton>
          )}
        </div>
      </div>
    </section>
  );
}

/** Veille & alertes des régulateurs. */
export async function VeilleReglementaire({ alertes }: { alertes: AlerteReglementaire[] }) {
  const trad = await getT();
  return (
    <section className="rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
      <div className="mb-space-md flex items-center justify-between pb-space-md">
        <div className="flex items-center gap-space-sm">
          <Icon name="feed" size="xl" className="text-primary-container" />
          <h2 className="text-headline-sm text-primary">{trad("Veille & Alertes Régulateurs")}</h2>
        </div>
        <Badge tone="secondary" size="xs" mono className="font-bold">
          {trad("LIVE UMOA")}
        </Badge>
      </div>
      <div className="space-y-space-md">
        {alertes.map((a) => (
          <article key={a.id} className="rounded-xl bg-surface-container-low p-space-md">
            <div className={cn("flex items-center justify-between gap-2", a.dateEffet ? "mb-2" : "mb-1")}>
              <span
                className={cn(
                  "rounded py-0.5 text-tiny font-bold tracking-wider uppercase",
                  a.etiquetteTon === "primary" ? "bg-primary-container px-2 text-on-primary" : "bg-surface-container-highest px-1.5 text-on-surface",
                )}
              >
                {trad(a.etiquette)}
              </span>
              <span className="font-mono text-mini text-on-surface-variant">{a.date}</span>
            </div>
            <h3 className="mb-1 text-body-md font-bold text-on-surface">{trad(a.titre)}</h3>
            <p className={cn("text-body-sm text-on-surface-variant", a.dateEffet && "mb-2")}>{a.resume}</p>
            {a.dateEffet && (
              <>
                <div className="mb-space-md space-y-1 rounded-lg bg-surface-container-lowest p-space-sm">
                  <div className="flex items-center justify-between text-mini">
                    <span className="text-on-surface-variant">{trad("Date d'effet impérative :")}</span>
                    <span className="font-mono font-bold text-on-surface">{a.dateEffet}</span>
                  </div>
                  <div className="flex items-center justify-between text-mini">
                    <span className="text-on-surface-variant">{trad("Impact direct groupe :")}</span>
                    <span className="font-semibold text-error">{a.impact}</span>
                  </div>
                </div>
                <Link
                  href="/plan-conformite"
                  className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-primary-container text-body-sm font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary"
                >
                  <Icon name="rule" size="sm" />
                  <span>{trad("Analyser l'impact réglementaire")}</span>
                </Link>
              </>
            )}
            {a.alignement && (
              <div className="mt-2 flex items-center justify-between">
                <span className="text-mini font-semibold text-secondary">{a.alignement}</span>
                <Link href="/packs" className="flex items-center text-body-sm font-semibold text-primary hover:underline">
                  <span>{trad("Détails")}</span>
                  <Icon name="open_in_new" size="xs" className="ml-0.5" />
                </Link>
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}

/** Contact du correspondant régulateur. */
export async function CorrespondantRegulateur() {
  const trad = await getT();
  return (
    <section className="flex items-center justify-between rounded-xl bg-surface-container-low p-space-md text-body-sm">
      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-container-highest text-primary-container">
          <Icon name="support_agent" />
        </div>
        <div>
          <div className="font-semibold text-on-surface">{trad("Correspondant BCEAO dédié")}</div>
          <div className="text-caption text-on-surface-variant">{trad("Direction du Contrôle Bancaire (Dakar)")}</div>
        </div>
      </div>
      <ToastButton
        toast={trad("Messagerie sécurisée ouverte")}
        toastTone="info"
        title={trad("Messagerie sécurisée régulateur")}
        aria-label={trad("Messagerie sécurisée régulateur")}
        className="rounded-lg bg-surface-container-highest p-1.5 text-on-surface transition-colors hover:bg-surface-dim"
      >
        <Icon name="lock" />
      </ToastButton>
    </section>
  );
}

const STATUTS: Record<StatutAction, { pastille: string; icone: string }> = {
  "en-retard": { pastille: "font-bold bg-error-container text-on-error-container", icone: "text-error" },
  urgent: { pastille: "font-bold bg-tertiary-fixed text-on-tertiary-fixed", icone: "text-tertiary-container" },
  planifie: { pastille: "font-medium bg-surface-container-highest text-on-surface", icone: "text-secondary" },
  "en-cours": { pastille: "font-medium bg-secondary-fixed text-on-secondary-fixed-variant", icone: "text-secondary" },
  "a-lancer": { pastille: "font-medium bg-surface-container-highest text-on-surface-variant", icone: "text-on-surface-variant" },
  termine: { pastille: "font-medium bg-success-tint text-success", icone: "text-success" },
};

/** Mes actions prioritaires sous gouvernance. */
export async function ActionsPrioritaires({ actions, total }: { actions: Action[]; total: number }) {
  const trad = await getT();
  return (
    <section className="flex flex-col justify-between rounded-xl bg-surface-container-lowest p-space-xl shadow-xs lg:col-span-6">
      <div>
        <div className="mb-space-md flex items-center justify-between pb-space-md">
          <div className="flex items-center gap-space-sm">
            <Icon name="assignment_turned_in" size="xl" className="text-primary-container" />
            <h2 className="text-headline-sm text-primary">{trad("Mes actions prioritaires sous gouvernance")}</h2>
          </div>
          <span className="font-mono text-caption text-on-surface-variant">{trad("{length} en instance", { length: actions.length })}</span>
        </div>
        <div className="space-y-space-sm">
          {actions.map((a) => (
            <div key={a.id} className="flex flex-col justify-between gap-2 rounded-xl bg-surface-container-low p-space-md transition-colors hover:bg-surface-container sm:flex-row sm:items-center">
              <div className="flex min-w-0 items-start gap-2.5">
                <Icon name={a.icone} className={cn("mt-0.5 shrink-0", STATUTS[a.statut].icone)} />
                <div className="min-w-0">
                  <h3 className="truncate text-body-sm font-semibold text-on-surface">
                    <Link href="/actions" className="hover:underline">
                      {trad(a.titre)}
                    </Link>
                  </h3>
                  <div className="mt-0.5 flex items-center gap-2 text-mini text-on-surface-variant">
                    <span>
                      {trad("Assigné :")} <strong className="text-on-surface">{a.assigne}</strong>
                    </span>
                    <span>•</span>
                    <span>{trad("Échéance : {echeance}", { echeance: a.echeance })}</span>
                  </div>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <span className={cn("rounded px-2 py-0.5 text-mini", STATUTS[a.statut].pastille)}>{trad(a.statutLibelle)}</span>
                <button type="button" aria-label={trad("Plus d'actions")} className="rounded p-1 text-on-surface-variant hover:text-on-surface">
                  <Icon name="more_vert" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-space-sm flex items-center justify-between pt-space-md">
        <Link href="/actions" className="flex items-center gap-1 text-body-sm font-semibold text-primary hover:underline">
          <span>{trad("Consulter les {total} actions du plan", { total })}</span>
          <Icon name="arrow_forward" size="sm" />
        </Link>
        <Link
          href="/actions"
          className="flex h-8 items-center rounded-lg bg-surface-container-high px-3 text-caption font-semibold tracking-wider text-on-surface uppercase transition-colors hover:bg-surface-dim"
        >
          {trad("+ Nouvelle action")}
        </Link>
      </div>
    </section>
  );
}

/** Supervision prudentielle multi-filiales. */
export async function SupervisionFiliales({ filiales }: { filiales: SupervisionFiliale[] }) {
  const trad = await getT();
  return (
    <section className="flex flex-col justify-between rounded-xl bg-surface-container-lowest p-space-xl shadow-xs lg:col-span-6">
      <div>
        <div className="mb-space-md flex items-center justify-between pb-space-md">
          <div className="flex items-center gap-space-sm">
            <Icon name="corporate_fare" size="xl" className="text-primary-container" />
            <h2 className="text-headline-sm text-primary">{trad("Supervision prudentielle multi-filiales")}</h2>
          </div>
          <span className="rounded bg-surface-container-high px-2 py-0.5 text-mini font-bold text-on-surface">{trad("Périmètre Groupe ({length} Entités)", { length: filiales.length })}</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-body-sm">
            <thead>
              <tr className="bg-surface-container-low text-mini tracking-wider text-on-surface-variant uppercase">
                <th className="rounded-l-lg px-space-md py-2.5 font-semibold">{trad("Filiale / Entité")}</th>
                <th className="px-space-sm py-2.5 font-semibold">{trad("Juridiction")}</th>
                <th className="px-space-sm py-2.5 text-right font-semibold">{trad("Conformité")}</th>
                <th className="px-space-sm py-2.5 text-right font-semibold">{trad("R. Critiques")}</th>
                <th className="px-space-sm py-2.5 text-right font-semibold">{trad("Retards")}</th>
                <th className="rounded-r-lg px-space-md py-2.5 text-right font-semibold">{trad("Statut")}</th>
              </tr>
            </thead>
            <tbody>
              {filiales.map((f) => {
                const surveillance = f.statut === "Surveillance";
                return (
                  <tr key={f.filialeId} className={cn("transition-colors hover:bg-surface-container-low/70", surveillance && "bg-error-container/20")}>
                    <td className="px-space-md py-3 font-semibold text-on-surface">
                      <div className="flex flex-col">
                        <span className="leading-tight">{trad(f.libelle)}</span>
                        <span className={cn("text-mini font-normal", f.sousTitreAlerte ? "text-error" : "text-on-surface-variant")}>{trad(f.sousTitre)}</span>
                      </div>
                    </td>
                    <td className="px-space-sm py-3 font-mono text-body-sm text-on-surface-variant">{f.juridiction}</td>
                    <td className={cn("px-space-sm py-3 text-right font-mono font-bold tabular", surveillance ? "text-on-tertiary-fixed-variant" : "text-primary")}>{f.conformite}%</td>
                    <td
                      className={cn(
                        "px-space-sm py-3 text-right font-mono tabular",
                        surveillance ? "font-bold text-error" : f.critiquesAlerte ? "font-semibold text-error" : "font-medium text-on-surface-variant",
                      )}
                    >
                      {f.critiques}
                    </td>
                    <td className={cn("px-space-sm py-3 text-right font-mono tabular", surveillance ? "font-bold text-error" : "text-on-surface")}>{f.retards}</td>
                    <td className="px-space-md py-3 text-right">
                      <span className={cn("rounded px-2 py-0.5 text-mini font-bold", surveillance ? "bg-tertiary-fixed text-on-tertiary-fixed" : "bg-secondary-fixed text-on-secondary-fixed-variant")}>
                        {f.statut}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      <div className="mt-space-sm flex items-center justify-between pt-space-md">
        <span className="text-mini text-on-surface-variant">{trad("Pondération consolidée selon méthode Bâle III / Ratio CET1")}</span>
        <ToastButton
          toast={trad("Vue consolidée activée")}
          toastTone="info"
          className="flex h-8 items-center gap-1 rounded-lg bg-surface-container-high px-3 text-caption font-semibold tracking-wider text-on-surface uppercase transition-colors hover:bg-surface-dim"
        >
          <Icon name="sync_alt" size="sm" />
          <span>{trad("Basculer vue consolidée")}</span>
        </ToastButton>
      </div>
    </section>
  );
}
