"use client";

import { type ReactNode, startTransition, useActionState, useRef, useState } from "react";
import { Field, Textarea, useToast, WizardModal } from "@/components/ui";
import { ConfirmationMfa, demandeMfa } from "@/features/commun/confirmation-mfa";
import { useT } from "@/i18n/client";
import { useOuvertureDemandee } from "@/lib/ouverture-demandee";

/** Bouton secondaire des opérations. */
export const BOUTON_OPERATION =
  "flex h-9 items-center gap-1.5 rounded bg-surface-container px-3.5 font-label-md text-label-md text-on-surface transition-colors hover:bg-surface-container-high disabled:opacity-50";
/** Petit bouton des opérations en ligne. */
export const PETIT_BOUTON_OPERATION =
  "flex h-8 items-center gap-1.5 rounded bg-surface-container px-3 font-label-sm text-label-sm font-semibold text-primary-container transition-colors hover:bg-secondary-container/50 disabled:opacity-50";

/** État commun des opérations (erreur, message de réussite, compteur d’envois). */
export type EtatOperation = { erreur?: string; ok?: string; envoi?: number };
type Action = (e: EtatOperation, f: FormData) => Promise<EtatOperation>;

/**
 * Bouton + fenêtre + formulaire d’une opération, dans la fenêtre partagée de l’application (`WizardModal`, une étape ou plusieurs).
 * Le formulaire n’est pas réinitialisé en cas d’erreur (envoi par `startTransition`).
 */
export function Operation({
  declencheur,
  titre,
  description,
  action,
  caches,
  envoi,
  iconeEnvoi,
  toast: titreToast,
  apres,
  iconeFenetre,
  ouvrirSi,
  etapes,
  controle,
  children,
}: {
  declencheur: (ouvrir: () => void) => ReactNode;
  titre: string;
  description?: string;
  action: Action;
  caches: Record<string, string>;
  envoi: string;
  iconeEnvoi: string;
  toast: string;
  /** Après une réussite (par exemple recharger la page dans la nouvelle langue). */
  apres?: () => void;
  /** Icône d’en-tête de la fenêtre (par défaut, celle du bouton d’envoi). */
  iconeFenetre?: string;
  /** Ouvre la fenêtre au chargement si l’adresse contient `?ouvrir=<ouvrirSi>`. */
  ouvrirSi?: string;
  /** Plusieurs étapes au lieu de `children` : l’envoi se fait depuis la dernière. */
  etapes?: { id: string; label: string; description?: string; content: ReactNode }[];
  /** Ouverture pilotée de l’extérieur (ex. depuis un menu de ligne) au lieu du déclencheur. */
  controle?: { ouvert: boolean; changer: (ouvert: boolean) => void };
  children?: ReactNode;
}) {
  const t = useT();
  const toast = useToast();
  const [ouvertLocal, setOuvertLocal] = useState(false);
  const ouvert = controle?.ouvert ?? ouvertLocal;
  const setOuvert = controle?.changer ?? setOuvertLocal;
  useOuvertureDemandee(ouvrirSi, () => setOuvert(true));
  const [etat, agir, enCours] = useActionState<EtatOperation, FormData>(async (precedent, form) => {
    const suivant = await action(precedent, form);
    if (suivant.ok) {
      setOuvert(false);
      toast({
        title: titreToast,
        description: t(suivant.ok),
        tone: "success",
      });
      apres?.();
    }
    return suivant;
  }, {});
  // Dernier envoi, relancé tel quel une fois le second facteur confirmé.
  const dernierEnvoi = useRef<FormData | null>(null);
  const envoyer = (form: FormData) => {
    dernierEnvoi.current = form;
    startTransition(() => agir(form));
  };
  const id = `op-${titre.replace(/\W+/g, "-")}-${Object.values(caches).join("-")}`;
  return (
    <>
      {declencheur(() => setOuvert(true))}
      <WizardModal
        open={ouvert}
        onClose={() => setOuvert(false)}
        title={titre}
        description={description}
        icon={iconeFenetre ?? iconeEnvoi}
        onSubmit={envoyer}
        submitting={enCours}
        error={
          etat.erreur && (
            <div className="flex flex-col gap-space-sm">
              <p role="alert" className="rounded-lg bg-error-container p-space-sm text-body-sm text-on-error-container">
                {t(etat.erreur)}
              </p>
              {demandeMfa(etat.erreur) && <ConfirmationMfa key={etat.erreur} id={id} relancer={() => dernierEnvoi.current && envoyer(dernierEnvoi.current)} />}
            </div>
          )
        }
        steps={(etapes ?? [{ id: "formulaire", label: titre, content: children }]).map((e, i, liste) => ({
          ...e,
          ...(i === liste.length - 1 ? { nextLabel: envoi, nextIcon: iconeEnvoi } : {}),
          content: (
            <>
              {i === 0 && Object.entries(caches).map(([nom, valeur]) => <input key={nom} type="hidden" name={nom} value={valeur} />)}
              {e.content}
            </>
          ),
        }))}
      />
    </>
  );
}

export function Motif({ id, label = "Motif", requis = true, aide }: { id: string; label?: string; requis?: boolean; aide?: string }) {
  const t = useT();
  return (
    <Field label={label} required={requis} htmlFor={id} hint={aide ?? (requis ? t("20 caractères au moins.") : t("Facultatif."))}>
      <Textarea id={id} name="reason" required={requis} minLength={requis ? 20 : undefined} />
    </Field>
  );
}
