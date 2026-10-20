"use client";

import { useState } from "react";
import { Button, Icon, Modal, useToast } from "@/components/ui";
import type { Tiers } from "@/types/tiers";

/**
 * Bouton « Lancer réévaluation » : confirme l'envoi du questionnaire de réévaluation au tiers,
 * puis ouvre le questionnaire externe sécurisé tel que le tiers le recevra.
 */
export function LancerReevaluation({ destinataire, className }: { destinataire: Tiers; className: string }) {
  const [ouvert, setOuvert] = useState(false);
  const toast = useToast();
  const lien = destinataire.questionnaireToken ? `/externe/questionnaire/${destinataire.questionnaireToken}` : null;
  return (
    <>
      <button type="button" className={className} onClick={() => setOuvert(true)}>
        <Icon name="campaign" size="sm" className="text-secondary" />
        <span>Lancer réévaluation</span>
      </button>
      <Modal
        open={ouvert}
        onClose={() => setOuvert(false)}
        title="Lancer une réévaluation"
        description="Envoi du questionnaire de due diligence annuelle (BCEAO Art. 52)"
        footer={
          <>
            <Button variant="secondary" onClick={() => setOuvert(false)}>
              Annuler
            </Button>
            {lien ? (
              <Button
                href={lien}
                icon="send"
                onClick={() => toast({ title: "Questionnaire envoyé", description: `Lien sécurisé transmis à ${destinataire.nom}.` })}
              >
                Envoyer le questionnaire
              </Button>
            ) : (
              <Button
                icon="send"
                onClick={() => {
                  setOuvert(false);
                  toast({ title: "Questionnaire envoyé", description: `Lien sécurisé transmis à ${destinataire.nom}.` });
                }}
              >
                Envoyer le questionnaire
              </Button>
            )}
          </>
        }
      >
        <dl className="grid grid-cols-3 gap-x-space-md gap-y-space-sm text-body-sm">
          <dt className="text-outline">Tiers</dt>
          <dd className="col-span-2 font-semibold text-on-surface">{destinataire.nom}</dd>
          <dt className="text-outline">Référence</dt>
          <dd className="col-span-2 text-on-surface tabular">TIER-ID {destinataire.numero}</dd>
          <dt className="text-outline">Questionnaire</dt>
          <dd className="col-span-2 text-on-surface">{destinataire.dossier.nombreQuestions} questions — 4 piliers d&apos;évaluation</dd>
          <dt className="text-outline">Échéance de retour</dt>
          <dd className="col-span-2 text-on-surface tabular">30 jours</dd>
        </dl>
      </Modal>
    </>
  );
}
