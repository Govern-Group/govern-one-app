import type { ReactNode } from "react";
import { Icon, ToastButton } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { ProgrammeCommissions } from "@/types/partenaire";
import { enEuros, montant, pourcent } from "./format";
import { CopierIban } from "./releve-commissions";
import { getT } from "@/i18n/serveur";

const BOUTON_SECONDAIRE = "flex h-10 items-center gap-2 rounded-lg bg-surface-container-low px-space-md text-label-md text-on-surface transition-colors hover:bg-surface-container";

/** En-tête du programme de commissions et actions. */
export async function EnTeteCommissions({ programme }: { programme: ProgrammeCommissions }) {
  const t = await getT();
  return (
    <div className="flex flex-col justify-between gap-space-lg rounded-xl bg-surface-container-lowest p-space-xl shadow-xs xl:flex-row xl:items-end">
      <div className="flex max-w-3xl flex-col gap-space-xs">
        <div className="flex items-center gap-2">
          <span className="text-caption font-semibold tracking-wider text-secondary uppercase">{programme.programme}</span>
          <span className="text-caption text-outline">•</span>
          <span className="font-mono text-caption text-on-surface-variant">{t("ID REF: {reference}", { reference: programme.reference })}</span>
        </div>
        <h1 className="text-headline-lg tracking-tight text-primary">{t("Commissions & Rétribution Partenaire")}</h1>
        <p className="text-body-md text-on-surface-variant">{t(programme.description)}</p>
      </div>
      <div className="flex flex-wrap items-center gap-space-sm self-start xl:self-end">
        <ToastButton toast={t("Simulateur de commissions")} toastDescription={t("Le simulateur de rétribution sera disponible prochainement.")} toastTone="info" className={BOUTON_SECONDAIRE}>
          <Icon name="calculate" className="text-secondary" />
          <span>{t("Simulateur")}</span>
        </ToastButton>
        <ToastButton
          toast={t("Coordonnées bancaires")}
          toastDescription={t("La modification du RIB nécessite une validation par la comptabilité partenaires.")}
          toastTone="info"
          className={BOUTON_SECONDAIRE}
        >
          <Icon name="account_balance" className="text-outline" />
          <span>{t("Coordonnées & RIB")}</span>
        </ToastButton>
        <ToastButton
          toast={t("Relevé récapitulatif généré")}
          toastDescription={t("Le PDF scellé est en cours de téléchargement.")}
          className="flex h-10 items-center gap-2 rounded-lg bg-primary-container px-space-lg text-label-md text-on-primary shadow-xs transition-all hover:bg-primary"
        >
          <Icon name="verified" />
          <span>{t("Télécharger relevé récapitulatif (PDF scellé)")}</span>
        </ToastButton>
      </div>
    </div>
  );
}

function CarteKpi({ titre, icone, iconeClasse, children, pied }: { titre: string; icone: string; iconeClasse: string; children: ReactNode; pied: ReactNode }) {
  return (
    <div className="relative flex flex-col justify-between overflow-hidden rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
      <div className="flex items-start justify-between">
        <div className="flex flex-col">
          <span className="text-caption font-semibold tracking-wider text-on-surface-variant uppercase">{titre}</span>
          {children}
        </div>
        <div className={cn("flex h-10 w-10 items-center justify-center rounded-lg", iconeClasse)}>
          <Icon name={icone} size="xl" />
        </div>
      </div>
      <div className="-mx-space-xl mt-4 -mb-space-xl flex items-center justify-between bg-surface-container-low/50 px-space-xl py-space-sm pt-3">{pied}</div>
    </div>
  );
}

const VALEUR = "mt-1 text-headline-lg font-bold tracking-tight text-primary tabular";

