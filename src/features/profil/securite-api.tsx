"use client";

import { startTransition, useActionState, type FormEvent } from "react";
import { Badge, Button, Field, Icon, Input, useToast } from "@/components/ui";
import type { ProfilReel, SessionReelle } from "@/lib/api/profil-reel";
import { configurerMfa, fermerSession, type EtatMfa, type EtatSession } from "./actions-profil";

/** Soumission sans réinitialiser le formulaire ; le bouton cliqué (name/value) est transmis. */
function soumettre(agir: (f: FormData) => void) {
  return (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const bouton = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    if (bouton?.name) form.set(bouton.name, bouton.value);
    startTransition(() => agir(form));
  };
}

/** Double authentification : état, puis enrôlement (clé + lien `otpauth://`) et activation par code. */
export function MfaApi({ mfa }: { mfa: ProfilReel["mfa"] }) {
  const [etat, agir, enCours] = useActionState<EtatMfa, FormData>(configurerMfa, {});

  if (etat.etape === "codes") {
    return (
      <div className="flex flex-col gap-space-sm rounded-lg bg-success-tint p-space-md">
        <p className="flex items-center gap-space-xs text-body-sm font-semibold text-on-surface">
          <Icon name="verified_user" className="text-success" /> Double authentification activée
        </p>
        <p className="text-mini text-on-surface-variant">
          Vos codes de secours ne s’affichent qu’une fois. Conservez-les hors de votre téléphone : chacun permet une connexion si vous perdez l’accès à l’application.
        </p>
        <ul className="grid grid-cols-2 gap-space-xs rounded bg-surface-container-lowest p-space-sm">
          {etat.codes?.map((c) => (
            <li key={c} className="font-mono text-body-sm font-semibold text-primary tabular">
              {c}
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-space-sm rounded-lg bg-surface-container-low p-space-md">
      <div className="flex items-start justify-between gap-space-md">
        <div className="flex items-start gap-space-sm">
          <Icon name="key" className="mt-0.5 text-primary-container" />
          <div>
            <p className="text-body-sm font-semibold text-on-surface">Double authentification (application TOTP)</p>
            {mfa.active ? (
              <p className="text-mini text-on-surface-variant">
                Active depuis le {mfa.activeLe} · {mfa.codesRestants} code{mfa.codesRestants > 1 ? "s" : ""} de secours restant{mfa.codesRestants > 1 ? "s" : ""}
              </p>
            ) : (
              <p className={mfa.enRetard ? "text-mini font-semibold text-error" : "text-mini text-on-surface-variant"}>
                Obligatoire pour votre organisation
                {mfa.avant && (mfa.enRetard ? ` : délai dépassé depuis le ${mfa.avant}` : ` : à activer avant le ${mfa.avant}`)}.
              </p>
            )}
          </div>
        </div>
        <Badge tone={mfa.active ? "success" : "warning"} size="xs">
          {mfa.active ? "Active" : "Inactive"}
        </Badge>
      </div>

      {!mfa.active && (
        <form onSubmit={soumettre(agir)} className="flex flex-col gap-space-sm">
          {etat.etape === "enrolement" ? (
            <>
              <div className="space-y-space-xs rounded bg-surface-container-lowest p-space-sm text-body-sm">
                <p className="text-on-surface-variant">Ajoutez le compte dans votre application d’authentification avec cette clé :</p>
                <p className="font-semibold break-all text-primary tabular">{etat.secret}</p>
                {etat.otpauthUri && (
                  <a href={etat.otpauthUri} className="text-secondary underline">
                    Ouvrir dans l’application d’authentification
                  </a>
                )}
              </div>
              <Field label="Code affiché par l’application" htmlFor="mfa-code" required>
                <Input id="mfa-code" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} required className="tabular tracking-widest" />
              </Field>
              <Button type="submit" name="etape" value="activer" size="sm" icon="verified_user" disabled={enCours} className="self-start">
                {enCours ? "Vérification…" : "Activer"}
              </Button>
            </>
          ) : (
            <Button type="submit" name="etape" value="commencer" size="sm" variant="secondary" icon="qr_code_2" disabled={enCours} className="self-start">
              {enCours ? "Préparation…" : "Configurer maintenant"}
            </Button>
          )}
          {etat.erreur && (
            <p role="alert" className="rounded-lg bg-error-container p-space-sm text-body-sm text-on-error-container">
              {etat.erreur}
            </p>
          )}
        </form>
      )}
    </div>
  );
}

/** Sessions ouvertes : fermer une autre session, ou toutes sauf celle-ci. */
export function SessionsApi({ sessions }: { sessions: SessionReelle[] }) {
  const toast = useToast();
  const [, agir, enCours] = useActionState<EtatSession, FormData>(async (precedent, form) => {
    const suivant = await fermerSession(precedent, form);
    toast(suivant.ok ? { title: "Sessions", description: suivant.ok, tone: "success" } : { title: "Sessions", description: suivant.erreur ?? "", tone: "danger" });
    return suivant;
  }, {});
  const autres = sessions.filter((s) => !s.courante).length;
  return (
    <div className="flex flex-col gap-space-sm">
      <ul className="flex flex-col divide-y divide-line">
        {sessions.map((s) => (
          <li key={s.id} className="flex items-start gap-space-md py-space-md first:pt-0 last:pb-0">
            <Icon name={s.icone} size="lg" className="mt-0.5 text-on-surface-variant" />
            <div className="min-w-0 flex-1">
              <p className="text-body-sm font-semibold text-on-surface">{s.appareil}</p>
              <p className="text-mini text-on-surface-variant">
                Ouverte le {s.ouverte} · dernière activité {s.activite}
              </p>
              {!s.mfa && <p className="text-mini text-on-surface-variant">Sans second facteur</p>}
            </div>
            {s.courante ? (
              <Badge tone="success" size="xs">
                Session en cours
              </Badge>
            ) : (
              <form onSubmit={soumettre(agir)}>
                <input type="hidden" name="sid" value={s.id} />
                <button type="submit" disabled={enCours} className="shrink-0 text-body-sm font-semibold text-danger hover:underline disabled:opacity-60">
                  Fermer
                </button>
              </form>
            )}
          </li>
        ))}
      </ul>
      {autres > 1 && (
        <form onSubmit={soumettre(agir)}>
          <input type="hidden" name="toutes" value="1" />
          <Button type="submit" size="sm" variant="ghost" icon="logout" disabled={enCours}>
            Fermer mes {autres} autres sessions
          </Button>
        </form>
      )}
    </div>
  );
}
