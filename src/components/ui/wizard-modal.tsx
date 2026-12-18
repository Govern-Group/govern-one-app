"use client";

import { type FormEvent, type ReactNode, useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { Icon } from "./icon";
import { Modal } from "./overlay";
import { Tr, useT } from "@/i18n/client";

export type WizardStep = {
  id: string;
  /** Libellé court, dans la barre d’étapes. */
  label: string;
  /** Sous-titre de la fenêtre pendant cette étape (sinon la description générale). */
  description?: string;
  content: ReactNode;
  /**
   * Contrôle propre à l’étape, après celui des champs natifs (`required`, `pattern`…) de l’étape :
   * renvoie un message pour rester sur l’étape.
   */
  validate?: (form: FormData) => string | null | undefined;
  /** Bouton principal : « Suivant » par défaut, libellé d’envoi à la dernière étape. */
  nextLabel?: string;
  nextIcon?: string;
  /** Bouton principal désactivé (simulation en cours ou en erreur, choix qui mène ailleurs…). */
  blocked?: boolean;
  /** Remplace « Précédent » : par exemple « Corriger le fichier » qui ramène à la première étape. */
  back?: { label: string; to: string; icon?: string };
};

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  /** Icône de l’en-tête de la fenêtre (Material Symbols). */
  icon?: string;
  steps: WizardStep[];
  /** Envoi, depuis la dernière étape : toutes les valeurs du formulaire, toutes étapes confondues. */
  onSubmit: (form: FormData) => void;
  submitting?: boolean;
  /** Erreur d’envoi, affichée au-dessus des boutons (hors du formulaire : une confirmation MFA peut y figurer). */
  error?: ReactNode;
  /** Écran final après réussite : remplace les étapes et les boutons. */
  done?: ReactNode;
  /** À chaque arrivée sur une étape, avec les valeurs du moment (lancer une simulation, préremplir…). */
  onStepChange?: (id: string, form: FormData) => void;
  className?: string;
};

/**
 * Fenêtre de formulaire commune à toute l’application, en une ou plusieurs étapes.
 * Avec une seule étape : formulaire simple, sans barre d’étapes ni « Précédent » (même en-tête, mêmes boutons).
 * Un seul `<form>` englobe toutes les étapes : les étapes masquées gardent leurs valeurs (fichiers compris),
 * « Suivant » ne vérifie que les champs de l’étape affichée, l’envoi rassemble tout.
 */
