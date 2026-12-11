import { KpiCard } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { EntitesGroupe } from "@/types/administration-entites";
import { CODE_ENTITE, COULEUR_ENTITE } from "./constantes";
import { getT } from "@/i18n/serveur";

/** Bandeau d'indicateurs : entités, utilisateurs par entité, packs activés, périmètre consolidé. */
export async function IndicateursEntites({ groupe }: { groupe: EntitesGroupe }) {
  const tr = await getT();
  const t = await getT();
  const { entites, totalUtilisateurs, packsActifs, packsEnCours } = groupe;
  // Mode API : pas de consolidation comptable côté API ; on montre la couverture géographique.
  const api = entites.some((e) => e.api);
  const pays = [...new Set(entites.map((e) => e.api?.pays).filter(Boolean))];
  const gestionSeule = entites.filter((e) => e.api?.gestionSeule).length;
  const filiales = entites.filter((e) => e.parent);
  const juridictions = [...new Set(entites.map((e) => e.juridiction))];
  const surveillance = entites.filter((e) => e.consolidation.statut === "surveillance");
  const enCours = [...new Set(entites.flatMap((e) => e.packs.filter((p) => p.etat === "en-cours").map((p) => p.autorite)))];

  return (
    <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard
        label={t("Entités administrées")}
        icon="account_tree"
        value={entites.length}
        suffix={<span className="text-body-sm text-on-surface-variant">{tr("1 holding + {length}", { length: filiales.length })}</span>}
      >
        <div className="flex flex-wrap gap-1">
          {juridictions.map((j) => (
            <span key={j} className="rounded bg-surface-container-high px-1.5 py-0.5 text-tiny font-semibold text-on-surface-variant">
              {j}
            </span>
          ))}
        </div>
      </KpiCard>

      <KpiCard label={t("Utilisateurs par entité")} icon="group" value={totalUtilisateurs} suffix={<span className="text-body-sm text-on-surface-variant">membres</span>}>
        <div className="flex h-2 w-full overflow-hidden rounded-full bg-surface-container-high" role="img" aria-label={t("Répartition des utilisateurs par entité")}>
          {entites.map((e) => (
            <div
              key={e.id}
              className={cn("h-full", COULEUR_ENTITE[e.id] ?? "bg-primary-container")}
              style={{ width: `${(e.utilisateurs / totalUtilisateurs) * 100}%` }}
              title={`${CODE_ENTITE[e.id] ?? e.nomCourt} : ${e.utilisateurs}`}
            />
          ))}
        </div>
        <p className="mt-space-sm font-caption text-caption text-on-surface-variant tabular">{entites.map((e) => `${CODE_ENTITE[e.id] ?? e.nomCourt} ${e.utilisateurs}`).join(" · ")}</p>
      </KpiCard>

      <KpiCard label={t("Packs réglementaires actifs")} icon="inventory_2" value={packsActifs} suffix={<span className="text-body-sm text-on-surface-variant">{tr("référentiels")}</span>}>
        <p className="font-caption text-caption text-on-surface-variant">
          <span className="font-semibold text-warning tabular">{packsEnCours}</span> {t("activations en cours")}
          {enCours.length > 0 && ` (${enCours.join(", ")})`}
        </p>
      </KpiCard>

      {api ? (
        <KpiCard label={t("Pays couverts")} icon="public" value={pays.length} suffix={<span className="text-body-sm text-on-surface-variant">juridiction{pays.length > 1 ? "s" : ""}</span>}>
          <p className="font-caption text-caption text-on-surface-variant">
            {pays.join(", ") || "–"}
            {gestionSeule > 0 && t(" · {gestionSeule} entité(s) en couche gestion seule", { gestionSeule })}
          </p>
        </KpiCard>
      ) : (
        <KpiCard
          label={t("Périmètre consolidé T1 2025")}
          icon="hub"
          value={`${entites.length - surveillance.length}/${entites.length}`}
          suffix={<span className="text-body-sm text-on-surface-variant">{tr("à jour")}</span>}
        >
          <p className="font-caption text-caption text-on-surface-variant">
            {surveillance.length > 0 ? (
              <>
                <span className="font-semibold text-warning">{t("Sous surveillance :")}</span> {surveillance.map((e) => e.nomCourt).join(", ")}
              </>
            ) : (
              t("Toutes les entités ont remonté leurs comptes.")
            )}
          </p>
        </KpiCard>
      )}
    </div>
  );
}
