"use client";

import { type FormEvent, startTransition, useActionState, useEffect, useRef } from "react";
import { Button, Input } from "@/components/ui";
import { confirmerMfaRecente, type EtatMfa } from "./actions-mfa";
import { useT } from "@/i18n/client";

/** Une erreur d’API qui demande une confirmation récente du second facteur. */
export const demandeMfa = (erreur?: string) => !!erreur && /second facteur|MFA|authentification forte/i.test(erreur);

/**
 * Confirmation du second facteur dans une fenêtre d’opération : code à 6 chiffres, puis l’opération est renvoyée
 * d’elle-même si `relancer` est fourni (sinon, la personne la renvoie).
 * Rendu hors de tout `<form>` (formulaires imbriqués interdits) ; le code est envoyé par un formulaire associé.
 */
export function ConfirmationMfa({ id, relancer }: { id: string; relancer?: () => void }) {
  const t = useT();
  const [etat, agir, enCours] = useActionState<EtatMfa, FormData>(confirmerMfaRecente, {});
  // Une seule relance par confirmation réussie.
  const relance = useRef(false);
  useEffect(() => {
    if (etat.ok && relancer && !relance.current) {
      relance.current = true;
      relancer();
    }
  }, [etat.ok, relancer]);
  const soumettre = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    startTransition(() => agir(form));
  };
  if (etat.ok)
    return (
      <p role="status" className="rounded-lg bg-success-tint p-space-sm text-body-sm text-success">
        {relancer ? t("Second facteur confirmé : envoi de l’opération…") : t("Second facteur confirmé pour 10 minutes : renvoyez l’opération.")}
      </p>
    );
  return (
    <form id={`mfa-${id}`} onSubmit={soumettre} className="flex flex-col gap-space-xs rounded-lg bg-surface-container-low p-space-sm">
      <label htmlFor={`code-${id}`} className="font-label-md text-label-md text-on-surface">
        {t("Code de votre application d’authentification")}
      </label>
      <div className="flex gap-space-sm">
        <Input id={`code-${id}`} name="code" inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" maxLength={6} required className="w-40 tabular" />
        <Button type="submit" variant="secondary" icon="verified_user" disabled={enCours}>
          {enCours ? t("Vérification…") : t("Confirmer")}
        </Button>
      </div>
      {etat.erreur && (
        <p role="alert" className="text-body-sm text-error">
          {etat.erreur}
        </p>
      )}
    </form>
  );
}
