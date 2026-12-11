import { ProgressBar, ToastButton } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { CampagneReversibilite, TestReversibilite } from "@/types/administration-export";
import { BOUTON, EnTeteSection, ETIQUETTE, formatNombre, SECTION, SOUS_CARTE, SURTITRE, TITRE_CARTE } from "./commun";
import { getT } from "@/i18n/serveur";

const RESULTAT: Record<TestReversibilite["resultat"], string> = {
  reussi: "bg-secondary-fixed text-on-secondary-fixed-variant",
  reserves: "bg-warning-tint text-warning",
  partiel: "bg-error-container text-on-error-container",
};

/** Test de réversibilité annuel : dernier résultat, écarts, préparation du prochain test et historique. */
export async function TestReversibiliteSection({ campagne }: { campagne: CampagneReversibilite }) {
  const trad = await getT();
  const { dernier, historique, prochain } = campagne;
  const faits = prochain.preparation.filter((p) => p.fait).length;
  const avancement = Math.round((faits / prochain.preparation.length) * 100);

  return (
    <section className={SECTION}>
      <EnTeteSection
        icone="published_with_changes"
        titre={trad("Test de réversibilité annuel")}
        badges={
          <span className={cn(ETIQUETTE, RESULTAT[dernier.resultat])}>
            <span className="material-symbols-outlined text-icon-xs">task_alt</span>
            {dernier.libelleResultat}
          </span>
        }
        description={trad("Restauration complète d'un export sur un environnement tiers, sous le contrôle de témoins indépendants, comme l'exige la stratégie de sortie DORA.")}
      >
        <ToastButton toast={trad("Procès-verbal du test 2024")} toastDescription={trad("PV signé du 18/11/2024 et annexes de vérification d'intégrité (PDF).")} className={cn(BOUTON, "shrink-0")}>
          <span className="material-symbols-outlined text-icon-md text-on-surface-variant">description</span>
          {trad("Procès-verbal (PDF)")}
        </ToastButton>
      </EnTeteSection>

      <div className="grid grid-cols-1 gap-space-xl xl:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-space-md xl:col-span-2">
          <div className="flex flex-wrap items-baseline gap-x-space-sm">
            <span className={TITRE_CARTE}>
              {trad("Dernier test :")} <span className="tabular">{dernier.date}</span>
            </span>
            <span className="font-caption text-caption text-on-surface-variant">{dernier.environnement}</span>
          </div>
          <div className="grid grid-cols-2 gap-space-sm lg:grid-cols-4">
            {[
              { libelle: trad("Restauration"), valeur: dernier.dureeRestauration, detail: trad("Objectif : {objectifRestauration}", { objectifRestauration: dernier.objectifRestauration }) },
              { libelle: trad("Objets vérifiés"), valeur: formatNombre(dernier.objetsVerifies), detail: trad("Risques, preuves, journaux…") },
              { libelle: trad("Intégrité"), valeur: "100 %", detail: dernier.integrite },
              { libelle: trad("Écarts"), valeur: String(dernier.ecarts.length), detail: trad("Mineurs, tous corrigés") },
            ].map((k) => (
              <div key={k.libelle} className={cn(SOUS_CARTE, "flex flex-col gap-0.5")}>
                <span className={SURTITRE}>{trad(k.libelle)}</span>
                <span className="font-headline-sm text-headline-sm text-on-surface tabular">{k.valeur}</span>
                <span className="font-caption text-caption text-on-surface-variant">{k.detail}</span>
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-space-xs">
            <span className={SURTITRE}>{trad("Écarts relevés")}</span>
            <ul className="flex flex-col gap-space-xs">
              {dernier.ecarts.map((e) => (
                <li
                  key={e.libelle}
                  className="flex flex-col justify-between gap-1 rounded border border-outline-variant/40 px-space-md py-space-sm font-body-sm text-body-sm sm:flex-row sm:items-center"
                >
                  <span className="flex items-start gap-1.5 text-on-surface">
                    <span className="material-symbols-outlined mt-0.5 text-icon-sm text-warning">report</span>
                    {trad(e.libelle)}
                  </span>
                  <span className="flex shrink-0 items-center gap-1 font-caption text-caption font-semibold text-secondary">
                    <span className="material-symbols-outlined text-icon-xs">check_circle</span>
                    {e.statut}
                  </span>
                </li>
              ))}
            </ul>
            <p className="flex items-center gap-1.5 font-caption text-caption text-on-surface-variant">
              <span className="material-symbols-outlined text-icon-sm text-primary-container">groups</span>
              {trad("Témoins : {temoins}.", { temoins: dernier.temoins })}
            </p>
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-space-md">
          <div className={cn(SOUS_CARTE, "flex flex-col gap-space-sm")}>
            <div className="flex items-center justify-between gap-space-sm">
              <span className={TITRE_CARTE}>
                {trad("Prochain test :")} <span className="tabular">{prochain.date}</span>
              </span>
              <span className="font-caption text-caption font-semibold text-primary-container tabular">
                {faits}/{prochain.preparation.length}
              </span>
            </div>
            <ProgressBar value={avancement} size="sm" label={trad("Préparation du prochain test")} />
            <ul className="flex flex-col gap-1.5">
              {prochain.preparation.map((p) => (
                <li key={p.libelle} className="flex items-start gap-1.5 font-caption text-caption">
                  <span className={cn("material-symbols-outlined text-icon-sm", p.fait ? "text-secondary" : "text-on-surface-variant")}>{p.fait ? "check_circle" : "radio_button_unchecked"}</span>
                  <span className={p.fait ? "text-on-surface" : "text-on-surface-variant"}>{trad(p.libelle)}</span>
                </li>
              ))}
            </ul>
            <ToastButton
              toast={trad("Répétition planifiée")}
              toastDescription={trad("Invitation envoyée aux témoins pour le test du {date}.", { date: prochain.date })}
              className={cn(BOUTON, "justify-center bg-surface-container-lowest")}
            >
              <span className="material-symbols-outlined text-icon-md text-primary-container">event</span>
              {trad("Convoquer les témoins")}
            </ToastButton>
          </div>
          <div className="flex flex-col gap-space-xs">
            <span className={SURTITRE}>{trad("Historique des tests")}</span>
            <table className="w-full text-left font-body-sm text-body-sm">
              <tbody className="divide-y divide-outline-variant/40">
                {historique.map((t) => (
                  <tr key={t.annee}>
                    <td className="py-1.5 pr-space-sm font-semibold text-on-surface tabular">{t.annee}</td>
                    <td className="py-1.5 pr-space-sm text-on-surface-variant tabular">{t.dureeRestauration}</td>
                    <td className="py-1.5 text-right">
                      <span className={cn(ETIQUETTE, RESULTAT[t.resultat])}>{t.libelleResultat}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