/** Indicateurs du programme : cumul, en attente, taux, conversions. */
export async function KpisCommissions({ programme }: { programme: ProgrammeCommissions }) {
  const tr = await getT();
  const t = await getT();
  const { cumulees, enAttente, taux, conversions } = programme.kpis;
  const attente = programme.commissions.filter((c) => c.statut !== "versee").reduce((s, c) => s + (c.montantHT * c.taux) / 100, 0);
  const ratio = pourcent(conversions.converties, conversions.total);
  return (
    <div className="grid grid-cols-1 gap-space-xl md:grid-cols-2 xl:grid-cols-4">
      <CarteKpi
        titre={t("Commissions cumulées 2027")}
        icone="payments"
        iconeClasse="bg-secondary-fixed/50 text-secondary"
        pied={
          <>
            <span className="font-mono text-caption text-on-surface-variant">≈ {enEuros(cumulees.montant, 10)} EUR</span>
            <span className="inline-flex items-center gap-1 text-label-sm font-semibold text-secondary">
              <Icon name="trending_up" size="sm" />
              {cumulees.variation}
            </span>
          </>
        }
      >
        <span className={VALEUR}>
          {montant(cumulees.montant)} <span className="text-label-md font-medium text-secondary">XOF</span>
        </span>
      </CarteKpi>
      <CarteKpi
        titre={t("En attente de versement")}
        icone="pending_actions"
        iconeClasse="bg-surface-container-high text-primary"
        pied={
          <>
            <span className="rounded-full bg-secondary-fixed px-2 py-0.5 text-caption font-medium text-on-secondary-fixed-variant">
              {tr("Échéance : {echeance}", { echeance: enAttente.echeance })}
            </span>
            <span className="text-label-sm font-medium text-on-surface-variant">{tr("{dossiers} dossiers validés", { dossiers: enAttente.dossiers })}</span>
          </>
        }
      >
        <span className={VALEUR}>
          {montant(attente)} <span className="text-label-md font-medium text-secondary">XOF</span>
        </span>
      </CarteKpi>
      <CarteKpi
        titre={t("Taux de commissionnement")}
        icone="verified_user"
        iconeClasse="bg-secondary-fixed/50 text-secondary"
        pied={
          <>
            <span className="text-caption font-semibold text-secondary">{taux.ecartStandard}</span>
            <span className="text-caption text-on-surface-variant">{taux.seuil}</span>
          </>
        }
      >
        <div className="mt-1 flex items-baseline gap-2">
          <span className="tabular text-headline-lg font-bold tracking-tight text-primary">{taux.valeur}%</span>
          <span className="text-label-sm font-semibold text-secondary">{taux.palier}</span>
        </div>
      </CarteKpi>
      <CarteKpi
        titre={t("Startups converties payantes")}
        icone="hub"
        iconeClasse="bg-surface-container-high text-primary"
        pied={
          <div className="flex w-full items-center gap-2">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-container-highest">
              <div className="h-full rounded-full bg-secondary" style={{ width: `${ratio}%` }} />
            </div>
            <span className="font-mono text-caption font-semibold text-primary">{ratio}%</span>
          </div>
        }
      >
        <div className="mt-1 flex items-baseline gap-2">
          <span className="tabular text-headline-lg font-bold tracking-tight text-primary">
            {conversions.converties} <span className="text-headline-sm font-normal text-outline">/ {conversions.total}</span>
          </span>
        </div>
      </CarteKpi>
    </div>
  );
}

/** Encadré de certification des rétributions. */
export async function CertificationRetributions() {
  const t = await getT();
  return (
    <div className="flex items-start gap-space-md rounded-xl bg-surface-container-low p-space-xl">
      <Icon name="verified" size="2xl" className="mt-0.5 text-secondary" />
      <div className="flex flex-col gap-1">
        <span className="text-label-md font-semibold text-primary">{t("Certification et Traçabilité des Rétributions Réglementaires")}</span>
        <p className="text-body-sm text-on-surface-variant">
          {t(
            "Conformément aux directives de la Commission Bancaire de l'UMOA et aux normes ACPR régissant les prescripteurs tiers, chaque commission fait l'objet d'un scellement cryptographique lié au numéro de facture de l'opérateur et est soumise aux retenues d'usage (VRS/BNC selon législation sénégalaise en vigueur).",
          )}
        </p>
      </div>
    </div>
  );
}

