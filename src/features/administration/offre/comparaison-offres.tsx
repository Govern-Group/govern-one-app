import { Badge, ToastButton } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { OffreFactures, ValeurComparaison } from "@/types/administration-offre";
import { BOUTON_CARTE, CARTE, EnTeteBloc } from "./commun";
import { getT } from "@/i18n/serveur";

async function Valeur({ valeur }: { valeur: ValeurComparaison }) {
  const t = await getT();
  if (valeur === true)
    return (
      <span className="material-symbols-outlined text-icon-lg text-secondary" aria-label={t("Inclus")}>
        check_circle
      </span>
    );
  if (valeur === false)
    return (
      <span className="material-symbols-outlined text-icon-lg text-outline-variant" aria-label={t("Non inclus")}>
        remove
      </span>
    );
  return <span className="tabular">{valeur}</span>;
}

/** Tableau comparatif des offres Govern One ; l'offre actuelle est mise en évidence. */
export async function ComparaisonOffres({ catalogue }: { catalogue: OffreFactures["catalogue"] }) {
  const trad = await getT();
  const t = await getT();
  const { offres, lignes } = catalogue;
  const colonne = (i: number) => (offres[i]?.actuelle ? "bg-primary-fixed/30" : undefined);
  return (
    <section className={CARTE} aria-labelledby="titre-comparaison">
      <EnTeteBloc
        icone="compare_arrows"
        titre={<span id="titre-comparaison">{trad("Comparaison des offres")}</span>}
        description={t("Tarifs publics annuels HT du socle, hors options et packs complémentaires. Changement d'offre possible à chaque échéance annuelle.")}
      />
      <div className="overflow-x-auto rounded-lg border border-outline-variant/50">
        <table className="w-full min-w-3xl border-collapse text-left font-body-sm text-body-sm">
          <thead>
            <tr className="border-b border-outline-variant/60 bg-surface-container-low">
              <th scope="col" className="w-1/5 px-space-md py-space-md align-bottom font-caption text-caption font-semibold tracking-wider text-on-surface-variant uppercase">
                {t("Critère")}
              </th>
              {offres.map((o, i) => (
                <th key={o.id} scope="col" className={cn("px-space-md py-space-md text-center align-top", colonne(i))}>
                  <div className="flex flex-col items-center gap-1">
                    {o.actuelle ? (
                      <Badge tone="primary" size="xs" icon="check">
                        {t("Offre actuelle")}
                      </Badge>
                    ) : (
                      <span className="h-5" aria-hidden />
                    )}
                    <span className="font-headline-sm text-body-lg font-semibold text-on-surface">{o.nom}</span>
                    <span className="font-caption text-caption font-normal text-on-surface-variant">{o.cible}</span>
                    <span className="font-label-md text-label-sm font-semibold text-primary tabular">{o.prix}</span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {lignes.map((l) => (
              <tr key={l.critere} className="border-b border-outline-variant/40 last:border-b-0">
                <th scope="row" className="px-space-md py-space-sm font-label-md text-label-sm font-medium text-on-surface">
                  {l.critere}
                </th>
                {l.valeurs.map((v, i) => (
                  <td key={offres[i]?.id ?? i} className={cn("px-space-md py-space-sm text-center text-on-surface", colonne(i), offres[i]?.actuelle && "font-semibold")}>
                    <Valeur valeur={v} />
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              <td />
              {offres.map((o, i) => (
                <td key={o.id} className={cn("px-space-md py-space-md text-center", colonne(i))}>
                  {o.actuelle ? (
                    <span className="font-caption text-caption font-semibold text-secondary">{t("Votre offre")}</span>
                  ) : (
                    <ToastButton
                      toast={o.prix === "Sur devis" ? t("Demande de devis envoyée") : t("Simulation {nom}", { nom: o.nom })}
                      toastDescription={
                        o.prix === "Sur devis"
                          ? t("Un architecte solutions vous contactera pour dimensionner l'offre {nom}.", { nom: o.nom })
                          : t("Votre gestionnaire de compte prépare une simulation de bascule vers l'offre {nom}.", { nom: o.nom })
                      }
                      toastTone="info"
                      className={cn(BOUTON_CARTE, "mx-auto")}
                    >
                      {o.prix === "Sur devis" ? t("Demander un devis") : t("Simuler")}
                    </ToastButton>
                  )}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}
