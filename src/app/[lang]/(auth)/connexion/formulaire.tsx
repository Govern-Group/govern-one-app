"use client";

import { useActionState, useState, type ReactNode } from "react";
import Link from "next/link";
import { Button, Field, Icon, Input } from "@/components/ui";
import {
  agir,
  annulerConnexion,
  demanderReinitialisation,
  type EtatConnexion,
} from "./actions";
import { useT } from "@/i18n/client";
import { ChampIcone } from "@/features/auth/champ-icone";
import { QrEnrolement } from "@/features/auth/qr-enrolement";
import { CodesSecours } from "@/features/auth/codes-secours";

function Erreur({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p
      role="alert"
      className="rounded-lg border border-danger/30 bg-danger-tint px-space-md py-space-sm text-body-sm text-danger"
    >
      {message}
    </p>
  );
}

function Titre({ titre, sousTitre }: { titre: string; sousTitre?: string }) {
  return (
    <div className="mb-space-2xl space-y-space-sm [@media(max-height:800px)]:mb-space-lg">
      <h1 className="text-[2.75rem] leading-[1.05] font-bold tracking-[-0.035em] text-forest-darker [@media(max-height:800px)]:text-headline-xl">
        {titre}
      </h1>
      {sousTitre && (
        <p className="text-body-lg text-on-surface-variant">{sousTitre}</p>
      )}
    </div>
  );
}

/** Invitation à créer un compte, sous le formulaire d’identifiants. */
function Garanties() {
  const t = useT();
  return (
    <div className="mt-space-xl flex flex-col gap-space-lg [@media(max-height:800px)]:mt-space-md [@media(max-height:800px)]:gap-space-md">
      <div className="flex items-center gap-3.5 text-caption text-on-surface-variant">
        <span className="h-px flex-1 bg-line" />
        {t("Nouveau sur Govern One ?")}
        <span className="h-px flex-1 bg-line" />
      </div>
      <Link
        href="/inscription"
        className="flex h-13 items-center justify-center rounded-full border border-line text-body-md font-semibold text-forest-darker transition-colors hover:bg-forest-tint"
      >
        {t("Créer un compte")}
      </Link>
    </div>
  );
}

function Annuler() {
  const t = useT();
  return (
    <form action={annulerConnexion}>
      <Button type="submit" variant="link">
        {t("Retour à la page de connexion")}
      </Button>
    </form>
  );
}

