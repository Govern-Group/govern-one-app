import type { ReactNode } from "react";
import { ToastButton } from "@/components/ui";
import type { KpisMesActions } from "@/types/actions";
import { getT } from "@/i18n/serveur";

/** Fil d'Ariane, titre et actions globales de l'écran « Mes actions ». */
export async function EnTeteMesActions({ actions }: { actions?: ReactNode }) {
  const t = await getT();
  return (
    <div className="flex flex-col gap-space-sm">
      <nav aria-label={t("Fil d'Ariane")} className="flex items-center gap-2 text-on-surface-variant font-caption text-caption uppercase tracking-wider">
        <span>{t("Suivi")}</span>
        <span className="text-outline-variant">›</span>
        <span>{t("Pilotage des Tâches & Plans d'Action")}</span>
        <span className="text-outline-variant">›</span>
        <span className="font-semibold text-primary" aria-current="page">
          {t("Mes Actions Opérationnelles")}
        </span>
      </nav>
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-lg">
        <div className="space-y-1">
          <h1 className="font-headline-xl text-headline-xl text-primary tracking-tight">{t("Mes Actions & Engagements Opérationnels")}</h1>
          <p className="font-body-md text-body-md text-on-surface-variant max-w-4xl">
            {t("File de travail unifiée centralisant les remédiations de risques, plans d'action d'audit, obligations réglementaires et contrôles assignés sous mandat UEMOA/BCEAO.")}
          </p>
        </div>
        <div className="flex items-center gap-space-md shrink-0">
          {actions ?? (
            <>
              <ToastButton
                toast={t("Feuille de route exportée")}
                toastDescription={t("PDF et calendrier ICS de vos 14 actions actives générés.")}
                className="flex items-center gap-2 h-9 px-space-lg rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface font-label-md text-label-md font-medium transition-all shadow-xs"
              >
                <span className="material-symbols-outlined text-icon-md text-on-surface-variant">file_download</span>
                <span>{t("Exporter ma feuille de route")}</span>
                <span className="px-1.5 py-0.5 rounded bg-surface-container-highest text-on-surface-variant text-tiny font-semibold">{t("PDF · ICS")}</span>
              </ToastButton>
              <ToastButton
                toast={t("Nouvelle action ad-hoc")}
                toastDescription={t("Brouillon créé : complétez l'objet rattaché et l'échéance.")}
                toastTone="info"
                className="flex items-center gap-2 h-9 px-space-lg rounded-xl bg-primary-container text-on-primary hover:bg-primary transition-all font-label-md text-label-md font-medium shadow-xs"
              >
                <span className="material-symbols-outlined text-icon-md">add_task</span>
                <span>{t("Nouvelle action ad-hoc")}</span>
              </ToastButton>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Carte({ titre, icone, fondIcone, iconeClasse, children }: { titre: string; icone: string; fondIcone: string; iconeClasse: string; children: ReactNode }) {
  return (
    <div className="p-space-xl rounded-xl bg-surface-container-lowest shadow-xs flex flex-col justify-between">
      <div className="flex items-center justify-between">
        <span className="font-caption text-caption text-on-surface-variant uppercase tracking-wider">{titre}</span>
        <div className={`w-7 h-7 rounded-lg ${fondIcone} flex items-center justify-center`}>
          <span className={`material-symbols-outlined text-icon-sm ${iconeClasse}`}>{icone}</span>
        </div>
      </div>
      {children}
    </div>
  );
}

function Valeur({ valeur, unite, valeurClasse = "text-primary", uniteClasse = "text-on-surface-variant" }: { valeur: ReactNode; unite: ReactNode; valeurClasse?: string; uniteClasse?: string }) {
  return (
    <div className="mt-space-md flex items-baseline gap-2">
      <span className={`font-headline-lg text-headline-lg font-bold tabular ${valeurClasse}`}>{valeur}</span>
      <span className={`font-body-sm text-body-sm ${uniteClasse}`}>{unite}</span>
    </div>
  );
}

/** Quatre indicateurs de la file de travail. */
export async function KpisMesActionsSection({ kpis }: { kpis: KpisMesActions }) {
  const t = await getT();
  const { aMaCharge, enAttenteVisa, echeancesImminentes, completion } = kpis;
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-xl">
      <Carte titre={t("Actions à ma charge")} icone="assignment_ind" fondIcone="bg-surface-container" iconeClasse="text-secondary">
        <Valeur valeur={aMaCharge.valeur} unite="actives" />
        <div className="mt-2 flex items-center gap-1.5 font-caption text-caption text-on-tertiary-fixed-variant">
          <span className="w-2 h-2 rounded-full bg-error" />
          <span className="font-semibold text-error">{t("{prioritaires} actions prioritaires", { prioritaires: aMaCharge.prioritaires })}</span>
          <span className="text-on-surface-variant">{t("requérant attention")}</span>
        </div>
      </Carte>
      <Carte titre={t("En attente de visa")} icone="approval_delegation" fondIcone="bg-secondary-container/40" iconeClasse="text-secondary">
        <Valeur valeur={enAttenteVisa.valeur} unite="dossiers" />
        <div className="mt-2 flex items-center gap-1.5 font-caption text-caption text-secondary">
          <span className="material-symbols-outlined text-icon-xs">history_edu</span>
          <span className="font-medium">{enAttenteVisa.circuit}</span>
        </div>
      </Carte>
      <Carte titre={t("Échéances imminentes")} icone="notification_important" fondIcone="bg-error-container/40" iconeClasse="text-error">
        <Valeur valeur={echeancesImminentes.valeur} unite="< 7 jours" valeurClasse="text-error" />
        <div className="mt-2 flex items-center gap-1.5 font-caption text-caption text-error font-medium">
          <span className="material-symbols-outlined text-icon-xs">warning</span>
          <span>{echeancesImminentes.alerte}</span>
        </div>
      </Carte>
      <Carte titre={t("Taux de complétion")} icone="trending_up" fondIcone="bg-surface-container" iconeClasse="text-secondary">
        <Valeur valeur={completion.libelle} unite={completion.variation} uniteClasse="text-secondary font-semibold" />
        <div className="mt-2 w-full bg-surface-container-high rounded-full h-1.5 overflow-hidden">
          <div className="bg-primary-container h-1.5 rounded-full" style={{ width: `${completion.valeur}%` }} />
        </div>
      </Carte>
    </div>
  );
}
