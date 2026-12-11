"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Button, Checkbox, Icon } from "@/components/ui";
import { ChampIcone, ListeIcone } from "@/features/auth/champ-icone";
import { confirmerInscription, demanderInscription, type EtatInscription } from "./actions";
import { PAYS_INSCRIPTION } from "./pays";
import { useT } from "@/i18n/client";

function Message({ texte, ton }: { texte?: string; ton: "erreur" | "info" }) {
  if (!texte) return null;
  return (
    <p
      role={ton === "erreur" ? "alert" : "status"}
      className={
        ton === "erreur"
          ? "rounded-lg border border-danger/30 bg-danger-tint px-space-md py-space-sm text-body-sm text-danger"
          : "rounded-lg bg-success-tint px-space-md py-space-sm text-body-sm text-on-surface"
      }
    >
      {texte}
    </p>
  );
}

/** Demande d’espace Startup. */
export function FormulaireInscription() {
  const t = useT();
  const [etat, action, enCours] = useActionState<EtatInscription, FormData>(demanderInscription, {});
  if (etat.envoye) return <Message ton="info" texte={t("Demande reçue : si l’adresse est valide, un lien à usage unique (24 heures) vient d’y être envoyé pour confirmer la création de l’espace.")} />;
  return (
    <form action={action} className="space-y-space-md [@media(max-height:800px)]:space-y-space-sm">
      <div className="mb-space-xl space-y-space-sm [@media(max-height:800px)]:mb-space-md">
        <h1 className="text-[2.75rem] leading-[1.05] font-bold tracking-[-0.035em] text-forest-darker [@media(max-height:800px)]:text-headline-xl">{t("Créer un espace Startup")}</h1>
        <p className="text-body-lg text-on-surface-variant [@media(max-height:800px)]:text-body-sm">{t("Rien n’est créé avant la confirmation par le lien reçu par courriel.")}</p>
      </div>
      <ChampIcone id="companyName" name="companyName" icone="apartment" label={t("Organisation")} autoComplete="organization" required minLength={2} />
      <ListeIcone
        id="pays"
        name="pays"
        icone="public"
        label={t("Pays")}
        indice={t("Juridiction, devise et fuseau de l’organisation.")}
        defaultValue="BJ"
        options={PAYS_INSCRIPTION.map((p) => ({ value: p.code, label: p.libelle }))}
      />
      <ChampIcone id="name" name="name" icone="person" label={t("Votre nom")} autoComplete="name" required minLength={2} />
      <ChampIcone id="email" name="email" type="email" icone="mail" label={t("Adresse e-mail")} placeholder="prenom.nom@institution.com" autoComplete="email" required />
      {/* Champ piège : laissé vide par un humain. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <Checkbox id="acceptTerms" name="acceptTerms" label={t("J’accepte les conditions d’utilisation de Govern One.")} required />
      <Message ton="erreur" texte={etat.erreur} />
      <Button type="submit" size="lg" className="mt-space-xs h-13! [@media(max-height:800px)]:h-11! w-full gap-2.5 rounded-full! bg-forest-darker! hover:bg-primary-container!" disabled={enCours}>
        {enCours ? t("Envoi…") : t("Recevoir le lien de confirmation")}
        {!enCours && <Icon name="arrow_forward" size="md" />}
      </Button>
      <div className="flex items-center gap-3.5 pt-space-sm text-caption [@media(max-height:800px)]:hidden text-on-surface-variant">
        <span className="h-px flex-1 bg-line" />
        {t("Déjà inscrit ?")}
        <span className="h-px flex-1 bg-line" />
      </div>
      <Link
        href="/connexion"
        className="flex h-13 [@media(max-height:800px)]:h-11 items-center justify-center rounded-full border border-line text-body-md font-semibold text-forest-darker transition-colors hover:bg-forest-tint"
      >
        {t("Se connecter")}
      </Link>
    </form>
  );
}

/** Confirmation par le lien reçu : nouveau compte (mot de passe choisi) ou compte existant (mot de passe actuel). */
export function ConfirmationInscription({ jeton }: { jeton: string }) {
  const t = useT();
  const [etat, action, enCours] = useActionState<EtatInscription, FormData>(confirmerInscription, {});
  const [nouveau, setNouveau] = useState(true);
  if (etat.cree)
    return (
      <div className="space-y-space-md">
        <Message ton="info" texte={t("Votre espace Startup est créé. Connectez-vous pour commencer.")} />
        <Button href="/connexion" size="lg" className="h-13! w-full rounded-full! bg-forest-darker! hover:bg-primary-container!">
          {t("Se connecter")}
        </Button>
      </div>
    );
  return (
    <form action={action} className="space-y-space-md [@media(max-height:800px)]:space-y-space-sm">
      <div className="mb-space-xl space-y-space-sm [@media(max-height:800px)]:mb-space-md">
        <h1 className="text-[2.75rem] leading-[1.05] font-bold tracking-[-0.035em] text-forest-darker [@media(max-height:800px)]:text-headline-xl">{t("Confirmer la création de l’espace")}</h1>
        <p className="text-body-md text-on-surface-variant">{t("Nouveau compte : le mot de passe choisi ici est définitif. Compte Govern One existant : saisissez votre mot de passe actuel.")}</p>
      </div>
      <input type="hidden" name="jeton" value={jeton} />
      <fieldset className="flex gap-space-md text-body-sm">
        <label className="flex items-center gap-1">
          <input type="radio" name="nouveau" value="on" checked={nouveau} onChange={() => setNouveau(true)} className="accent-primary-container" /> {t("Nouveau compte")}
        </label>
        <label className="flex items-center gap-1">
          <input type="radio" name="nouveau" value="off" checked={!nouveau} onChange={() => setNouveau(false)} className="accent-primary-container" /> {t("J’ai déjà un compte")}
        </label>
      </fieldset>
      <ChampIcone
        key={nouveau ? "nouveau" : "actuel"}
        id="password"
        name="password"
        type="password"
        icone="lock"
        label={nouveau ? t("Mot de passe") : t("Mot de passe actuel")}
        indice={nouveau ? t("12 caractères au moins.") : undefined}
        autoComplete={nouveau ? "new-password" : "current-password"}
        minLength={12}
        required
      />
      {nouveau && (
        <ChampIcone id="confirmation" name="confirmation" type="password" icone="lock_reset" label={t("Confirmation")} autoComplete="new-password" minLength={12} required />
      )}
      <Message ton="erreur" texte={etat.erreur} />
      <Button type="submit" size="lg" className="mt-space-xs h-13! [@media(max-height:800px)]:h-11! w-full gap-2.5 rounded-full! bg-forest-darker! hover:bg-primary-container!" disabled={enCours}>
        {enCours ? t("Création…") : t("Créer mon espace")}
        {!enCours && <Icon name="arrow_forward" size="md" />}
      </Button>
    </form>
  );
}