/** Parcours de connexion : identifiants, choix de l'organisation, MFA, mot de passe imposé, enrôlement MFA. */
export function FormulaireConnexion({
  suite,
  avis,
  initial,
}: {
  suite: string;
  avis?: string;
  initial?: Pick<EtatConnexion, "etape" | "jeton">;
}) {
  const t = useT();
  const [etat, action, enCours] = useActionState(agir, {
    etape: initial?.etape ?? "identifiants",
    jeton: initial?.jeton,
    suite,
  } satisfies EtatConnexion);
  const reinitialise =
    initial?.etape === "reinitialisation" &&
    etat.etape === "identifiants" &&
    !etat.erreur;
  const [oubli, setOubli] = useState(false);

  if (oubli) return <MotDePasseOublie retour={() => setOubli(false)} />;

  const formulaire = (
    etape: EtatConnexion["etape"],
    libelle: string,
    contenu: ReactNode,
    pied?: ReactNode,
  ) => (
    <>
      <form action={action} className="space-y-space-md">
        <input type="hidden" name="etape" value={etape} />
        <input type="hidden" name="suite" value={suite} />
        {etat.jeton && <input type="hidden" name="jeton" value={etat.jeton} />}
        {contenu}
        <Erreur message={etat.erreur} />
        <Button
          type="submit"
          size="lg"
          className="mt-space-xs h-13! w-full gap-2.5 rounded-full! bg-forest-darker! hover:bg-primary-container!"
          disabled={enCours}
        >
          {enCours ? t("Veuillez patienter…") : t(libelle)}
          {!enCours && <Icon name="arrow_forward" size="md" />}
        </Button>
      </form>
      {pied ?? <Annuler />}
    </>
  );

  switch (etat.etape) {
    case "client":
      return formulaire(
        "client",
        "Continuer",
        <>
          <Titre
            titre={t("Choisir l’organisation")}
            sousTitre={t("Votre compte donne accès à plusieurs organisations.")}
          />
          <input type="hidden" name="email" value={etat.email ?? ""} />
          <fieldset className="space-y-space-xs">
            {etat.clients?.map((c, i) => (
              <label
                key={c.tenantId}
                className="flex cursor-pointer items-center gap-space-sm rounded-lg border border-outline-variant/70 p-space-md text-body-sm hover:bg-surface-container-low"
              >
                <input
                  type="radio"
                  name="tenantId"
                  value={c.tenantId}
                  defaultChecked={i === 0}
                  className="accent-primary-container"
                />
                {c.companyName}
              </label>
            ))}
          </fieldset>
          <Field
            label={t("Mot de passe")}
            htmlFor="password"
            required
            hint={t(
              "Confirmez votre mot de passe pour l’organisation choisie.",
            )}
          >
            <Input
              className="h-12! rounded-full! text-body-md!"
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
          </Field>
        </>,
      );

    case "mfa":
      return formulaire(
        "mfa",
        "Valider",
        <>
          <Titre
            titre={t("Vérification en deux étapes")}
            sousTitre={t(
              "Saisissez le code à 6 chiffres de votre application d’authentification, ou un code de secours.",
            )}
          />
          <Field label={t("Code")} htmlFor="code" required>
            <Input
              id="code"
              name="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus
              required
              className="h-14! rounded-full! text-center text-headline-sm! tabular tracking-[0.4em]"
            />
          </Field>
        </>,
      );

    case "mot-de-passe":
      return formulaire(
        "mot-de-passe",
        "Enregistrer et continuer",
        <>
          <Titre
            titre={t("Choisir votre mot de passe")}
            sousTitre={t(
              "Le mot de passe actuel a été fixé par un administrateur : choisissez le vôtre (12 caractères au moins).",
            )}
          />
          <Field label={t("Nouveau mot de passe")} htmlFor="nouveau" required>
            <Input
              className="h-12! rounded-full! text-body-md!"
              id="nouveau"
              name="nouveau"
              type="password"
              autoComplete="new-password"
              minLength={12}
              required
            />
          </Field>
          <Field label={t("Confirmation")} htmlFor="confirmation" required>
            <Input
              className="h-12! rounded-full! text-body-md!"
              id="confirmation"
              name="confirmation"
              type="password"
              autoComplete="new-password"
              minLength={12}
              required
            />
          </Field>
        </>,
      );

    case "enrolement":
      return formulaire(
        "enrolement",
        "Activer",
        <>
          <Titre
            titre={t("Activer la vérification en deux étapes")}
            sousTitre={t(
              "Elle est obligatoire pour votre organisation. Scannez le QR code avec votre application d’authentification, puis saisissez le code affiché.",
            )}
          />
          {etat.enrolement && (
            <QrEnrolement uri={etat.enrolement.otpauthUri} secret={etat.enrolement.secret} />
          )}
          <Field label={t("Code")} htmlFor="code" required>
            <Input
              id="code"
              name="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              required
              className="h-14! rounded-full! text-center text-headline-sm! tabular tracking-[0.4em]"
            />
          </Field>
        </>,
      );

    case "invitation":
    case "reinitialisation":
      return formulaire(
        etat.etape,
        etat.etape === "invitation"
          ? "Activer mon compte"
          : "Enregistrer le mot de passe",
        <>
          <Titre
            titre={
              etat.etape === "invitation"
                ? t("Bienvenue sur Govern One")
                : t("Nouveau mot de passe")
            }
            sousTitre={
              etat.etape === "invitation"
                ? t(
                    "Choisissez votre mot de passe (12 caractères au moins) pour activer votre compte.",
                  )
                : t(
                    "Choisissez un nouveau mot de passe (12 caractères au moins). Toutes vos sessions ouvertes seront fermées.",
                  )
            }
          />
          <Field label={t("Mot de passe")} htmlFor="nouveau" required>
            <Input
              className="h-12! rounded-full! text-body-md!"
              id="nouveau"
              name="nouveau"
              type="password"
              autoComplete="new-password"
              minLength={12}
              required
            />
          </Field>
          <Field label={t("Confirmation")} htmlFor="confirmation" required>
            <Input
              className="h-12! rounded-full! text-body-md!"
              id="confirmation"
              name="confirmation"
              type="password"
              autoComplete="new-password"
              minLength={12}
              required
            />
          </Field>
        </>,
      );

    case "codes-secours":
      return (
        <div className="space-y-space-md">
          <Titre
            titre={t("Codes de secours")}
            sousTitre={t(
              "Ils ne seront affichés qu’une fois. Conservez-les hors de votre téléphone : chacun permet une connexion si vous perdez l’accès à l’application.",
            )}
          />
          <CodesSecours codes={etat.codesSecours ?? []} />
          <Button href={suite} size="lg" className="h-13! w-full rounded-full! bg-forest-darker! hover:bg-primary-container!">
            {t("J’ai conservé mes codes")}
          </Button>
        </div>
      );

    default:
      return formulaire(
        "identifiants",
        "Se connecter",
        <>
          <Titre
            titre={t("Connexion")}
            sousTitre={t("Votre espace de gouvernance, de risques et de conformité.")}
          />
          {(avis || reinitialise) && (
            <p className="rounded-lg bg-info-tint px-space-md py-space-sm text-body-sm text-on-surface">
              {reinitialise
                ? t("Mot de passe enregistré : connectez-vous avec le nouveau.")
                : avis}
            </p>
          )}
          <ChampIcone
            id="email"
            name="email"
            type="email"
            icone="mail"
            label={t("Adresse e-mail")}
            placeholder="prenom.nom@institution.com"
            autoComplete="username"
            defaultValue={etat.email}
            required
          />
          <ChampIcone
            id="password"
            name="password"
            type="password"
            icone="lock"
            label={t("Mot de passe")}
            autoComplete="current-password"
            required
          />
          <div className="-mt-space-xs flex justify-end">
            <button
              type="button"
              onClick={() => setOubli(true)}
              className="text-body-sm font-medium text-secondary hover:text-primary-container"
            >
              {t("Mot de passe oublié ?")}
            </button>
          </div>
        </>,
        <Garanties />,
      );
  }
}

