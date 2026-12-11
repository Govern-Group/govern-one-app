"use client";

import { type ComponentProps, type ReactNode, useState } from "react";
import { Field, Textarea, useToast, WizardModal } from "@/components/ui";
import {
  ChampsOperation,
  type ChampOp,
} from "@/features/commun/operation-champs";
import { useT } from "@/i18n/client";
import { useOuvrirSurAncre } from "./ancre";

/*
 * Confirmation des actions des écrans Suivi et Extensions, comme sur les écrans GRC :
 * chaque bouton ouvre la fenêtre partagée (`WizardModal`), en une étape (confirmation, champs)
 * ou en plusieurs (création guidée), et l’action ne part qu’après validation.
 */

type Ton = "success" | "info" | "warning" | "danger";

export type EtapeConfirmation = {
  id: string;
  label: string;
  description?: string;
  champs?: ChampOp[];
  contenu?: ReactNode;
};

export type DemandeConfirmation = {
  /** Titre de la fenêtre (par défaut, le libellé du bouton). */
  titre: string;
  /** Ce qui va se passer, en une phrase. */
  description?: string;
  icone?: string;
  /** Libellé du bouton d’envoi (par défaut « Confirmer »). */
  envoi?: string;
  /** Notification après validation. */
  toast: string;
  detail?: string;
  ton?: Ton;
  /** Champs d’une confirmation en une étape (sinon : un commentaire facultatif). */
  champs?: ChampOp[];
  /** Contenu libre affiché au-dessus des champs (récapitulatif de l’objet concerné). */
  recapitulatif?: ReactNode;
  /** Plusieurs étapes à la place des champs : barre d’étapes, Précédent / Suivant. */
  etapes?: EtapeConfirmation[];
  /** Après validation (mise à jour de l’écran de démonstration). */
  apres?: (form: FormData) => void;
};

/** Fenêtre de confirmation pilotée par l’état : `confirmer(demande)` l’ouvre, `fenetre` est à rendre une fois. */
export function useConfirmation() {
  const [demande, setDemande] = useState<DemandeConfirmation | null>(null);
  return {
    confirmer: setDemande,
    fenetre: (
      <FenetreConfirmation demande={demande} fermer={() => setDemande(null)} />
    ),
  };
}

function FenetreConfirmation({
  demande,
  fermer,
}: {
  demande: DemandeConfirmation | null;
  fermer: () => void;
}) {
  const t = useT();
  const toast = useToast();
  if (!demande) return null;
  const d = demande;
  const prefixe = `conf-${d.titre.replace(/\W+/g, "-")}`;
  const etapes = d.etapes ?? [
    {
      id: "confirmation",
      label: d.titre,
      champs: d.champs,
      contenu: d.recapitulatif,
    },
  ];
  return (
    <WizardModal
      open
      onClose={fermer}
      title={t(d.titre)}
      description={d.description && t(d.description)}
      icon={d.icone ?? "task_alt"}
      onSubmit={(form) => {
        d.apres?.(form);
        toast({
          title: t(d.toast),
          description: d.detail && t(d.detail),
          tone: d.ton ?? "success",
        });
        fermer();
      }}
      steps={etapes.map((e, i) => ({
        id: e.id,
        label: t(e.label),
        description: e.description && t(e.description),
        ...(i === etapes.length - 1
          ? { nextLabel: d.envoi ?? "Confirmer", nextIcon: d.icone ?? "check" }
          : {}),
        content: (
          <>
            {e.contenu}
            {e.champs?.length ? (
              <ChampsOperation
                champs={e.champs}
                prefixe={`${prefixe}-${e.id}`}
              />
            ) : (
              !d.etapes && (
                <Field
                  label={t("Commentaire")}
                  htmlFor={`${prefixe}-commentaire`}
                  hint={t("Facultatif, conservé dans l’historique.")}
                >
                  <Textarea
                    id={`${prefixe}-commentaire`}
                    name="commentaire"
                    rows={2}
                  />
                </Field>
              )
            )}
          </>
        ),
      }))}
    />
  );
}

/** Bouton qui demande confirmation avant d’agir (remplace un bouton à notification directe). */
export function BoutonConfirme({
  demande,
  children,
  type = "button",
  ancre,
  ...rest
}: Omit<ComponentProps<"button">, "onClick"> & {
  demande: DemandeConfirmation;
  children: ReactNode;
  /** Ancre d’adresse qui ouvre la fenêtre à l’arrivée (actions rapides de la recherche). */
  ancre?: string;
}) {
  const { confirmer, fenetre } = useConfirmation();
  useOuvrirSurAncre(ancre, () => confirmer(demande));
  return (
    <>
      <button type={type} {...rest} onClick={() => confirmer(demande)}>
        {children}
      </button>
      {fenetre}
    </>
  );
}

/** Récapitulatif de l’objet concerné, en tête de la fenêtre. */
export function Recap({ lignes }: { lignes: [string, ReactNode][] }) {
  const t = useT();
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-space-lg gap-y-space-xs rounded-xl bg-surface-container-low p-space-md text-body-sm">
      {lignes.map(([l, v]) => (
        <div key={l} className="contents">
          <dt className="text-on-surface-variant">{t(l)}</dt>
          <dd className="font-semibold text-ink">
            {typeof v === "string" ? t(v) : v}
          </dd>
        </div>
      ))}
    </dl>
  );
}
