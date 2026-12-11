import { cn } from "@/lib/cn";
import type { EntitesGroupe } from "@/types/administration-entites";
import type { FilialeId } from "@/types/commun";
import { CARTE, CODE_ENTITE, COULEUR_ENTITE, ETAT_PACK, SURTITRE } from "./constantes";
import { useT } from "@/i18n/client";

type Props = { groupe: EntitesGroupe; selection: FilialeId; onSelection: (id: FilialeId) => void };

/** En-têtes de colonnes compacts (code pays ISO, holding). */
const COLONNE: Record<FilialeId, string> = { groupe: "Holding", senegal: "SN", "cote-ivoire": "CI", cameroun: "CM", paris: "FR" };
const COULEUR_ETAT = { actif: "text-success", beta: "text-info", "en-cours": "text-warning" } as const;

/** Répartition des comptes par entité et matrice d'activation des packs réglementaires. */
export function SyntheseEntites({ groupe, selection, onSelection }: Props) {
  const t = useT();
  const { entites, totalUtilisateurs, packs } = groupe;
  const max = Math.max(...entites.map((e) => e.utilisateurs));

  return (
    <div className="grid grid-cols-1 items-start gap-space-xl xl:grid-cols-12">
      <section aria-labelledby="titre-repartition" className={cn(CARTE, "flex flex-col gap-space-lg xl:col-span-5")}>
        <div>
          <h2 id="titre-repartition" className="font-headline-sm text-headline-sm text-on-surface">
            {t("Utilisateurs par entité")}
          </h2>
          <p className="mt-0.5 font-body-sm text-body-sm text-on-surface-variant">
            <span className="tabular">{totalUtilisateurs}</span> {t("comptes rattachés à une entité de rattachement principale.")}
          </p>
        </div>
        <ul className="flex flex-col gap-space-sm">
          {entites.map((e) => (
            <li key={e.id}>
              <button
                type="button"
                onClick={() => onSelection(e.id)}
                aria-pressed={e.id === selection}
                className={cn(
                  "flex w-full flex-col gap-1 rounded-lg px-space-sm py-1.5 text-left transition-colors",
                  e.id === selection ? "bg-secondary-container/20" : "hover:bg-surface-container-low",
                )}
              >
                <span className="flex items-center justify-between gap-space-sm font-label-md text-label-sm">
                  <span className={cn("flex items-center gap-space-xs", e.id === selection ? "font-semibold text-primary" : "text-on-surface")}>
                    <span className={cn("h-2 w-2 rounded-full", COULEUR_ENTITE[e.id])} />
                    {e.nomCourt}
                  </span>
                  <span className="text-on-surface-variant tabular">
                    <span className="font-semibold text-on-surface">{e.utilisateurs}</span> · {Math.round((e.utilisateurs / totalUtilisateurs) * 100)} %
                  </span>
                </span>
                <span className="h-1.5 w-full overflow-hidden rounded-full bg-surface-container-high">
                  <span className={cn("block h-full rounded-full", COULEUR_ENTITE[e.id])} style={{ width: `${(e.utilisateurs / max) * 100}%` }} />
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="titre-matrice" className={cn(CARTE, "flex min-w-0 flex-col gap-space-lg xl:col-span-7")}>
        <div className="flex flex-col justify-between gap-space-sm md:flex-row md:items-start">
          <div>
            <h2 id="titre-matrice" className="font-headline-sm text-headline-sm text-on-surface">
              {t("Packs réglementaires par entité")}
            </h2>
            <p className="mt-0.5 font-body-sm text-body-sm text-on-surface-variant">{t("Applicabilité des référentiels selon la juridiction de chaque entité.")}</p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-x-space-md gap-y-1">
            {Object.entries(ETAT_PACK).map(([etat, e]) => (
              <span key={etat} className="flex items-center gap-1 font-caption text-caption text-on-surface-variant">
                <span className={cn("material-symbols-outlined text-icon-xs", COULEUR_ETAT[etat as keyof typeof COULEUR_ETAT])}>{e.icone}</span>
                {t(e.libelle)}
              </span>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left font-body-sm text-body-sm">
            <thead className="font-caption text-caption tracking-wider text-on-surface-variant uppercase">
              <tr className="bg-surface-container-low">
                <th scope="col" className="px-3 py-2">
                  {t("Pack")}
                </th>
                {entites.map((e) => (
                  <th key={e.id} scope="col" className={cn("px-2 py-2 text-center whitespace-nowrap", e.id === selection && "bg-secondary-container/30 text-primary")} title={e.nomCourt}>
                    {t(COLONNE[e.id])}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {packs.map((p) => (
                <tr key={p.id} className="border-b border-outline-variant/30 last:border-0">
                  <th scope="row" className="px-3 py-2 font-normal">
                    <div className="font-label-md text-label-sm font-semibold text-on-surface">{t(p.titre)}</div>
                    <div className="font-caption text-caption text-on-surface-variant">{p.autorite}</div>
                  </th>
                  {entites.map((e) => {
                    const pack = e.packs.find((x) => x.id === p.id);
                    return (
                      <td key={e.id} className={cn("px-2 py-2 text-center", e.id === selection && "bg-secondary-container/20")}>
                        {pack ? (
                          <span
                            className={cn("material-symbols-outlined text-icon-md", COULEUR_ETAT[pack.etat])}
                            title={`${CODE_ENTITE[e.id]} · ${ETAT_PACK[pack.etat].libelle}`}
                            aria-label={t(ETAT_PACK[pack.etat].libelle)}
                          >
                            {ETAT_PACK[pack.etat].icone}
                          </span>
                        ) : (
                          <span className="text-outline-variant" aria-label={t("Non applicable")}>
                            –
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={SURTITRE}>
          <span className="tabular">{groupe.packsActifs}</span> {t("packs actifs ·")} <span className="tabular">{groupe.packsEnCours}</span> {t("activations en cours")}
        </p>
      </section>
    </div>
  );
}
