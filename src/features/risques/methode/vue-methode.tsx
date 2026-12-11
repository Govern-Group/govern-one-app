import { Badge, type BadgeTone } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { DimensionImpact, MethodeEntite, NiveauMethode, StatutVersionMethode, VersionMethode } from "@/types/risques-methode";
import { ApprobationMethode } from "./approbation";
import { EditeurMethode, RefusMethode } from "./editeur-methode";
import { ChoixEntiteMethode, CriteresDimensions, PanneauEntiteMethode, SousOngletsMethode } from "./navigation-methode";
import { getT } from "@/i18n/serveur";

export const NIVEAU_METHODE: Record<NiveauMethode, { libelle: string; ton: BadgeTone; case: string }> = {
  low: { libelle: "Faible", ton: "faible", case: "bg-secondary-container/60 text-on-secondary-container" },
  moderate: { libelle: "Modéré", ton: "modere", case: "bg-warning-tint text-on-surface" },
  high: { libelle: "Élevé", ton: "eleve", case: "bg-tertiary-fixed text-on-surface" },
  critical: { libelle: "Critique", ton: "critique", case: "bg-error text-on-error" },
};

const STATUT: Record<StatutVersionMethode, { libelle: string; ton: BadgeTone }> = {
  draft: { libelle: "Brouillon", ton: "muted" },
  "awaiting-approval": { libelle: "En attente d’approbation", ton: "warning" },
  scheduled: { libelle: "Approuvée, effet à venir", ton: "primary-soft" },
  active: { libelle: "En vigueur", ton: "success" },
  superseded: { libelle: "Remplacée", ton: "muted" },
  rejected: { libelle: "Refusée", ton: "danger" },
};

const DIMENSIONS: Record<DimensionImpact, string> = {
  financial: "Financier",
  operational: "Opérationnel",
  regulatory: "Réglementaire",
  reputational: "Réputation",
  human: "Humain",
  continuity: "Continuité",
};

const SCORE_NIVEAU: Record<NiveauMethode, string> = {
  low: "bg-risk-faible text-risk-faible-fg",
  moderate: "bg-risk-modere text-risk-modere-fg",
  high: "bg-risk-eleve text-risk-eleve-fg",
  critical: "bg-risk-critique text-risk-critique-fg",
};
const COULEUR_ECHELON = [
  "bg-risk-faible text-risk-faible-fg",
  "bg-risk-faible text-risk-faible-fg",
  "bg-risk-modere text-risk-modere-fg",
  "bg-risk-eleve text-risk-eleve-fg",
  "bg-risk-critique text-risk-critique-fg",
];