/** Paliers de rétribution et progression vers le palier supérieur. */
export async function PaliersRetribution({ programme }: { programme: ProgrammeCommissions }) {
  const t = await getT();
  const actif = programme.paliers.find((p) => p.actif);
  const elite = programme.paliers[programme.paliers.length - 1];
  const { converties } = programme.kpis.conversions;
  const { cible, marge } = programme.objectifElite;
  return (
    <div className="flex flex-col gap-space-lg rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon name="military_tech" size="lg" className="text-secondary" />
          <h3 className="text-headline-sm text-primary">{t("Paliers de Rétribution")}</h3>
        </div>
        <span className="rounded bg-secondary-fixed px-2 py-0.5 text-caption font-bold text-on-secondary-fixed-variant">{t("Actif : {taux}%", { taux: actif?.taux })}</span>
      </div>
      <p className="text-body-sm text-on-surface-variant">
        {t("Le pourcentage de rétrocession est revalorisé automatiquement en fonction du nombre de startups souscrivant activement à une offre payante durant l'exercice civil.")}
      </p>
      <div className="flex flex-col gap-space-sm">
        {programme.paliers.map((p, i) =>
          p.actif ? (
            <div key={p.nom} className="relative flex items-center justify-between overflow-hidden rounded-lg bg-secondary-fixed/40 p-space-md">
              <div className="flex items-center gap-space-sm">
                <Icon name="check_circle" size="lg" className="text-secondary" />
                <div className="flex flex-col">
                  <span className="text-label-md font-bold text-primary">{p.nom}</span>
                  <span className="text-caption font-medium text-secondary">{p.condition}</span>
                </div>
              </div>
              <span className="font-mono text-headline-sm font-bold text-secondary">{p.taux}%</span>
            </div>
          ) : (
            <div key={p.nom} className={cn("flex items-center justify-between rounded-lg bg-surface-container-low p-space-md", i === 0 && "opacity-80")}>
              <div className="flex flex-col">
                <span className="text-label-md font-semibold text-on-surface">{p.nom}</span>
                <span className="text-caption text-outline">{p.condition}</span>
              </div>
              <span className={cn("font-mono text-headline-sm font-bold", i === 0 ? "text-on-surface-variant" : "text-primary")}>{p.taux}%</span>
            </div>
          ),
        )}
      </div>
      <div className="flex flex-col gap-2 rounded-lg bg-surface-container-low/60 p-space-md">
        <div className="flex items-center justify-between text-on-surface">
          <span className="text-caption font-semibold text-outline uppercase">{t("Objectif Palier Elite ({taux}%)", { taux: elite.taux })}</span>
          <span className="font-mono text-label-sm font-bold text-primary">
            {converties} / {cible} startups
          </span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-container-highest">
          <div className="h-full rounded-full bg-primary-container transition-all duration-500" style={{ width: `${(converties / cible) * 100}%` }} />
        </div>
        <div className="flex items-center justify-between pt-1 text-caption text-on-surface-variant">
          <span>
            {t("Encore")} <strong>{cible - converties} conversions</strong> requises
          </span>
          <span className="font-semibold text-secondary">{marge}</span>
        </div>
      </div>
    </div>
  );
}

/** Coordonnées bancaires et prochain versement. */
export async function RapprochementBancaire({ programme }: { programme: ProgrammeCommissions }) {
  const t = await getT();
  const { banque, prochainVersement, contactFacturation } = programme;
  const attente = programme.commissions.filter((c) => c.statut !== "versee").reduce((s, c) => s + (c.montantHT * c.taux) / 100, 0);
  const LIBELLE = "font-sans text-caption font-semibold text-outline uppercase";
  return (
    <div className="flex flex-col gap-space-lg rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon name="account_balance_wallet" size="lg" className="text-secondary" />
          <h3 className="text-headline-sm text-primary">{t("Rapprochement Bancaire")}</h3>
        </div>
        <Icon name="lock" className="text-outline" />
      </div>
      <div className="flex flex-col gap-space-sm rounded-lg bg-surface-container-low p-space-md font-mono text-body-sm">
        <div className="flex flex-col">
          <span className={LIBELLE}>{t("Banque Bénéficiaire")}</span>
          <span className="font-sans text-label-md font-bold text-primary">{banque.nom}</span>
        </div>
        <div className="flex flex-col">
          <span className={LIBELLE}>{t("Titulaire du Compte")}</span>
          <span className="font-sans text-label-md font-semibold text-on-surface">{banque.titulaire}</span>
        </div>
        <div className="flex flex-col">
          <span className={LIBELLE}>{t("IBAN / Coordonnées Bancaires")}</span>
          <div className="flex items-center justify-between rounded bg-surface-container-lowest px-2 py-1">
            <span className="text-compact font-semibold tracking-wider text-primary">{banque.iban}</span>
            <CopierIban iban={banque.iban} />
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-2 rounded-lg bg-secondary-fixed/30 p-space-md">
        <div className="flex items-center gap-2">
          <Icon name="calendar_month" className="text-secondary" />
          <span className="text-label-md font-semibold text-primary">{t("Prochain versement programmé")}</span>
        </div>
        <div className="flex items-baseline justify-between">
          <span className="text-body-md font-medium text-on-surface-variant">{prochainVersement.date}</span>
          <span className="font-mono text-headline-sm font-bold text-primary">{montant(attente)} XOF</span>
        </div>
        <span className="text-caption text-outline">{prochainVersement.mode}</span>
      </div>
      <div className="flex flex-col gap-1 pt-space-xs text-on-surface-variant">
        <span className="text-caption font-semibold text-outline uppercase">{t("Contact Référent Facturation :")}</span>
        <div className="flex items-center gap-2 text-primary">
          <Icon name="mail" size="sm" />
          <a className="text-label-sm font-semibold hover:underline" href={`mailto:${contactFacturation}`}>
            {contactFacturation}
          </a>
        </div>
      </div>
    </div>
  );
}
