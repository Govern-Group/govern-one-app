import Link from "next/link";
import { Icon, ToastButton } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { Cohorte, NiveauMaturite } from "@/types/partenaire";
import { getT } from "@/i18n/serveur";

const PASTILLE = "rounded-lg px-2 py-0.5 text-caption font-semibold";
const PASTILLE_OK = "bg-secondary-fixed text-on-secondary-fixed-variant";

/** Formate un nombre décimal à la française (2,6). */
const decimal = (n: number) => n.toLocaleString("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** Fil d'Ariane, titre de la cohorte et actions principales. */
export async function EnTeteCohorte({ cohorte }: { cohorte: Cohorte }) {
  const t = await getT();
  return (
    <div className="flex flex-col gap-space-md">
      <nav aria-label={t("Fil d'Ariane")} className="flex items-center gap-space-xs text-caption text-outline">
        <span>{t("Espace Partenaire")}</span>
        <Icon name="chevron_right" size="xs" />
        <Link href="/partenaire/cohortes" className="transition-colors hover:text-primary">
          {t("Cohortes")}
        </Link>
        <Icon name="chevron_right" size="xs" />
        <span className="font-semibold text-on-surface">{cohorte.nom}</span>
      </nav>
      <div className="flex flex-col justify-between gap-space-lg 2xl:flex-row 2xl:items-end">
        <div className="space-y-1">
          <div className="flex items-center gap-space-sm">
            <h1 className="text-headline-lg tracking-tight text-primary">{t(cohorte.titre)}</h1>
            <span className={cn(PASTILLE, PASTILLE_OK, "tracking-wide uppercase")}>{cohorte.statut}</span>
          </div>
          <p className="max-w-4xl text-body-md text-on-surface-variant">{t(cohorte.description)}</p>
        </div>
        <div className="flex flex-wrap items-center gap-space-sm self-start lg:self-end">
          <ToastButton
            toast={t("Export du rapport de cohorte lancé")}
            toastDescription={t("Le rapport PDF/XLSX sera disponible dans quelques instants.")}
            className="flex h-9 items-center gap-1.5 rounded-lg bg-surface-container-high px-space-md text-label-md text-on-surface transition-colors hover:bg-surface-container"
          >
            <Icon name="file_download" className="text-outline" />
            <span>{t("Exporter rapport (PDF/XLSX)")}</span>
          </ToastButton>
          <ToastButton
            toast={t("Opportunité enregistrée")}
            toastDescription={t("Le deal a été ajouté au pipeline de la cohorte.")}
            className="flex h-9 items-center gap-1.5 rounded-lg bg-surface-container-lowest px-space-md text-label-md text-on-surface transition-colors hover:bg-surface-container-low"
          >
            <Icon name="track_changes" className="text-secondary" />
            <span>{t("+ Enregistrer une opportunité")}</span>
          </ToastButton>
          <ToastButton
            toast={t("Invitation envoyée")}
            toastDescription={t("Le fondateur recevra un lien d'accès à la Startup Edition.")}
            className="flex h-9 items-center gap-1.5 rounded-lg bg-primary-container px-space-md text-label-md text-on-primary shadow-xs transition-colors hover:bg-primary"
          >
            <Icon name="person_add" />
            <span>{t("+ Inviter une startup")}</span>
          </ToastButton>
        </div>
      </div>
    </div>
  );
}

function CarteKpi({ titre, pastille, pastilleClasse = PASTILLE_OK, children }: { titre: string; pastille: string; pastilleClasse?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col justify-between rounded-xl bg-surface-container-lowest p-space-xl">
      <div className="mb-space-sm flex items-center justify-between">
        <span className="text-label-sm font-semibold tracking-wider text-outline uppercase">{titre}</span>
        <span className={cn(PASTILLE, pastilleClasse)}>{pastille}</span>
      </div>
      {children}
    </div>
  );
}

/** Quatre indicateurs de pilotage de la cohorte. */
export async function KpisCohorte({ cohorte }: { cohorte: Cohorte }) {
  const t = await getT();
  const { startupsActives, maturiteMoyenne, diagnostics, inactives } = cohorte.kpis;
  return (
    <div className="grid grid-cols-1 gap-space-xl md:grid-cols-2 xl:grid-cols-4">
      <CarteKpi titre={t("Startups Actives")} pastille={startupsActives.variation}>
        <div className="mb-space-xs flex items-baseline gap-space-xs">
          <span className="tabular text-headline-xl font-bold tracking-tight text-on-surface">{startupsActives.valeur}</span>
          <span className="text-body-sm text-outline">/ {startupsActives.selectionnees} sélectionnées</span>
        </div>
        <div className="flex items-center justify-between pt-space-xs text-caption text-outline">
          <span>{t("Sur {selectionnees} sélectionnées au programme", { selectionnees: startupsActives.selectionnees })}</span>
          <Icon name="domain" size="sm" className="text-secondary" />
        </div>
      </CarteKpi>
      <CarteKpi titre={t("Maturité Moyenne")} pastille={maturiteMoyenne.variation}>
        <div className="mb-space-xs flex items-baseline gap-space-xs">
          <span className="tabular text-headline-xl font-bold text-primary">{decimal(maturiteMoyenne.valeur)}</span>
          <span className="text-body-md text-outline">/ {maturiteMoyenne.max.toFixed(1)}</span>
        </div>
        <div className="space-y-1.5 pt-space-xs">
          <div className="h-2 w-full overflow-hidden rounded-full bg-surface-container-high">
            <div className="h-full bg-secondary-container transition-all" style={{ width: `${maturiteMoyenne.pourcentage}%` }} />
          </div>
          <div className="flex justify-between text-caption text-on-surface-variant">
            <span>{t("Actuel : {pourcentage}%", { pourcentage: maturiteMoyenne.pourcentage })}</span>
            <span className="font-semibold text-primary">{t("Objectif démo day : {objectif}", { objectif: maturiteMoyenne.objectif })}</span>
          </div>
        </div>
      </CarteKpi>
      <CarteKpi titre={t("Diagnostics Complétés")} pastille={diagnostics.etat}>
        <div className="mb-space-xs flex items-baseline gap-space-xs">
          <span className="tabular text-headline-xl font-bold text-on-surface">{diagnostics.pourcentage}&nbsp;%</span>
          <span className="tabular text-body-sm text-outline">{t("({valides}/{total} validés)", { valides: diagnostics.valides, total: diagnostics.total })}</span>
        </div>
        <div className="flex items-center justify-between pt-space-xs text-caption text-outline">
          <span>{t("Auto-diagnostic initial requis")}</span>
          <Icon name="verified_user" size="sm" className="text-secondary" />
        </div>
      </CarteKpi>
      <CarteKpi titre={t("Startups Inactives")} pastille="Alerte relance" pastilleClasse="bg-tertiary-container text-on-tertiary">
        <div className="mb-space-xs flex items-baseline gap-space-xs">
          <span className="tabular text-headline-xl font-bold text-tertiary-container">{inactives.valeur}</span>
          <span className="text-body-sm text-outline">{t("> {seuilJours} jours d'inactivité", { seuilJours: inactives.seuilJours })}</span>
        </div>
        <div className="flex items-center justify-between pt-space-xs">
          <ToastButton
            toast={t("Relance groupée envoyée")}
            toastDescription={t("{valeur} startups inactives depuis plus de {seuilJours} jours ont été relancées.", { valeur: inactives.valeur, seuilJours: inactives.seuilJours })}
            className="flex items-center gap-1 text-caption font-semibold text-secondary hover:underline"
          >
            <span>{t("Envoyer une relance groupée")}</span>
            <Icon name="arrow_forward" size="xs" />
          </ToastButton>
          <Icon name="history_toggle_off" size="sm" className="text-tertiary-container" />
        </div>
      </CarteKpi>
    </div>
  );
}

const TON_NIVEAU: Record<NiveauMaturite, string> = {
  1: "bg-outline-variant",
  2: "bg-secondary-fixed-dim",
  3: "bg-primary-container",
  4: "bg-secondary",
  5: "bg-surface-container-high",
};

/** Répartition des startups par niveau de maturité GRC. */
export async function DistributionMaturite({ cohorte }: { cohorte: Cohorte }) {
  const t = await getT();
  // Le niveau exigé par les VC (seuil cible) est mis en avant.
  const niveauCible = Math.round(cohorte.seuilCible);
  return (
    <div className="flex flex-col justify-between rounded-xl bg-surface-container-lowest p-space-xl lg:col-span-6">
      <div>
        <div className="mb-1 flex items-center justify-between">
          <h2 className="text-headline-sm text-primary">{t("Distribution des Niveaux de Maturité GRC")}</h2>
          <Icon name="bar_chart" size="lg" className="text-outline" />
        </div>
        <p className="mb-space-lg text-body-sm text-on-surface-variant">
          {t("Répartition des {valeur} startups sur l'échelle souveraine Govern One (Niveau 1 à 5).", { valeur: cohorte.kpis.startupsActives.valeur })}
        </p>
        <div className="space-y-space-md">
          {cohorte.repartition.map((r) => {
            const vide = r.nombre === 0;
            const cible = r.niveau === niveauCible;
            return (
              <div key={r.niveau} className="space-y-1">
                <div className="flex items-center justify-between text-label-sm">
                  <span className={cn("flex items-center gap-1.5", vide ? "font-medium text-on-surface-variant" : "font-semibold text-on-surface")}>
                    <span className={cn("h-2.5 w-2.5 rounded-full", TON_NIVEAU[r.niveau])} />
                    {t("Niveau {niveau} · {libelle}", { niveau: r.niveau, libelle: r.libelle })}
                  </span>
                  <span className={cn("tabular", cible ? "font-bold text-primary" : vide ? "text-outline" : "font-medium text-outline")}>
                    {r.nombre} {r.nombre > 1 ? "startups" : "startup"} ({r.pourcentage}%)
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-surface-container-high">
                  <div className={cn("h-full transition-all", vide ? "bg-outline-variant/30" : TON_NIVEAU[r.niveau])} style={{ width: `${r.pourcentage}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="mt-space-lg flex items-start gap-space-sm rounded-lg bg-surface-container-low p-space-sm">
        <Icon name="policy" size="lg" className="text-primary" />
        <div className="text-caption leading-snug text-on-surface-variant">
          <strong className="text-on-surface">{t("Benchmark Due Diligence VC :")}</strong> {t("Les comités d'investissement Série A exigent un")}{" "}
          <span className="font-semibold text-primary">{t("Niveau {niveauCible} minimum", { niveauCible })}</span> {t("sans non-conformité critique BCEAO/RGPD.")}
        </div>
      </div>
    </div>
  );
}

/** Courbe d'évolution de la maturité moyenne de la cohorte. */
export async function EvolutionMaturite({ cohorte }: { cohorte: Cohorte }) {
  const t = await getT();
  const { jalons, periode, acceleration } = cohorte.evolution;
  const [premier, ...suite] = jalons;
  const dernier = jalons[jalons.length - 1];
  // Courbe de la cohorte : arc lissé jusqu'à l'avant-dernier point, puis segment final.
  const avantDernier = jalons[jalons.length - 2];
  const courbe = `M ${premier.x} ${premier.y} C ${premier.x + 100} ${premier.y - 20}, ${avantDernier.x - 80} ${avantDernier.y + 20}, ${avantDernier.x + 20} ${avantDernier.y - 5} L ${dernier.x} ${dernier.y}`;
  return (
    <div className="flex flex-col justify-between rounded-xl bg-surface-container-lowest p-space-xl lg:col-span-6">
      <div>
        <div className="mb-1 flex items-center justify-between">
          <h2 className="text-headline-sm text-primary">{t("Évolution de la Maturité Moyenne ({periode})", { periode })}</h2>
          <Icon name="show_chart" size="lg" className="text-outline" />
        </div>
        <p className="mb-space-md text-body-sm text-on-surface-variant">{t("Trajectoire comparée aux standards de marché et au seuil Due Diligence Série A.")}</p>
        <div className="relative my-space-xs h-44 w-full">
          <svg
            className="h-full w-full overflow-visible"
            preserveAspectRatio="none"
            viewBox="0 0 500 160"
            role="img"
            aria-label={`Maturité moyenne : ${jalons.map((j) => `${j.mois} ${decimal(j.valeur)}`).join(", ")}`}
          >
            {[20, 65, 110].map((y) => (
              <line key={y} className="text-surface-container-high" stroke="currentColor" strokeDasharray="4 4" strokeWidth="1" x1="0" x2="500" y1={y} y2={y} />
            ))}
            <line className="text-surface-container-high" stroke="currentColor" strokeWidth="1.5" x1="0" x2="500" y1="150" y2="150" />
            <line className="text-error" stroke="currentColor" strokeDasharray="6 4" strokeWidth="1.5" x1="0" x2="500" y1="20" y2="20" />
            <text className="text-error" fill="currentColor" fontSize="9" fontWeight="600" textAnchor="end" x="495" y="15">
              {t("Seuil Cible VC ({v1})", { v1: cohorte.seuilCible.toFixed(1) })}
            </text>
            <path className="text-outline" d="M 30 115 Q 150 105, 270 95 T 480 85" fill="none" stroke="currentColor" strokeDasharray="4 4" strokeWidth="2" />
            <defs>
              <linearGradient id="gradientCohorte" x1="0%" x2="0%" y1="0%" y2="100%">
                <stop offset="0%" className="text-primary-container" stopColor="currentColor" stopOpacity="0.25" />
                <stop offset="100%" className="text-primary-container" stopColor="currentColor" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={`${courbe} L ${dernier.x} 150 L ${premier.x} 150 Z`} fill="url(#gradientCohorte)" />
            <path className="text-primary-container" d={courbe} fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="3.5" />
            {[premier, ...suite].map((j) => (
              <circle key={j.mois} cx={j.x} cy={j.y} r={j.actuel ? 5 : 4} strokeWidth="2" className={cn("stroke-surface-container-lowest", j.actuel ? "fill-secondary" : "fill-primary-container")} />
            ))}
          </svg>
        </div>
        <div className="grid grid-cols-4 gap-2 pt-space-xs text-center">
          {jalons.map((j) =>
            j.actuel ? (
              <div key={j.mois} className="rounded bg-secondary-fixed p-1 text-on-secondary-fixed-variant">
                <p className="text-caption font-bold">{j.mois}</p>
                <p className="tabular text-label-sm font-bold">
                  {decimal(j.valeur)} {t(j.libelle)}
                </p>
              </div>
            ) : (
              <div key={j.mois} className="rounded bg-surface-container-low p-1">
                <p className="text-caption text-outline">{j.mois}</p>
                <p className="tabular text-label-sm font-semibold text-on-surface">
                  {decimal(j.valeur)} {t(j.libelle)}
                </p>
              </div>
            ),
          )}
        </div>
      </div>
      <div className="flex items-center justify-between pt-space-md text-caption text-on-surface-variant">
        <div className="flex items-center gap-space-sm">
          <span className="flex items-center gap-1">
            <span className="h-0.5 w-3 bg-primary-container" />
            {t("Cohorte 2027")}
          </span>
          <span className="flex items-center gap-1">
            <span className="h-0.5 w-3 border-b border-dashed bg-outline" />
            {t("Cohorte N-1")}
          </span>
        </div>
        <span className="font-semibold text-secondary">{acceleration}</span>
      </div>
    </div>
  );
}

/** Rappel de la politique de souveraineté des données de cohorte. */
export async function PolitiqueSouverainete() {
  const t = await getT();
  return (
    <div className="flex items-start gap-space-md rounded-xl bg-surface-container-lowest p-space-xl">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary-fixed">
        <Icon name="verified" size="xl" className="text-secondary" />
      </div>
      <div className="space-y-1">
        <h3 className="text-label-md font-semibold text-primary">{t("Politique de souveraineté des données de cohorte")}</h3>
        <p className="text-body-sm leading-relaxed text-on-surface-variant">
          {t(
            "Conformément à la charte de confidentialité Govern One et aux réglementations sur la protection des données applicables dans les zones UEMOA et CEMAC, les startups accompagnées conservent la pleine propriété de leurs preuves et livrables de conformité. Lorsque le badge",
          )}{" "}
          <span className="inline-flex items-center gap-0.5 rounded bg-surface-container-high px-1.5 py-0.5 text-mini font-semibold text-on-surface">
            <Icon name="lock" size="2xs" />
            {t("Agrégé seulement")}
          </span>{" "}
          {t(
            "est actif, les indicateurs sont consolidés de manière anonyme dans les métriques globales du hub ; les détails nominatifs, statuts d'audits et rapports d'avancement ne sont consultables par l'équipe d'incubation qu'après accord formel du fondateur.",
          )}
        </p>
      </div>
    </div>
  );
}
