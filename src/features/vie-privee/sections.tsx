import Link from "next/link";
import { Icon, ToastButton } from "@/components/ui";
import type { KpisViePrivee, ViePrivee } from "@/types/vie-privee";
import { CompteARebours } from "./compte-a-rebours";
import { getT } from "@/i18n/serveur";

const BOUTON = "flex items-center gap-1.5 px-space-md py-2 rounded font-label-sm text-label-sm shadow-xs transition-colors";
const CARTE = "p-space-xl rounded-xl shadow-xs flex flex-col justify-between";
const LIBELLE = "font-caption text-caption uppercase tracking-wider font-semibold";
const PIED = "mt-space-md pt-space-xs flex items-center justify-between font-caption text-caption";

/** Fil d'Ariane, titre et actions du registre DPO. */
export async function EnTeteViePrivee() {
  const t = await getT();
  return (
    <div className="flex flex-col gap-space-sm">
      <div className="flex items-center gap-space-xs font-caption text-caption text-outline">
        <span>{t("Extensions")}</span>
        <span>&gt;</span>
        <span>{t("Protection des Données & Vie Privée")}</span>
        <span>&gt;</span>
        <span className="font-semibold text-primary">{t("Registre des Traitements & DPO")}</span>
      </div>
      <div className="flex flex-col gap-space-lg 2xl:flex-row 2xl:items-end 2xl:justify-between">
        <div className="min-w-0 max-w-4xl flex-1 space-y-1">
          <div className="flex items-center gap-space-sm">
            <h1 className="font-headline-lg text-headline-lg tracking-tight text-primary">{t("Gouvernance des Données Personnelles & Conformité Vie Privée")}</h1>
            <span className="inline-flex items-center gap-1 rounded bg-primary/10 px-2 py-0.5 font-caption text-caption font-semibold text-primary">
              <Icon name="shield" size="xs" />
              {t("Art. 30 RGPD & Lois UEMOA")}
            </span>
          </div>
          <p className="font-body-sm text-body-sm leading-relaxed text-on-surface-variant">
            {t(
              "Registre des activités de traitement (Art. 30 RGPD & Lois UEMOA/CDP), analyses d'impact (AIPD), instruction de l'exercice des droits avec forclusion légale et protocole de notification des violations de données sous 72h.",
            )}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-space-sm">
          <ToastButton
            className={`${BOUTON} bg-surface-container-lowest text-on-surface hover:bg-surface-container`}
            toast={t("Export du registre DPO")}
            toastDescription={t("PDF scellé (horodatage eIDAS) des 42 traitements en cours de génération.")}
          >
            <Icon name="picture_as_pdf" size="md" className="text-outline" />
            <span>{t("Exporter le registre DPO (PDF scellé)")}</span>
          </ToastButton>
          <ToastButton
            className={`${BOUTON} bg-error-container text-on-error-container hover:bg-error hover:text-on-error`}
            toast={t("Déclaration de violation ouverte")}
            toastDescription={t("Le décompte légal de 72h démarre à la qualification de l'incident par le DPO.")}
            toastTone="warning"
          >
            <Icon name="crisis_alert" size="md" className="animate-pulse" />
            <span>{t("Déclarer une violation (Alerte 72h)")}</span>
          </ToastButton>
          <ToastButton
            className={`${BOUTON} bg-primary-container text-on-primary hover:bg-primary`}
            toast={t("Nouveau traitement")}
            toastDescription={t("Fiche de traitement TRT-043 créée en brouillon dans le registre.")}
          >
            <Icon name="add_task" size="md" />
            <span>{t("+ Nouveau traitement")}</span>
          </ToastButton>
        </div>
      </div>
    </div>
  );
}

