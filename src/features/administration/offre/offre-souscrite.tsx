import { Badge, ProgressBar, ToastButton } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { OffreFactures } from "@/types/administration-offre";
import { BOUTON_CARTE, CARTE, formatEur, formatXof, RUBRIQUE } from "./commun";
import { getT } from "@/i18n/serveur";

/** Offre souscrite : identité du contrat, montant annuel, engagement et détail de l'abonnement. */
export async function OffreSouscriteCarte({ offre }: { offre: OffreFactures["offre"] }) {
  const t = await getT();
  const avancement = Math.round((offre.moisEcoules / offre.dureeMois) * 100);
  const faits = [
    { libelle: t("Référence du contrat"), valeur: offre.referenceContrat, tabular: true },
    { libelle: t("Facturation"), valeur: offre.periodicite },
    { libelle: t("Prochaine facture"), valeur: offre.prochaineEcheance, tabular: true },
    { libelle: t("Renouvellement"), valeur: offre.reconduction },
    { libelle: t("Préavis de résiliation"), valeur: `${offre.preavis} (au plus tard le ${offre.dateLimitePreavis})` },
    { libelle: t("Hébergement & SLA"), valeur: `${offre.hebergement} · ${offre.sla}` },
  ];

  return (
    <section className={cn(CARTE, "xl:col-span-2")} aria-labelledby="titre-offre">
      <div className="flex flex-col justify-between gap-space-md border-b border-outline-variant/40 pb-space-md md:flex-row md:items-start">
        <div className="flex min-w-0 items-start gap-space-md">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary-container text-on-primary">
            <span className="material-symbols-outlined text-icon-3xl">workspace_premium</span>
          </div>
          <div className="flex min-w-0 flex-col gap-1">
            <span className={RUBRIQUE}>{t("Offre souscrite")}</span>
            <div className="flex flex-wrap items-center gap-x-space-sm gap-y-1">
              <h2 id="titre-offre" className="font-headline-md text-headline-md text-primary">
                {offre.nom}
              </h2>
              <Badge tone="secondary">{offre.segment}</Badge>
              <Badge tone="success" dot="bg-success">
                {offre.statut}
              </Badge>
            </div>
          </div>
        </div>
        <div className="flex shrink-0 flex-col md:items-end">
          <span className={RUBRIQUE}>{t("Montant annuel HT")}</span>
          <span className="font-headline-md text-headline-md text-on-surface tabular">{formatXof(offre.montantAnnuelHt)}</span>
          <span className="font-body-sm text-body-sm text-on-surface-variant tabular">
            {t("soit {formatEur} (parité fixe 1 € = {v2} XOF)", { formatEur: formatEur(offre.montantAnnuelEur), v2: offre.pariteEur.toString().replace(".", ",") })}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-space-sm rounded-lg border border-outline-variant/50 bg-surface-container-low/60 p-space-md">
        <div className="flex flex-wrap items-baseline justify-between gap-space-sm">
          <span className="font-label-md text-label-sm font-semibold text-on-surface">
            {t("Engagement de {dureeMois} mois : du", { dureeMois: offre.dureeMois })} <span className="tabular">{offre.debut}</span> au <span className="tabular">{offre.fin}</span>
          </span>
          <span className="font-caption text-caption text-on-surface-variant tabular">
            {offre.moisEcoules} / {offre.dureeMois} mois écoulés ({avancement} %)
          </span>
        </div>
        <ProgressBar value={avancement} label={t("Avancement de l'engagement")} barClassName="bg-secondary" />
      </div>

      <dl className="grid grid-cols-1 gap-x-space-xl gap-y-space-md sm:grid-cols-2 lg:grid-cols-3">
        {faits.map((f) => (
          <div key={f.libelle} className="flex min-w-0 flex-col gap-0.5">
            <dt className={RUBRIQUE}>{t(f.libelle)}</dt>
            <dd className={cn("font-body-sm text-body-sm font-medium text-on-surface", f.tabular && "tabular")}>{f.valeur}</dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-col gap-space-sm">
        <span className={RUBRIQUE}>{t("Composition de l'abonnement annuel")}</span>
        <ul className="divide-y divide-outline-variant/40 rounded-lg border border-outline-variant/50">
          {offre.lignes.map((l) => (
            <li key={l.libelle} className="flex flex-wrap items-center justify-between gap-x-space-md gap-y-1 px-space-md py-space-sm">
              <div className="flex min-w-0 flex-col">
                <span className="font-label-md text-label-sm font-semibold text-on-surface">{t(l.libelle)}</span>
                <span className="font-body-sm text-body-sm text-on-surface-variant">{l.detail}</span>
              </div>
              <span className="font-label-md text-label-sm font-semibold text-on-surface tabular">{formatXof(l.montantHt)}</span>
            </li>
          ))}
          <li className="flex items-center justify-between gap-space-md bg-surface-container-low/60 px-space-md py-space-sm">
            <span className="font-label-md text-label-sm font-semibold text-primary">{t("Total annuel HT")}</span>
            <span className="font-label-md text-label-sm font-bold text-primary tabular">{formatXof(offre.montantAnnuelHt)}</span>
          </li>
        </ul>
      </div>

      <div className="mt-auto flex flex-col justify-between gap-space-md border-t border-outline-variant/40 pt-space-md lg:flex-row lg:items-center">
        <div className="flex min-w-0 items-center gap-space-sm">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary-fixed font-label-md text-label-sm font-semibold text-on-secondary-fixed-variant">
            {offre.interlocuteur.nom
              .split(" ")
              .map((m) => m[0])
              .join("")}
          </span>
          <div className="flex min-w-0 flex-col">
            <span className="font-label-md text-label-sm font-semibold text-on-surface">{offre.interlocuteur.nom}</span>
            <span className="truncate font-caption text-caption text-on-surface-variant">{offre.interlocuteur.fonction}</span>
            <span className="truncate font-caption text-caption text-on-surface-variant">{offre.interlocuteur.email}</span>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-space-sm">
          <ToastButton
            toast={t("Demande de modification transmise")}
            toastDescription={t("{nom} vous recontacte sous 48 h ouvrées avec une proposition d'avenant.", { nom: offre.interlocuteur.nom })}
            className={BOUTON_CARTE}
          >
            <span className="material-symbols-outlined text-icon-sm text-on-surface-variant">edit_document</span>
            <span>{t("Demander un avenant")}</span>
          </ToastButton>
          <ToastButton
            toast={t("Conditions contractuelles")}
            toastDescription={t("Contrat {referenceContrat} et conditions générales (PDF signé eIDAS) en cours de téléchargement.", { referenceContrat: offre.referenceContrat })}
            toastTone="info"
            className={BOUTON_CARTE}
          >
            <span className="material-symbols-outlined text-icon-sm text-on-surface-variant">gavel</span>
            <span>{t("Conditions générales")}</span>
          </ToastButton>
        </div>
      </div>
    </section>
  );
}
