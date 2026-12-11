import { ProgressBar, ToastButton } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { Consommation } from "@/types/administration-offre";
import { BOUTON_CARTE, CARTE, EnTeteBloc, formatNombre } from "./commun";
import { getT } from "@/i18n/serveur";

/** Seuils d'alerte de consommation d'un quota. */
const niveau = (taux: number) =>
  taux >= 90
    ? { barre: "bg-danger", texte: "text-danger", icone: "error", note: "Quota presque atteint" }
    : taux > 80
      ? { barre: "bg-warning", texte: "text-warning", icone: "warning", note: "Seuil d'alerte de 80 % dépassé" }
      : { barre: "bg-primary-container", texte: "text-secondary", icone: "check_circle", note: "Consommation normale" };

/** Consommation des quotas de l'offre (sièges, entités, stockage, Govern AI). */
export async function ConsommationCarte({ consommation, dateReleve }: { consommation: Consommation[]; dateReleve: string }) {
  const tr = await getT();
  const t = await getT();
  return (
    <section className={CARTE} aria-labelledby="titre-consommation">
      <EnTeteBloc icone="data_usage" titre={<span id="titre-consommation">{tr("Consommation")}</span>} description={t("Utilisation des quotas de l'offre au {dateReleve}.", { dateReleve })} />
      <ul className="flex flex-col gap-space-lg">
        {consommation.map((c) => {
          const taux = Math.round((c.utilise / c.quota) * 100);
          const n = niveau(taux);
          const restant = c.quota - c.utilise;
          return (
            <li key={c.id} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-space-sm">
                <span className="flex min-w-0 items-center gap-space-xs font-label-md text-label-sm font-semibold text-on-surface">
                  <span className="material-symbols-outlined text-icon-md text-primary-container">{c.icone}</span>
                  <span className="truncate">{t(c.libelle)}</span>
                </span>
                <span className="shrink-0 font-label-md text-label-sm text-on-surface tabular">
                  <span className="font-semibold">{formatNombre(c.utilise, c.decimales)}</span>
                  <span className="text-on-surface-variant">
                    {" "}
                    / {formatNombre(c.quota)} {c.unite}
                  </span>
                </span>
              </div>
              <ProgressBar value={taux} label={`${c.libelle} : ${taux} %`} barClassName={n.barre} />
              <div className="flex items-center justify-between gap-space-sm font-caption text-caption text-on-surface-variant">
                <span className="truncate">{c.detail}</span>
                <span className={cn("flex shrink-0 items-center gap-1 font-semibold tabular", n.texte)} title={t(n.note)}>
                  <span className="material-symbols-outlined text-icon-xs">{n.icone}</span>
                  {taux} %
                </span>
              </div>
              {taux > 80 && (
                <p className="rounded border border-warning-line bg-warning-tint px-space-sm py-1 font-caption text-caption text-warning">
                  {t(n.note)}&nbsp;: {formatNombre(restant, c.decimales)} {c.unite} disponibles.
                </p>
              )}
            </li>
          );
        })}
      </ul>
      <div className="mt-auto flex flex-wrap gap-space-sm border-t border-outline-variant/40 pt-space-md">
        <ToastButton
          toast={t("Demande d'extension envoyée")}
          toastDescription={t("Proposition pour 25 sièges supplémentaires (9 600 000 XOF HT / an, au prorata) transmise à votre gestionnaire de compte.")}
          className={BOUTON_CARTE}
        >
          <span className="material-symbols-outlined text-icon-sm text-on-surface-variant">group_add</span>
          <span>{t("Ajouter des sièges")}</span>
        </ToastButton>
        <ToastButton toast={t("Rapport de consommation")} toastDescription={t("Le détail mensuel par entité (CSV) est en cours de génération.")} toastTone="info" className={BOUTON_CARTE}>
          <span className="material-symbols-outlined text-icon-sm text-on-surface-variant">download</span>
          <span>{t("Détail (CSV)")}</span>
        </ToastButton>
      </div>
    </section>
  );
}