/** Quatre indicateurs du registre DPO. */
export async function KpisRegistreDpo({ kpis: k }: { kpis: KpisViePrivee }) {
  const t = await getT();
  const chiffre = (n: number, texte: string, ton: string, tonTexte: string) => (
    <div className="flex items-baseline gap-space-xs">
      <span className={`font-headline-xl text-headline-xl font-bold tabular ${ton}`}>{n}</span>
      <span className={`font-label-sm text-label-sm ${tonTexte}`}>{texte}</span>
    </div>
  );
  return (
    <div className="grid grid-cols-1 gap-space-xl md:grid-cols-2 lg:grid-cols-4">
      <div className={`${CARTE} bg-surface-container-lowest`}>
        <div className="flex items-center justify-between">
          <span className={`${LIBELLE} text-outline`}>{t("Cartographie")}</span>
          <Icon name="account_tree" size="lg" className="text-secondary" />
        </div>
        <div className="mt-space-md">
          {chiffre(k.traitements, t("traitements actifs"), "text-primary", "text-on-surface-variant")}
          <p className="mt-1 flex items-center gap-1 font-caption text-caption text-on-surface-variant">
            <span className="h-1.5 w-1.5 rounded-full bg-secondary" />
            {t("{transferts} transferts transfrontaliers (CCT encadrées)", { transferts: k.transferts })}
          </p>
        </div>
        <div className={`${PIED} text-outline`}>
          <span>{t("Couverture UEMOA/CEMAC")}</span>
          <span className="font-semibold text-secondary">{k.couverture}</span>
        </div>
      </div>
      <div className={`${CARTE} bg-surface-container-lowest`}>
        <div className="flex items-center justify-between">
          <span className={`${LIBELLE} text-outline`}>{t("Analyses d'Impact")}</span>
          <Icon name="gavel" size="lg" className="text-primary" />
        </div>
        <div className="mt-space-md">
          {chiffre(k.aipdValidees, t("AIPD validées"), "text-primary", "font-semibold text-on-surface")}
          <p className="mt-1 flex items-center gap-1 font-caption text-caption text-on-surface-variant">
            <span className="h-1.5 w-1.5 rounded-full bg-tertiary-fixed-dim" />
            {t("{aipdEnRevue} en cours de contre-revue par le DPO", { aipdEnRevue: k.aipdEnRevue })}
          </p>
        </div>
        <div className={`${PIED} text-outline`}>
          <span>{t("Taux de conformité art. 35")}</span>
          <span className="font-semibold text-on-surface tabular">{t("{tauxArt35}% achevé", { tauxArt35: k.tauxArt35 })}</span>
        </div>
      </div>
      <div className={`${CARTE} bg-surface-container-lowest`}>
        <div className="flex items-center justify-between">
          <span className={`${LIBELLE} text-outline`}>{t("Demandes des Personnes")}</span>
          <Icon name="person_search" size="lg" className="text-secondary" />
        </div>
        <div className="mt-space-md">
          {chiffre(k.demandesActives, t("demandes actives"), "text-on-surface", "text-on-surface-variant")}
          <p className="mt-1 flex items-center gap-1 font-caption text-caption text-on-surface-variant">
            <Icon name="timer" size="xs" className="text-secondary" />
            {t("Délai moyen de réponse :")} <strong className="tabular">{k.delaiMoyenJours}j</strong> {t("(plafond légal {plafondLegalJours}j)", { plafondLegalJours: k.plafondLegalJours })}
          </p>
        </div>
        <div className={`${PIED} text-outline`}>
          <span>{t("Dossier le plus ancien")}</span>
          <span className="font-semibold text-tertiary">{k.dossierPlusAncien}</span>
        </div>
      </div>
      <div className={`${CARTE} relative overflow-hidden bg-error-container/40`}>
        <div className="pointer-events-none absolute -top-4 -right-4 h-20 w-20 rounded-full bg-error/10" />
        <div className="flex items-center justify-between">
          <span className={`${LIBELLE} text-on-error-container`}>{t("Violations de Données")}</span>
          <Icon name="warning" size="lg" className="text-error" />
        </div>
        <div className="mt-space-md">
          {chiffre(k.violationsEnCours, t("instruction en cours"), "text-error", "font-semibold text-on-error-container")}
          <p className="mt-1 flex items-center gap-1 font-caption text-caption text-on-error-container">
            <span className="h-1.5 w-1.5 animate-ping rounded-full bg-error" />
            {t("Décompte légal 72h actif :")} <strong className="tabular">{k.decompte}</strong>
          </p>
        </div>
        <div className={`${PIED} text-on-error-container`}>
          <span>{t("Notification {autorite}", { autorite: k.autorite })}</span>
          <Link href="#violation-72h" className="font-bold underline">
            {t("Action immédiate requise")}
          </Link>
        </div>
      </div>
    </div>
  );
}