/** Matrice probabilité × impact (probabilité la plus forte en haut), avec le score de chaque case. */
export async function MatriceMethode({ version }: { version: VersionMethode }) {
  const t = await getT();
  const lignes = version.probabilite.map((_, p) => p).reverse();
  const repartition = (["critical", "high", "moderate", "low"] as NiveauMethode[]).map((n) => ({ n, total: version.matrice.flat().filter((x) => x === n).length }));
  return (
    <div className="grid grid-cols-1 items-start gap-space-xl xl:grid-cols-[minmax(0,1fr)_14rem]">
      <div className="overflow-x-auto">
        <table className="w-full border-separate border-spacing-1 text-center">
          <thead>
            <tr>
              <th scope="col" className="w-32">
                <span className="sr-only">{t("Probabilité et impact")}</span>
              </th>
              {version.impact.map((e, i) => (
                <th key={i} scope="col" className="px-1 pb-1 font-normal" title={e.definition}>
                  <span className="block text-caption font-bold text-ink tabular">{i + 1}</span>
                  <span className="block text-mini text-outline">{t(e.libelle)}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {lignes.map((p) => (
              <tr key={p}>
                <th scope="row" className="pr-space-sm text-left text-caption font-normal whitespace-nowrap" title={version.probabilite[p]?.definition}>
                  <span className="font-bold text-ink tabular">{p + 1}</span> <span className="text-on-surface-variant">{t(version.probabilite[p]?.libelle)}</span>
                </th>
                {version.impact.map((_, i) => {
                  const niveau = version.matrice[p]?.[i];
                  return (
                    <td key={i} className={cn("h-12 min-w-16 rounded-lg text-caption font-semibold", niveau ? SCORE_NIVEAU[niveau] : "bg-surface-container text-outline")}>
                      <span className="block">{niveau ? t(NIVEAU_METHODE[niveau].libelle) : "–"}</span>
                      <span className="block text-mini font-medium opacity-80 tabular">{(p + 1) * (i + 1)}</span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-space-sm text-caption text-on-surface-variant">{t("Probabilité en ligne, impact en colonne. Le score est le produit des deux.")}</p>
      </div>
      <div className="flex flex-col gap-space-sm">
        <span className="text-mini font-semibold tracking-wide text-outline uppercase">{t("Répartition des {n} cases", { n: version.matrice.flat().length })}</span>
        <ul className="flex flex-col gap-space-sm">
          {repartition.map(({ n, total }) => (
            <li key={n} className="flex items-center gap-space-sm text-body-sm">
              <span aria-hidden className={cn("h-3 w-3 rounded", SCORE_NIVEAU[n])} />
              <span className="flex-1 text-ink">{t(NIVEAU_METHODE[n].libelle)}</span>
              <span className="font-semibold tabular">{total}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

async function Echelles({ version }: { version: VersionMethode }) {
  const t = await getT();
  return (
    <div className="grid grid-cols-1 gap-space-xl lg:grid-cols-2">
      {(
        [
          ["Probabilité", version.probabilite],
          ["Impact", version.impact],
        ] as const
      ).map(([titre, echelons]) => (
        <div key={titre}>
          <h3 className="mb-space-xs text-body-md font-semibold text-ink">{t(titre)}</h3>
          <ol>
            {echelons.map((e, i) => (
              <li key={i} className="flex gap-space-sm border-t border-surface-container py-space-sm">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-forest-tint text-caption font-bold text-primary-container tabular">{i + 1}</span>
                <span>
                  <span className="block text-body-sm font-semibold text-ink">{t(e.libelle)}</span>
                  <span className="block text-body-sm text-on-surface-variant">{e.definition}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </div>
  );
}

/** En-tête d’une version : statut, approbations, date d’effet, actions (rédiger, refuser, approuver). */
async function LigneVersion({ version, entite, peutApprouver, cle }: { version: VersionMethode; entite: string; peutApprouver: boolean; cle?: string }) {
  const t = await getT();
  const enAttente = version.statut === "draft" || version.statut === "awaiting-approval";
  const approuvable = enAttente && peutApprouver;
  return (
    <li className="flex flex-col gap-space-xs border-t border-surface-container py-space-sm">
      <div className="flex flex-wrap items-center gap-space-sm">
        <span className="text-body-sm font-semibold text-ink">
          {t("Version")} <span className="tabular">{version.version}</span>
        </span>
        <Badge tone={STATUT[version.statut].ton}>{t(STATUT[version.statut].libelle)}</Badge>
      </div>
      <p className="text-caption text-on-surface-variant">
        <span className="tabular">
          {version.approbations}/{version.approbationsRequises}
        </span>{" "}
        {t(version.approbationsRequises > 1 ? "approbations" : "approbation")}
        {version.dateEffet && <> · {t("effet au {v1}", { v1: new Date(version.dateEffet).toLocaleDateString("fr-FR") })}</>}
      </p>
      {version.motif && <p className="text-caption text-on-surface-variant">{t("Motif : {motif}", { motif: version.motif })}</p>}
      {(cle || approuvable) && enAttente && (
        <div className="flex flex-wrap items-center gap-space-xs pt-1">
          {cle && <EditeurMethode cle={cle} entite={entite} base={version} brouillon />}
          {cle && approuvable && <RefusMethode cle={cle} version={version.version} />}
          {approuvable && <ApprobationMethode version={version} entite={entite} />}
        </div>
      )}
    </li>
  );
}

/** Contenu d’une version : sous-onglets matrice, échelles, critères. */
async function ContenuVersion({ version }: { version: VersionMethode }) {
  const t = await getT();
  const dimensions = (Object.entries(version.criteres) as [DimensionImpact, string[]][]).map(([id, criteres]) => ({ id, libelle: DIMENSIONS[id] ?? id, criteres }));
  return (
    <SousOngletsMethode
      onglets={[
        { id: "matrice", libelle: "Matrice de niveau", icone: "grid_on", contenu: <MatriceMethode version={version} /> },
        { id: "echelles", libelle: "Échelles", icone: "stacked_bar_chart", contenu: <Echelles version={version} /> },
        {
          id: "criteres",
          libelle: "Critères d’impact",
          icone: "rule",
          contenu: <CriteresDimensions dimensions={dimensions} impacts={version.impact.map((e) => t(e.libelle))} couleurs={COULEUR_ECHELON} />,
        },
      ]}
    />
  );
}

/** Méthode d'une entité : bandeau d’héritage, contenu de la version qui s’applique, versions et entités qui l’appliquent. */
export async function MethodeDUneEntite({ m, peutApprouver, gabarit, applicants }: { m: MethodeEntite; peutApprouver: boolean; gabarit?: VersionMethode | null; applicants: MethodeEntite[] }) {
  const t = await getT();
  // Base d’une nouvelle version : la version en vigueur, sinon celle héritée, sinon le gabarit 5×5.
  const base = m.active ?? m.heritee ?? gabarit ?? null;
  const affichee = m.active ?? m.heritee ?? m.brouillon;
  const avertissement = affichee?.avertissement;
  return (
    <>
      {m.mode === "inherited" && (
        <div className="flex flex-col gap-space-md rounded-2xl border border-line bg-forest-tint p-space-lg sm:flex-row sm:items-center">
          <span aria-hidden className="material-symbols-outlined text-icon-xl text-primary-container">
            subdirectory_arrow_right
          </span>
          <div className="flex-1">
            <p className="text-body-md font-semibold text-ink">
              {t("{entite} applique la méthode de {source}", { entite: m.entite, source: m.sourceEntite ?? t("l’entité parente") })}
              {m.heritee && <> {t("(version {v})", { v: m.heritee.version })}</>}.
            </p>
            <p className="text-body-sm text-on-surface-variant">
              {t("Toute nouvelle version approuvée par l’entité parente s’applique automatiquement ici. L’entité peut aussi rédiger sa propre méthode.")}
            </p>
          </div>
          {m.cle && base && !m.brouillon && <EditeurMethode cle={m.cle} entite={m.entite} base={base} />}
        </div>
      )}
      {m.mode === "none" && (
        <p className="flex items-center gap-space-sm rounded-2xl border border-error/30 bg-error-container p-space-lg text-body-sm text-on-error-container">
          <span aria-hidden className="material-symbols-outlined text-icon-lg">
            block
          </span>
          {t("Aucune méthode en vigueur pour cette entité : ses risques ne peuvent pas être cotés.")}
        </p>
      )}
      {m.aMigrer > 0 && (
        <p className="flex items-center gap-space-sm rounded-xl border border-warning-line bg-warning-tint px-space-md py-space-sm text-body-sm text-on-surface">
          <span aria-hidden className="material-symbols-outlined text-icon-md text-warning">
            sync_problem
          </span>
          {t("{n} cotation(s) à migrer vers la méthode en vigueur.", { n: m.aMigrer })}
        </p>
      )}
      <div className="grid grid-cols-1 items-start gap-space-lg xl:grid-cols-[minmax(0,1fr)_20rem]">
        {affichee ? (
          <ContenuVersion version={affichee} />
        ) : (
          <p className="rounded-2xl border border-line bg-surface-container-lowest p-space-lg text-body-sm text-on-surface-variant">{t("Aucune version rédigée pour cette entité.")}</p>
        )}
        <aside className="flex flex-col gap-space-lg">
          <section className="rounded-2xl border border-line bg-surface-container-lowest p-space-lg">
            <div className="flex items-start justify-between gap-space-sm">
              <div>
                <h2 className="text-body-lg font-semibold text-ink">{t("Versions")}</h2>
                <p className="text-caption text-on-surface-variant">
                  {m.mode === "inherited" ? t("Versions de l’entité parente, appliquées par héritage.") : t("Une version approuvée ne se modifie plus.")}
                </p>
              </div>
              {m.mode !== "inherited" && m.cle && base && !m.brouillon && <EditeurMethode cle={m.cle} entite={m.entite} base={base} />}
            </div>
            <ul className="mt-space-sm">
              {m.brouillon && <LigneVersion version={m.brouillon} entite={m.entite} peutApprouver={peutApprouver} cle={m.cle} />}
              {m.active && <LigneVersion version={m.active} entite={m.entite} peutApprouver={false} />}
              {!m.active && m.heritee && <LigneVersion version={m.heritee} entite={m.entite} peutApprouver={false} />}
              {!m.brouillon && !m.active && !m.heritee && <li className="border-t border-surface-container py-space-sm text-body-sm text-on-surface-variant">{t("Aucune version.")}</li>}
            </ul>
          </section>
          {applicants.length > 0 && (
            <section className="rounded-2xl border border-line bg-surface-container-lowest p-space-lg">
              <h2 className="text-body-lg font-semibold text-ink">{t("Entités qui l’appliquent")}</h2>
              <ul className="mt-space-sm">
                {applicants.map((a) => (
                  <li key={a.entiteId} className="flex items-center gap-space-sm border-t border-surface-container py-space-sm text-body-sm">
                    <span aria-hidden className="material-symbols-outlined text-icon-md text-outline">
                      {a.racine ? "corporate_fare" : "domain"}
                    </span>
                    <span className="flex-1 text-ink">{a.entite}</span>
                    <span className="rounded-full bg-surface-container px-2 py-0.5 text-mini font-semibold text-on-surface-variant">{a.mode === "own" ? t("Propre") : t("Héritée")}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {avertissement && (
            <p className="flex items-start gap-space-xs rounded-xl border border-dashed border-line bg-surface-container-lowest p-space-md text-caption text-on-surface-variant">
              <span aria-hidden className="material-symbols-outlined text-icon-sm text-outline">
                info
              </span>
              {avertissement}
            </p>
          )}
        </aside>
      </div>
    </>
  );
}

/** Méthodes de toutes les entités, une seule affichée à la fois. */
export async function MethodesEntites({ entites, peutApprouver, gabarit }: { entites: MethodeEntite[]; peutApprouver: boolean; gabarit?: VersionMethode | null }) {
  const choix = entites.map((m) => ({
    id: m.entiteId,
    nom: m.entite,
    icone: m.racine ? "corporate_fare" : "domain",
    mode: m.mode === "own" ? "Méthode propre" : m.mode === "inherited" ? "Héritée" : "Aucune",
  }));
  return (
    <ChoixEntiteMethode entites={choix}>
      {entites.map((m) => {
        // Entités qui appliquent la méthode de m : elle-même si elle est propre, et celles qui en héritent.
        const applicants = m.mode === "own" ? entites.filter((x) => x.entiteId === m.entiteId || (x.mode === "inherited" && x.sourceEntite === m.entite)) : [];
        return (
          <PanneauEntiteMethode key={m.entiteId} id={m.entiteId}>
            <MethodeDUneEntite m={m} peutApprouver={peutApprouver} gabarit={gabarit} applicants={applicants} />
          </PanneauEntiteMethode>
        );
      })}
    </ChoixEntiteMethode>
  );
}
