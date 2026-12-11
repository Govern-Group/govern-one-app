"use client";

import { useActionState, useState } from "react";
import { Button, Checkbox, Drawer, Field, Input, Select, useToast } from "@/components/ui";
import type { ReferentielsAdministration } from "@/lib/api/administration-reels";
import { inviterUtilisateur, type EtatInvitation } from "./actions";
import { useT } from "@/i18n/client";
import { ConfirmationMfa, demandeMfa } from "@/features/commun/confirmation-mfa";

/** Même classe que `BOUTON_EN_TETE_PRINCIPAL` (en-tete.tsx est un composant serveur). */
const BOUTON_EN_TETE_PRINCIPAL =
  "flex h-9 items-center gap-space-xs rounded bg-primary-container px-space-md font-label-md text-label-sm font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary";

/** Options d'affectation : toute l'organisation, puis chaque entité. */
export function optionsEntites(ref: ReferentielsAdministration) {
  return [{ value: "organisation", label: "Toute l’organisation" }, ...ref.entites.filter((e) => !e.racine).map((e) => ({ value: e.id, label: e.libelle }))];
}

/** Bouton « Inviter des utilisateurs » et son tiroir (`POST /users`). */
export function InviterUtilisateur({ referentiels }: { referentiels: ReferentielsAdministration }) {
  const t = useT();
  const [ouvert, setOuvert] = useState(false);
  const toast = useToast();
  // Saisie conservée après un refus : le formulaire est remonté (clé liée à l’erreur) avec ces valeurs par défaut, utile après la confirmation MFA.
  const [saisie, setSaisie] = useState<Record<string, string>>({});
  const [etat, agir, enCours] = useActionState<EtatInvitation, FormData>(async (precedent, form) => {
    setSaisie(Object.fromEntries(["name", "email", "roleId", "entityId"].map((k) => [k, String(form.get(k) ?? "")])));
    const suivant = await inviterUtilisateur(precedent, form);
    if (suivant.ok) {
      setSaisie({});
      setOuvert(false);
      toast({ title: t("Utilisateur ajouté"), description: suivant.ok, tone: "success" });
    }
    return suivant;
  }, {});
  const roleParDefaut = referentiels.roles.find((r) => !/admin/i.test(r.libelle))?.id ?? referentiels.roles[0]?.id ?? "";

  return (
    <>
      <button type="button" className={BOUTON_EN_TETE_PRINCIPAL} onClick={() => setOuvert(true)}>
        <span className="material-symbols-outlined text-icon-md">person_add</span>
        <span>{t("Inviter des utilisateurs")}</span>
      </button>
      <Drawer
        open={ouvert}
        onClose={() => setOuvert(false)}
        title={t("Ajouter une personne")}
        description={t("Elle reçoit une invitation pour définir son mot de passe. Si l’e-mail a déjà un compte Govern One (ex. auditeur d’un autre client), il est réutilisé.")}
      >
        <form key={`${etat.envoi ?? 0}-${etat.erreur ?? ""}`} action={agir} className="flex flex-col gap-space-md">
          <Field label={t("Nom complet")} required htmlFor="inv-name">
            <Input id="inv-name" name="name" defaultValue={saisie.name} required minLength={2} maxLength={200} autoComplete="off" placeholder={t("Kofi Mensah")} />
          </Field>
          <Field label={t("E-mail professionnel")} required htmlFor="inv-email">
            <Input id="inv-email" name="email" type="email" defaultValue={saisie.email} required autoComplete="off" placeholder="kofi.mensah@exemple.com" />
          </Field>
          <Field label={t("Mot de passe (optionnel)")} htmlFor="inv-password" hint={t("Laissez vide pour envoyer une invitation. Rempli, le compte est créé directement avec ce mot de passe (12 caractères au moins) ; ignoré si l’e-mail a déjà un compte Govern One.")}>
            <Input id="inv-password" name="password" type="password" minLength={12} maxLength={128} autoComplete="new-password" />
          </Field>
          <Field label={t("Rôle")} required htmlFor="inv-role" hint={t(referentiels.roles.find((r) => r.id === roleParDefaut)?.description)}>
            <Select id="inv-role" name="roleId" required defaultValue={saisie.roleId || roleParDefaut} options={referentiels.roles.map((r) => ({ value: r.id, label: r.libelle }))} />
          </Field>
          <Field label={t("Périmètre")} htmlFor="inv-entite">
            <Select id="inv-entite" name="entityId" defaultValue={saisie.entityId || "organisation"} options={optionsEntites(referentiels)} />
          </Field>
          <Checkbox name="inherit" defaultChecked label={t("Les droits s’appliquent aussi aux entités filles")} />
          {etat.erreur && (
            <p role="alert" className="rounded-lg bg-error-container p-space-sm text-body-sm text-on-error-container">
              {etat.erreur}
            </p>
          )}
          <div className="flex justify-end gap-space-sm border-t border-line pt-space-md">
            <Button variant="secondary" onClick={() => setOuvert(false)}>
              {t("Annuler")}
            </Button>
            <Button type="submit" icon="person_add" disabled={enCours}>
              {enCours ? t("Ajout…") : t("Ajouter")}
            </Button>
          </div>
        </form>
        {demandeMfa(etat.erreur) && (
          <div className="mt-space-md">
            <ConfirmationMfa key={etat.erreur} id="inviter-utilisateur" />
          </div>
        )}
      </Drawer>
    </>
  );
}
