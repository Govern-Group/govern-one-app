"use client";

import { useState } from "react";
import { Button, Icon, Modal, useToast } from "@/components/ui";
import type { Tiers } from "@/types/tiers";
import { useT } from "@/i18n/client";

/**
 * Bouton « Lancer réévaluation » : confirme l'envoi du questionnaire de réévaluation au tiers,
 * puis ouvre le questionnaire externe sécurisé tel que le tiers le recevra.
 */
export function LancerReevaluation({ destinataire, className }: { destinataire: Tiers; className: string }) {
  const tr = useT();
  const t = useT();
  const [ouvert, setOuvert] = useState(false);
  const toast = useToast();
  const lien = destinataire.questionnaireToken ? `/externe/questionnaire/${destinataire.questionnaireToken}` : null;
  return (
    <>
      <button type="button" className={className} onClick={() => setOuvert(true)}>
        <Icon name="campaign" size="sm" className="text-secondary" />
        <span>{t("Lancer réévaluation")}</span>
      </button>
      <Modal
        open={ouvert}
        onClose={() => setOuvert(false)}
        title={t("Lancer une réévaluation")}
        description={t("Envoi du questionnaire de due diligence annuelle (BCEAO Art. 52)")}
        footer={
          <>
            <Button variant="secondary" onClick={() => setOuvert(false)}>
              {tr("Annuler")}
            </Button>
            {lien ? (
              <Button href={lien} icon="send" onClick={() => toast({ title: "Questionnaire envoyé", description: `Lien sécurisé transmis à ${destinataire.nom}.` })}>
                {tr("Envoyer le questionnaire")}
              </Button>
            ) : (
              <Button
                icon="send"
                onClick={() => {
                  setOuvert(false);
                  toast({ title: "Questionnaire envoyé", description: `Lien sécurisé transmis à ${destinataire.nom}.` });
                }}
              >
                {tr("Envoyer le questionnaire")}
              </Button>
            )}
          </>
        }
      >
        <dl className="grid grid-cols-3 gap-x-space-md gap-y-space-sm text-body-sm">
          <dt className="text-outline">{t("Tiers")}</dt>
          <dd className="col-span-2 font-semibold text-on-surface">{destinataire.nom}</dd>
          <dt className="text-outline">{t("Référence")}</dt>
          <dd className="col-span-2 text-on-surface tabular">{t("TIER-ID {numero}", { numero: destinataire.numero })}</dd>
          <dt className="text-outline">{t("Questionnaire")}</dt>
          <dd className="col-span-2 text-on-surface">{t("{nombreQuestions} questions · 4 piliers d'évaluation", { nombreQuestions: destinataire.dossier.nombreQuestions })}</dd>
          <dt className="text-outline">{t("Échéance de retour")}</dt>
          <dd className="col-span-2 text-on-surface tabular">{t("30 jours")}</dd>
        </dl>
      </Modal>
    </>
  );
}
