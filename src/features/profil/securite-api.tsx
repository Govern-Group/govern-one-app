"use client";

import { startTransition, useActionState, type FormEvent } from "react";
import { Badge, Button, Field, Icon, Input, useToast } from "@/components/ui";
import type { ProfilReel, SessionReelle } from "@/lib/api/profil-reel";
import { configurerMfa, fermerSession, type EtatMfa, type EtatSession } from "./actions-profil";
import { useLangue, useT } from "@/i18n/client";

/** Horodatage « 17/12/2026 à 11:46 » mis en forme selon la langue (« at » en anglais). */
function useHorodatage() {
  const langue = useLangue();
  return (s: string) => (langue === "en" ? s.replace(" à ", " at ") : s);
}
import { QrEnrolement } from "@/features/auth/qr-enrolement";
import { CodesSecours } from "@/features/auth/codes-secours";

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
  const t = useT();
  const h = useHorodatage();
  const [etat, agir, enCours] = useActionState<EtatMfa, FormData>(configurerMfa, {});

  if (etat.etape === "codes") {
    return (
      <div className="flex flex-col gap-space-sm rounded-xl bg-success-tint p-space-md">
        <p className="flex items-center gap-space-xs text-body-sm font-semibold text-on-surface">
          <Icon name="verified_user" className="text-success" /> {t("Double authentification activée")}
        </p>
        <p className="text-mini text-on-surface-variant">
          {t("Vos codes de secours ne s’affichent qu’une fois. Conservez-les hors de votre téléphone : chacun permet une connexion si vous perdez l’accès à l’application.")}
        </p>
        <CodesSecours codes={etat.codes ?? []} className="bg-surface-container-lowest" />
      </div>
    );
  }

  return (
    <div className={mfa.active ? "flex flex-col gap-space-sm rounded-xl bg-forest-tint p-space-md" : "flex flex-col gap-space-sm rounded-xl border border-warning-line bg-warning-tint p-space-md"}>
      <div className="flex items-start justify-between gap-space-md">
        <div className="flex min-w-0 items-start gap-space-md">
          <span
            className={
              mfa.active
                ? "flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-container text-secondary-fixed"
                : "flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface-container-lowest text-warning"
            }
          >
            <Icon name="key" />
          </span>
          <div className="min-w-0">
            <p className="text-body-sm font-semibold text-primary">{t("Double authentification (application TOTP)")}</p>
            {mfa.active ? (
              <p className="text-body-sm text-on-surface-variant">
                {t("Active depuis le {activeLe}", { activeLe: h(mfa.activeLe) })}
                {" · "}
                {mfa.codesRestants > 1 ? t("{n} codes de secours restants", { n: mfa.codesRestants }) : t("{n} code de secours restant", { n: mfa.codesRestants })}
              </p>
            ) : (
              <p className={mfa.enRetard ? "text-body-sm font-semibold text-error" : "text-body-sm text-on-surface-variant"}>
                {t("Obligatoire pour votre organisation")}
                {mfa.avant && (mfa.enRetard ? t(" : délai dépassé depuis le {avant}", { avant: h(mfa.avant) }) : t(" : à activer avant le {avant}", { avant: h(mfa.avant) }))}.
              </p>
            )}
          </div>
        </div>
        <Badge tone={mfa.active ? "success" : "warning"} size="xs">
          {mfa.active ? t("Active") : t("Inactive")}
        </Badge>
      </div>

      {!mfa.active && (
        <form onSubmit={soumettre(agir)} className="flex flex-col gap-space-sm">
          {etat.etape === "enrolement" ? (
            <>
              {etat.otpauthUri ? (
                <QrEnrolement uri={etat.otpauthUri} secret={etat.secret} />
              ) : (
              <div className="space-y-space-xs rounded-xl bg-surface-container-lowest p-space-sm text-body-sm">
                <p className="text-on-surface-variant">{t("Ajoutez le compte dans votre application d’authentification avec cette clé :")}</p>
                <p className="font-semibold break-all text-primary tabular">{etat.secret}</p>
                {etat.otpauthUri && (
                  <a href={etat.otpauthUri} className="text-secondary underline">
                    {t("Ouvrir dans l’application d’authentification")}
                  </a>
                )}
              </div>
              )}
              <Field label={t("Code affiché par l’application")} htmlFor="mfa-code" required>
                <Input id="mfa-code" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} required className="tabular tracking-widest" />
              </Field>
              <Button type="submit" name="etape" value="activer" size="sm" icon="verified_user" disabled={enCours} className="self-start">
                {enCours ? t("Vérification…") : t("Activer")}
              </Button>
            </>
          ) : (
            <Button type="submit" name="etape" value="commencer" size="sm" variant="secondary" icon="qr_code_2" disabled={enCours} className="self-start">
              {enCours ? t("Préparation…") : t("Configurer maintenant")}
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
  const t = useT();
  const h = useHorodatage();
  const toast = useToast();
  const [, agir, enCours] = useActionState<EtatSession, FormData>(async (precedent, form) => {
    const suivant = await fermerSession(precedent, form);
    toast(suivant.ok ? { title: t("Sessions"), description: suivant.ok, tone: "success" } : { title: t("Sessions"), description: suivant.erreur ?? "", tone: "danger" });
    return suivant;
  }, {});
  const autres = sessions.filter((s) => !s.courante).length;
  return (
    <div className="flex flex-col gap-space-sm">
      <ul className="flex flex-col gap-space-sm">
        {sessions.map((s) => (
          <li
            key={s.id}
            className={
              s.courante ? "flex items-center gap-space-md rounded-xl border border-success-line bg-canvas p-space-sm" : "flex items-center gap-space-md rounded-xl border border-line p-space-sm"
            }
          >
            <span
              className={
                s.courante
                  ? "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-forest-tint text-secondary"
                  : "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-container-low text-on-surface-variant"
              }
            >
              <Icon name={s.icone} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-body-sm font-semibold text-on-surface">{t("{navigateur} sur {systeme}", { navigateur: t(s.navigateur), systeme: t(s.systeme) })}</p>
              <p className="text-body-sm text-on-surface-variant">{t("Ouverte le {ouverte} · dernière activité {activite}", { ouverte: h(s.ouverte), activite: h(s.activite) })}</p>
              {!s.mfa && <p className="text-body-sm text-warning">{t("Sans second facteur")}</p>}
            </div>
            {s.courante ? (
              <Badge tone="success" size="xs" className="shrink-0">
                {t("Session en cours")}
              </Badge>
            ) : (
              <form onSubmit={soumettre(agir)}>
                <input type="hidden" name="sid" value={s.id} />
                <button
                  type="submit"
                  disabled={enCours}
                  className="h-8 shrink-0 rounded-xl border border-danger-line bg-surface-container-lowest px-space-sm text-body-sm font-semibold text-danger transition-colors hover:bg-danger-tint disabled:opacity-60"
                >
                  {t("Fermer")}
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
            {t("Fermer mes {autres} autres sessions", { autres })}
          </Button>
        </form>
      )}
    </div>
  );
}