function MotDePasseOublie({ retour }: { retour: () => void }) {
  const t = useT();
  const [etat, action, enCours] = useActionState(demanderReinitialisation, {
    envoye: false,
  });
  return (
    <form action={action} className="space-y-space-md">
      <Titre
        titre={t("Mot de passe oublié")}
        sousTitre={t(
          "Entrez votre e-mail enregistré et nous vous enverrons le lien pour réinitialiser votre mot de passe.",
        )}
      />
      {etat.envoye ? (
        <p className="rounded-lg bg-success-tint px-space-md py-space-sm text-body-sm text-on-surface">
          {t(
            "Si un compte existe pour cette adresse, un lien valable 60 minutes vient d’être envoyé.",
          )}
        </p>
      ) : (
        <>
          <Field label={t("Adresse e-mail")} htmlFor="email-oubli" required>
            <Input
              className="h-12! rounded-full! text-body-md!"
              id="email-oubli"
              name="email"
              type="email"
              icon="mail"
              required
            />
          </Field>
          <Erreur message={etat.erreur} />
          <Button
            type="submit"
            size="lg"
            className="h-12! w-full rounded-full! bg-secondary! hover:bg-primary-container!"
            disabled={enCours}
          >
            {t("Envoyer le lien")}
          </Button>
        </>
      )}
      <Button type="button" variant="link" onClick={retour}>
        {t("Retour à la page de connexion")}
      </Button>
    </form>
  );
}