export function WizardModal({ open, onClose, title, description, icon, steps, onSubmit, submitting, error, done, onStepChange, className }: Props) {
  const t = useT();
  const formId = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [index, setIndex] = useState(0);
  const [atteinte, setAtteinte] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const etape = steps[Math.min(index, steps.length - 1)];
  const derniere = index === steps.length - 1;
  const plusieurs = steps.length > 1;

  // Nouvelle ouverture : on repart de la première étape, formulaire vide.
  const [ouvertureVue, setOuvertureVue] = useState(open);
  const [generation, setGeneration] = useState(0);
  if (open !== ouvertureVue) {
    setOuvertureVue(open);
    if (open) {
      setIndex(0);
      setAtteinte(0);
      setMessage(null);
      setGeneration((g) => g + 1);
    }
  }

  const prevenir = useRef(onStepChange);
  useEffect(() => {
    prevenir.current = onStepChange;
  });
  const aller = (i: number) => {
    setIndex(i);
    setAtteinte((a) => Math.max(a, i));
    setMessage(null);
    if (formRef.current) prevenir.current?.(steps[i].id, new FormData(formRef.current));
  };

  /** Champs natifs de l’étape affichée, puis contrôle propre à l’étape. */
  const etapeValide = (form: HTMLFormElement) => {
    const zone = form.querySelector<HTMLFieldSetElement>(`fieldset[data-step="${etape.id}"]`);
    const invalide = zone && ([...zone.elements].find((e) => "checkValidity" in e && !(e as HTMLInputElement).checkValidity()) as HTMLInputElement | undefined);
    if (invalide) {
      invalide.reportValidity();
      return false;
    }
    const probleme = etape.validate?.(new FormData(form));
    setMessage(probleme ? t(probleme) : null);
    return !probleme;
  };

  const avancer = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (etape.blocked || submitting || !etapeValide(form)) return;
    if (derniere) onSubmit(new FormData(form));
    else aller(index + 1);
  };

  const retour = etape.back ? { ...etape.back, i: steps.findIndex((s) => s.id === etape.back?.to) } : { label: "Précédent", icon: "arrow_back", i: index - 1 };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={
        <span className="flex items-center gap-space-md">
          {icon && (
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest-tint text-primary-container">
              <Icon name={icon} />
            </span>
          )}
          <Tr>{title}</Tr>
        </span>
      }
      description={done ? undefined : (etape.description ?? description)}
      className={cn(!/(^|\s)max-w-/.test(className ?? "") && (plusieurs ? "max-w-3xl" : "max-w-xl"), className)}
      footer={
        done ? undefined : (
          <>
            {plusieurs && <span className="mr-auto text-mini text-outline tabular">{t("Étape {n} sur {total}", { n: index + 1, total: steps.length })}</span>}
            <Button type="button" variant="ghost" onClick={onClose}>
              {t("Annuler")}
            </Button>
            {(index > 0 || etape.back) && retour.i >= 0 && (
              <Button type="button" variant="secondary" icon={retour.icon ?? "arrow_back"} onClick={() => aller(retour.i)} disabled={submitting}>
                {t(retour.label)}
              </Button>
            )}
            <Button type="submit" form={formId} iconRight={etape.nextIcon ?? (derniere ? "check" : "arrow_forward")} disabled={etape.blocked || submitting}>
              {submitting ? t("Envoi…") : t(etape.nextLabel ?? (derniere ? "Enregistrer" : "Suivant"))}
            </Button>
          </>
        )
      }
    >
      {done ? (
        done
      ) : (
        <div className="flex flex-col gap-space-lg">
          {plusieurs && (
            <ol className="-mt-space-xs flex items-center gap-space-sm border-b border-surface-container pb-space-md">
              {steps.map((s, i) => {
                const fait = i < index;
                const ici = i === index;
                const accessible = i <= atteinte && !ici && !submitting;
                return (
                  <li key={s.id} aria-current={ici ? "step" : undefined} className={cn("flex min-w-0 items-center gap-space-sm", i < steps.length - 1 && "flex-1")}>
                    <button type="button" disabled={!accessible} onClick={() => aller(i)} className={cn("flex min-w-0 items-center gap-space-sm", accessible ? "cursor-pointer" : "cursor-default")}>
                      <span
                        className={cn(
                          "flex h-6.5 w-6.5 shrink-0 items-center justify-center rounded-full border-(length:--bordure-appuyee) text-mini font-bold tabular",
                          fait
                            ? "border-forest-secondary bg-forest-secondary text-on-primary"
                            : ici
                              ? "border-forest-secondary bg-surface-container-lowest text-primary-container"
                              : "border-line bg-canvas text-outline",
                        )}
                      >
                        {fait ? <Icon name="check" size="sm" /> : i + 1}
                      </span>
                      <span className={cn("truncate text-body-sm", ici ? "font-semibold text-ink" : fait ? "font-medium text-forest-secondary" : "font-medium text-outline")}>{t(s.label)}</span>
                    </button>
                    {i < steps.length - 1 && <span aria-hidden className={cn("h-0.5 min-w-4 flex-1 rounded-full", fait ? "bg-forest-secondary" : "bg-line")} />}
                  </li>
                );
              })}
            </ol>
          )}

          <form id={formId} key={generation} ref={formRef} onSubmit={avancer} noValidate>
            {steps.map((s) => (
              <fieldset key={s.id} data-step={s.id} hidden={s.id !== etape.id} disabled={submitting} className="m-0 flex min-w-0 flex-col gap-space-lg border-0 p-0">
                {s.content}
              </fieldset>
            ))}
          </form>

          {message && (
            <p role="alert" className="rounded-lg bg-error-container p-space-sm text-body-sm text-on-error-container">
              {message}
            </p>
          )}
          {error}
        </div>
      )}
    </Modal>
  );
}
