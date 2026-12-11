"use client";

import { useRouter } from "next/navigation";
import { Icon } from "@/components/ui";
import { Recap, useConfirmation } from "@/features/commun/confirmation";
import type { Tiers } from "@/types/tiers";
import { useT } from "@/i18n/client";

/**
 * Bouton « Lancer réévaluation » : confirme l'envoi du questionnaire de réévaluation au tiers
 * dans la fenêtre partagée, puis ouvre le questionnaire externe sécurisé tel que le tiers le recevra.
 */
export function LancerReevaluation({
  destinataire,
  className,
}: {
  destinataire: Tiers;
  className: string;
}) {
  const t = useT();
  const router = useRouter();
  const { confirmer, fenetre } = useConfirmation();
  const lien = destinataire.questionnaireToken
    ? `/externe/questionnaire/${destinataire.questionnaireToken}`
    : null;
  return (
    <>
      <button
        type="button"
        className={className}
        onClick={() =>
          confirmer({
            titre: "Lancer une réévaluation",
            description:
              "Envoi du questionnaire de due diligence annuelle (BCEAO Art. 52)",
            icone: "campaign",
            envoi: "Envoyer le questionnaire",
            toast: "Questionnaire envoyé",
            detail: t("Lien sécurisé transmis à {nom}.", { nom: destinataire.nom }),
            recapitulatif: (
              <Recap
                lignes={[
                  ["Tiers", destinataire.nom],
                  [
                    "Référence",
                    t("TIER-ID {numero}", { numero: destinataire.numero }),
                  ],
                  [
                    "Questionnaire",
                    t("{nombreQuestions} questions · 4 piliers d'évaluation", {
                      nombreQuestions: destinataire.dossier.nombreQuestions,
                    }),
                  ],
                  ["Échéance de retour", "30 jours"],
                ]}
              />
            ),
            apres: () => {
              if (lien) router.push(lien);
            },
          })
        }
      >
        <Icon name="campaign" size="sm" className="text-secondary" />
        <span>{t("Lancer réévaluation")}</span>
      </button>
      {fenetre}
    </>
  );
}
