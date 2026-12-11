"use client";

import { useState } from "react";
import { useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { SuiviRecommandations } from "@/types/audits";
import { useT } from "@/i18n/client";

const MARQUE = { empreinte: "text-primary font-mono text-tiny", neutre: "text-outline text-tiny", succes: "text-secondary font-bold text-tiny" } as const;

/** Panneau « Accès Auditeurs Externes » : session partagée, auditeurs connectés et journal WORM. */
export function AccesAuditeurs({ acces, auditeurs, journal }: Pick<SuiviRecommandations, "acces" | "auditeurs" | "journal">) {
  const t = useT();
  const toast = useToast();
  const [revoque, setRevoque] = useState(false);
  return (
    <div className="xl:col-span-4 flex flex-col gap-space-xl">
      <section className="bg-surface-container-lowest p-space-xl rounded shadow-xs flex flex-col space-y-space-md">
        <div className="flex items-start gap-space-sm pb-space-sm">
          <div className="w-10 h-10 rounded bg-primary-container text-on-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-icon-2xl">vpn_lock</span>
          </div>
          <div>
            <h3 className="font-headline-sm text-headline-sm font-bold text-primary leading-tight">{t("Accès Auditeurs Externes")}</h3>
            <p className="font-caption text-caption text-on-surface-variant mt-0.5">{t("Data Room sécurisée & Piste d'audit légale en lecture seule pour commissaires aux comptes.")}</p>
          </div>
        </div>
        <div className="bg-surface-container-low p-space-md rounded space-y-space-sm">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm font-bold text-primary">{t("Session Active Partagée")}</span>
            <span
              className={cn("px-2 py-0.5 rounded font-caption text-tiny font-bold uppercase", revoque ? "bg-error-container text-on-error-container" : "bg-secondary-fixed text-on-secondary-fixed")}
            >
              {revoque ? t("Révoqué") : t("Actif (J-{jours})", { jours: acces.jours })}
            </span>
          </div>
          <div className="space-y-2 text-body-sm font-body-sm">
            <div>
              <div className="font-caption text-caption uppercase text-on-surface-variant font-semibold">{t("Cabinet accrédité")}</div>
              <div className="font-label-sm text-label-sm font-bold text-on-surface">{acces.cabinet}</div>
            </div>
            <div>
              <div className="font-caption text-caption uppercase text-on-surface-variant font-semibold">{t("Périmètre concédé")}</div>
              <div className="text-on-surface font-body-sm bg-surface-container-lowest px-2 py-1 rounded">{acces.perimetre}</div>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1 font-caption text-caption">
              <div>
                <span className="text-on-surface-variant">{t("Expiration :")}</span>
                <span className="font-bold text-on-surface block">{acces.expiration}</span>
              </div>
              <div>
                <span className="text-on-surface-variant">{t("Contrôle d'accès :")}</span>
                <span className="font-bold text-secondary block">{acces.controle}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-space-sm pt-space-xs">
            <button
              type="button"
              onClick={() => toast({ title: "Droits d'accès mis à jour", description: "Périmètre et durée de la session Mazars modifiés.", tone: "info" })}
              className="flex-1 h-8 px-2 rounded bg-surface-container-highest hover:bg-surface-container-high text-on-surface font-label-sm text-small font-semibold transition-colors flex items-center justify-center gap-1"
            >
              <span className="material-symbols-outlined text-icon-sm">tune</span>
              <span>{t("Modifier droits")}</span>
            </button>
            <button
              type="button"
              disabled={revoque}
              title={t("Révocation immédiate des jetons")}
              onClick={() => {
                setRevoque(true);
                toast({ title: "Accès révoqué", description: "Jetons de session Mazars invalidés immédiatement.", tone: "danger" });
              }}
              className="h-8 px-3 rounded bg-error-container hover:bg-error/20 text-error font-label-sm text-small font-bold transition-colors flex items-center justify-center gap-1 disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-icon-sm">block</span>
              <span>{t("Révoquer")}</span>
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={() => toast({ title: "Invitation envoyée", description: "Lien d'accès sécurisé (2FA FIDO2) transmis à l'auditeur." })}
          className="w-full h-9 rounded bg-surface-container-high hover:bg-surface-container-highest text-primary font-label-sm text-label-sm font-bold flex items-center justify-center gap-2 transition-colors"
        >
          <span className="material-symbols-outlined text-icon-md">person_add</span>
          <span>{t("+ Inviter un auditeur externe légal")}</span>
        </button>
        <div className="space-y-space-xs pt-space-xs">
          <div className="font-caption text-caption uppercase tracking-wider text-on-surface-variant font-bold">
            {t("Auditeurs Connectés (")}
            {revoque ? 0 : auditeurs.length} {t("En direct)")}
          </div>
          <ul className="space-y-space-xs">
            {auditeurs.map((a) => (
              <li key={a.nom} className="p-2.5 rounded bg-surface-container-low flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div
                    className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center font-bold text-caption shrink-0",
                      a.ton === "secondary" ? "bg-secondary text-on-secondary" : "bg-primary text-on-primary",
                    )}
                  >
                    {a.initiales}
                  </div>
                  <div>
                    <div className="font-label-sm text-label-sm font-bold text-on-surface flex items-center gap-1.5">
                      <span>{a.nom}</span>
                      {a.enLigne && !revoque && <span className="w-2 h-2 rounded-full bg-success animate-pulse" />}
                    </div>
                    <div className="font-caption text-caption text-on-surface-variant">{a.detail}</div>
                  </div>
                </div>
                <span className="material-symbols-outlined text-outline text-icon-md">{a.enLigne ? "verified_user" : "history"}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-space-xs pt-space-xs">
          <div className="flex items-center justify-between">
            <span className="font-caption text-caption uppercase tracking-wider text-on-surface-variant font-bold">{t("Journal d'Audit Immuable (WORM)")}</span>
            <span className="font-caption text-tiny text-secondary font-bold">{t("SHA-256 SCELLEMENT")}</span>
          </div>
          <ol className="space-y-2 text-caption text-on-surface-variant font-caption bg-surface-container-low/70 p-2.5 rounded max-h-60 overflow-y-auto">
            {journal.map((e, i) => (
              <li key={e.horodatage} className="space-y-2">
                {i > 0 && <div className="h-px bg-outline-variant/30" />}
                <div className="space-y-0.5">
                  <div className="text-on-surface font-semibold flex items-center justify-between">
                    <span>
                      {e.horodatage} • {e.type}
                    </span>
                    <span className={MARQUE[e.marqueTon]}>{e.marque}</span>
                  </div>
                  <p className="leading-tight text-on-surface-variant">
                    {e.acteur && <strong>{e.acteur} </strong>}
                    {t(e.texte)}
                    {e.objet && (
                      <>
                        {" "}
                        <em>{e.objet}</em>
                      </>
                    )}
                    {e.suite && ` ${e.suite}`}
                  </p>
                </div>
              </li>
            ))}
          </ol>
          <div className="p-2 rounded bg-surface-container-high/60 text-on-surface-variant font-caption text-mini leading-tight flex items-start gap-1.5">
            <span className="material-symbols-outlined text-icon-sm text-primary shrink-0">verified</span>
            <span>{t("Toutes les consultations sont enregistrées avec filigrane forensique inviolable conforme RGPD et secret bancaire UEMOA.")}</span>
          </div>
        </div>
      </section>
    </div>
  );
}