/** Carte de l'incident en cours avec décompte légal de 72 h et checklist Art. 33/34. */
export async function IncidentViolation({ violation: v }: { violation: ViePrivee["violation"] }) {
  const t = await getT();
  const faites = v.checklist.filter((e) => e.faite).length;
  const pourcentage = Math.round((faites / v.checklist.length) * 100);
  return (
    <div id="violation-72h" className="flex h-full scroll-mt-20 flex-col justify-between rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
      <div>
        <div className="flex items-center justify-between pb-space-sm">
          <div className="flex items-center gap-2">
            <Icon name="crisis_alert" size="2xl" className="text-error" />
            <div>
              <h2 className="font-headline-sm text-headline-sm text-error">{t("Incident de Sécurité · Décompte Légal Obligatoire 72h")}</h2>
              <span className="font-caption text-caption text-on-surface-variant">{t("Dossier {id} • Qualification : {qualification}", { id: v.id, qualification: v.qualification })}</span>
            </div>
          </div>
          <span className="rounded bg-error px-2.5 py-1 font-caption text-caption font-bold tracking-wider text-on-error uppercase">{t("72H LÉGALES")}</span>
        </div>
        <div className="mt-space-md flex flex-col items-center justify-between gap-space-md rounded-xl bg-error-container/60 p-space-lg md:flex-row">
          <div className="space-y-1">
            <span className="font-caption text-caption font-bold tracking-wider text-on-error-container uppercase">{t("Temps restant avant notification officielle d'autorité")}</span>
            <p className="font-body-sm text-body-sm text-on-error-container">{t(v.description)}</p>
          </div>
          <CompteARebours secondes={v.secondesRestantes} />
        </div>
        <div className="mt-space-lg">
          <h3 className="mb-space-sm flex items-center justify-between font-label-md text-label-md font-semibold text-primary">
            <span>{t("Checklist d'Atténuation & Conformité Art. 33/34")}</span>
            <span className="font-caption text-caption font-normal text-secondary">
              {t("{faites} étapes sur {length} complétées ({pourcentage}%)", { faites, length: v.checklist.length, pourcentage })}
            </span>
          </h3>
          <div className="space-y-space-xs font-body-sm">
            {v.checklist.map((e, i) =>
              e.faite ? (
                <div key={e.libelle} className="flex items-center justify-between rounded bg-surface-container-low p-space-sm">
                  <div className="flex items-center gap-2">
                    <Icon name="check_circle" size="lg" className="text-secondary" />
                    <span className="font-medium text-on-surface">
                      {i + 1}. {t(e.libelle)}
                    </span>
                  </div>
                  <span className="font-caption text-caption text-outline">{e.horodatage}</span>
                </div>
              ) : (
                <div key={e.libelle} className="flex items-center justify-between rounded bg-error-container/30 p-space-sm">
                  <div className="flex items-center gap-2">
                    <Icon name="pending_actions" size="lg" className="text-error" />
                    <span className="font-semibold text-on-error-container">
                      {i + 1}. {t(e.libelle)}
                    </span>
                  </div>
                  <span className="rounded bg-error px-2 py-0.5 font-caption text-caption font-bold text-on-error">{t("À finaliser")}</span>
                </div>
              ),
            )}
          </div>
        </div>
      </div>
      <div className="mt-space-lg flex flex-wrap items-center justify-between gap-space-sm pt-space-md">
        <div className="flex items-center gap-space-sm">
          <ToastButton
            className={`${BOUTON} bg-error text-on-error hover:bg-on-error-container`}
            toast={t("Notification CDP générée")}
            toastDescription={t("Projet de notification {id} prêt pour signature du DPO avant transmission.", { id: v.id })}
          >
            <Icon name="send" size="md" />
            <span>{t("Générer la notification officielle CDP")}</span>
          </ToastButton>
          <ToastButton
            className="flex items-center gap-1.5 rounded bg-surface-container px-space-md py-2 font-label-sm text-label-sm text-on-surface transition-colors hover:bg-surface-container-high"
            toast={t("Analyse d'impact")}
            toastDescription={t("Analyse des droits des 54 personnes concernées, validée par le DPO à 09:40 UTC.")}
            toastTone="info"
          >
            <Icon name="visibility" size="md" className="text-outline" />
            <span>{t("Consulter l'analyse d'impact")}</span>
          </ToastButton>
        </div>
        <ToastButton
          className="rounded px-space-md py-2 font-label-sm text-label-sm text-outline transition-colors hover:text-on-surface"
          toast={t("Clôture impossible")}
          toastDescription={t("L'étape 4 (notification formelle à la CDP) doit être finalisée avant la clôture.")}
          toastTone="warning"
        >
          {t("Clôturer l'incident")}
        </ToastButton>
      </div>
    </div>
  );
}

/** Bandeau de certification du registre. */
export async function CertificationDpo({ certification: c }: { certification: ViePrivee["certification"] }) {
  const t = await getT();
  return (
    <div className="flex flex-col items-center justify-between gap-space-md rounded-xl bg-surface-container-low p-space-xl font-caption text-caption text-outline md:flex-row">
      <div className="flex items-center gap-space-sm">
        <Icon name="verified" size="lg" className="text-primary" />
        <div className="flex flex-col">
          <span className="font-semibold text-on-surface">{t(c.titre)}</span>
          <span>{t(c.texte)}</span>
        </div>
      </div>
      <div className="flex items-center gap-space-md font-mono text-tiny">
        <div>
          <span className="text-outline uppercase">{t("Horodatage eIDAS :")} </span>
          <span className="font-semibold text-on-surface">{c.horodatage}</span>
        </div>
        <div>
          <span className="text-outline uppercase">{t("SHA-256 :")} </span>
          <span className="font-semibold text-on-surface">{c.empreinte}</span>
        </div>
      </div>
    </div>
  );
}
