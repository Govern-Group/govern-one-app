"use client";

import { useId, useState } from "react";
import { Checkbox, Field, Modal, Textarea } from "@/components/ui";
import type { LigneDecision } from "./elements";
import { dateCourte } from "./outils";
import { useT } from "@/i18n/client";

type Props = { decision: LigneDecision | null; onAnnuler: () => void; onConfirmer: (reference: string, commentaire: string) => void };

function Formulaire({ decision, onAnnuler, onConfirmer }: Props & { decision: LigneDecision }) {
  const tr = useT();
  const t = useT();
  const [commentaire, setCommentaire] = useState("");
  const [preuve, setPreuve] = useState(false);
  const id = useId();
  const restants = decision.livrables.filter((l) => !l.fait).length;
  return (
    <Modal
      open
      onClose={onAnnuler}
      title={t("Constater l'exécution")}
      description={`${decision.reference} · ${decision.intitule}`}
      footer={
        <>
          <button
            type="button"
            onClick={onAnnuler}
            className="flex h-9 items-center rounded-lg bg-surface-container-high px-space-md font-label-md text-label-sm font-semibold text-on-surface transition-colors hover:bg-surface-container"
          >
            {tr("Annuler")}
          </button>
          <button
            type="button"
            disabled={!preuve}
            onClick={() => onConfirmer(decision.reference, commentaire.trim())}
            className="flex h-9 items-center gap-space-xs rounded-lg bg-primary-container px-space-md font-label-md text-label-sm font-semibold text-on-primary transition-colors hover:bg-primary disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-icon-sm">task_alt</span>
            {tr("Marquer exécutée")}
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-space-md">
        <div className="grid grid-cols-2 gap-space-sm rounded-lg bg-surface-container-low p-space-md font-caption text-caption">
          <div>
            <span className="text-on-surface-variant">{t("Porteur")}</span>
            <p className="font-semibold text-on-surface">{decision.porteur}</p>
          </div>
          <div>
            <span className="text-on-surface-variant">{t("Échéance")}</span>
            <p className="tabular font-mono font-semibold text-on-surface">{dateCourte(decision.echeance)}</p>
          </div>
        </div>
        {restants > 0 && (
          <p className="flex items-start gap-space-xs rounded-lg bg-risk-modere px-space-md py-space-sm font-caption text-caption text-risk-modere-fg">
            <span className="material-symbols-outlined text-icon-sm">info</span>
            {restants} livrable{restants > 1 ? "s" : ""} {t("non remis")} {restants > 1 ? t("seront marqués") : t("sera marqué")} {t("comme remis.")}
          </p>
        )}
        <Field label={t("Commentaire d'exécution (facultatif)")} htmlFor={`${id}-commentaire`}>
          <Textarea
            id={`${id}-commentaire`}
            rows={3}
            value={commentaire}
            onChange={(e) => setCommentaire(e.target.value)}
            placeholder={t("Ex. : plan d'actions transmis au SGCB, accusé de réception versé au coffre-fort.")}
          />
        </Field>
        <Checkbox
          id={`${id}-preuve`}
          checked={preuve}
          onChange={(e) => setPreuve(e.target.checked)}
          label={t("Les preuves d'exécution sont versées au coffre-fort numérique")}
          description={t("Condition requise pour l'inscription au registre des délibérations.")}
        />
      </div>
    </Modal>
  );
}

/** Modale de confirmation du constat d'exécution d'une décision. */
export function ModaleExecution(props: Props) {
  if (!props.decision) return null;
  return <Formulaire key={props.decision.reference} {...props} decision={props.decision} />;
}
