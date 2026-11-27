import { Badge, type BadgeTone } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { DimensionImpact, MethodeEntite, NiveauMethode, StatutVersionMethode, VersionMethode } from "@/types/risques-methode";
import { CARTE, TITRE_CARTE } from "../vue-commune";
import { ApprobationMethode } from "./approbation";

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

/** Matrice probabilité × impact (probabilité la plus forte en haut). */
export function MatriceMethode({ version, compact = false }: { version: VersionMethode; compact?: boolean }) {
  const lignes = version.probabilite.map((_, p) => p).reverse();
  return (
    <div className="overflow-x-auto">
      <table className="border-separate border-spacing-1 text-center font-caption text-caption">
        <thead>
          <tr>
            <th scope="col" className="px-2 text-left text-on-surface-variant">
              P \ I
            </th>
            {version.impact.map((e, i) => (
              <th key={i} scope="col" className="px-1 font-semibold text-on-surface-variant" title={e.definition}>
                <span className="tabular">{i + 1}</span>
                {!compact && <span className="block font-normal">{e.libelle}</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {lignes.map((p) => (
            <tr key={p}>
              <th scope="row" className="px-2 text-left font-semibold whitespace-nowrap text-on-surface-variant" title={version.probabilite[p]?.definition}>
                <span className="tabular">{p + 1}</span>
                {!compact && <span className="ml-1 font-normal">{version.probabilite[p]?.libelle}</span>}
              </th>
              {version.impact.map((_, i) => {
                const niveau = version.matrice[p]?.[i];
                return (
                  <td key={i} className={cn("h-10 min-w-16 rounded font-semibold", niveau ? NIVEAU_METHODE[niveau].case : "bg-surface-container")}>
                    {niveau ? NIVEAU_METHODE[niveau].libelle : "—"}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Echelle({ titre, echelons }: { titre: string; echelons: VersionMethode["probabilite"] }) {
  return (
    <div className="flex flex-col gap-space-sm">
      <h3 className="font-label-md text-label-md font-semibold text-on-surface">{titre}</h3>
      <ol className="flex flex-col gap-1.5">
        {echelons.map((e, i) => (
          <li key={i} className="flex gap-2 text-body-sm">
            <span className="w-5 shrink-0 font-semibold text-primary tabular">{i + 1}</span>
            <span>
              <strong className="text-on-surface">{e.libelle}</strong> <span className="text-on-surface-variant">— {e.definition}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Version({ version, entite, peutApprouver }: { version: VersionMethode; entite: string; peutApprouver: boolean }) {
  const approuvable = (version.statut === "draft" || version.statut === "awaiting-approval") && peutApprouver;
  const dimensions = Object.entries(version.criteres) as [DimensionImpact, string[]][];
  return (
    <div className="flex flex-col gap-space-lg">
      <div className="flex flex-wrap items-center justify-between gap-space-sm">
        <div className="flex flex-wrap items-center gap-space-sm">
          <h3 className="font-headline-sm text-headline-sm text-on-surface">
            Version <span className="tabular">{version.version}</span>
          </h3>
          <Badge tone={STATUT[version.statut].ton}>{STATUT[version.statut].libelle}</Badge>
          <span className="text-body-sm text-on-surface-variant tabular">
            {version.approbations}/{version.approbationsRequises} approbation{version.approbationsRequises > 1 ? "s" : ""}
          </span>
          {version.dateEffet && <span className="text-body-sm text-on-surface-variant">• effet au {new Date(version.dateEffet).toLocaleDateString("fr-FR")}</span>}
        </div>
        {approuvable && <ApprobationMethode version={version} entite={entite} />}
      </div>
      {version.avertissement && (
        <p className="flex items-start gap-2 rounded-lg border border-warning-line bg-warning-tint p-space-sm text-body-sm text-on-surface">
          <span className="material-symbols-outlined text-icon-md text-warning">info</span>
          {version.avertissement}
        </p>
      )}
      {version.motif && <p className="text-body-sm text-on-surface-variant">Motif : {version.motif}</p>}
      <div className="grid grid-cols-1 gap-space-xl xl:grid-cols-2">
        <div className="flex flex-col gap-space-sm">
          <h3 className="font-label-md text-label-md font-semibold text-on-surface">Matrice de niveau (probabilité × impact)</h3>
          <MatriceMethode version={version} />
        </div>
        <div className="grid grid-cols-1 gap-space-lg sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
          <Echelle titre="Échelle de probabilité" echelons={version.probabilite} />
          <Echelle titre="Échelle d’impact" echelons={version.impact} />
        </div>
      </div>
      {dimensions.length > 0 && (
        <div className="flex flex-col gap-space-sm">
          <h3 className="font-label-md text-label-md font-semibold text-on-surface">Critères d’impact par dimension</h3>
          <div className="overflow-x-auto rounded-lg border border-outline-variant/60">
            <table className="w-full text-left text-body-sm">
              <thead className="bg-surface-container-low font-caption text-caption tracking-wider text-on-surface-variant uppercase">
                <tr>
                  <th scope="col" className="px-3 py-2">
                    Dimension
                  </th>
                  {version.impact.map((e, i) => (
                    <th key={i} scope="col" className="px-3 py-2">
                      <span className="tabular">{i + 1}</span> · {e.libelle}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/40">
                {dimensions.map(([d, criteres]) => (
                  <tr key={d} className="align-top">
                    <th scope="row" className="px-3 py-2 font-semibold whitespace-nowrap text-on-surface">
                      {DIMENSIONS[d] ?? d}
                    </th>
                    {criteres.map((c, i) => (
                      <td key={i} className="min-w-40 px-3 py-2 text-on-surface-variant">
                        {c}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

/** Méthode d'une entité : version en vigueur, brouillon à approuver, ou héritage. */
export function MethodeEntiteCarte({ m, peutApprouver }: { m: MethodeEntite; peutApprouver: boolean }) {
  return (
    <section aria-label={`Méthode de ${m.entite}`} className={cn(CARTE, "flex flex-col gap-space-xl")}>
      <div className="flex flex-wrap items-center justify-between gap-space-sm border-b border-outline-variant/40 pb-space-md">
        <div className="flex items-center gap-space-sm">
          <span className="material-symbols-outlined text-icon-xl text-primary-container">{m.racine ? "corporate_fare" : "domain"}</span>
          <h2 className={TITRE_CARTE}>{m.entite}</h2>
        </div>
        {m.mode === "none" ? (
          <Badge tone="danger" icon="block">
            Aucune méthode en vigueur : cotation impossible
          </Badge>
        ) : m.mode === "inherited" ? (
          <Badge tone="primary-soft" icon="subdirectory_arrow_right">
            Méthode héritée de {m.sourceEntite ?? "l’entité parente"}
          </Badge>
        ) : (
          <Badge tone="success" icon="verified">
            Méthode propre, version {m.versionActive}
          </Badge>
        )}
      </div>
      {m.aMigrer > 0 && (
        <p className="text-body-sm text-warning">
          <span className="tabular">{m.aMigrer}</span> cotation{m.aMigrer > 1 ? "s" : ""} à migrer vers la méthode en vigueur.
        </p>
      )}
      {m.brouillon && <Version version={m.brouillon} entite={m.entite} peutApprouver={peutApprouver} />}
      {m.active && m.brouillon && <hr className="border-outline-variant/40" />}
      {m.active && <Version version={m.active} entite={m.entite} peutApprouver={false} />}
      {!m.active && !m.brouillon && m.mode !== "inherited" && <p className="text-body-sm text-on-surface-variant">Aucune version rédigée pour cette entité.</p>}
    </section>
  );
}
