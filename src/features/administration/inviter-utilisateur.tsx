"use client";

import { useActionState, useState } from "react";
import { Button, Checkbox, Drawer, Field, Input, Select, useToast } from "@/components/ui";
import type { ReferentielsAdministration } from "@/lib/api/administration-reels";
import { inviterUtilisateur, type EtatInvitation } from "./actions";

/** Même classe que `BOUTON_EN_TETE_PRINCIPAL` (en-tete.tsx est un composant serveur). */
const BOUTON_EN_TETE_PRINCIPAL =
  "flex h-9 items-center gap-space-xs rounded bg-primary-container px-space-md font-label-md text-label-sm font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary";

/** Options d'affectation : toute l'organisation, puis chaque entité. */
export function optionsEntites(ref: ReferentielsAdministration) {
  return [{ value: "organisation", label: "Toute l’organisation" }, ...ref.entites.filter((e) => !e.racine).map((e) => ({ value: e.id, label: e.libelle }))];
}

/** Bouton « Inviter des utilisateurs » et son tiroir (`POST /users`). */
export function InviterUtilisateur({ referentiels }: { referentiels: ReferentielsAdministration }) {
  const [ouvert, setOuvert] = useState(false);
  const toast = useToast();
  const [etat, agir, enCours] = useActionState<EtatInvitation, FormData>(async (precedent, form) => {
    const suivant = await inviterUtilisateur(precedent, form);
    if (suivant.ok) {
      setOuvert(false);
      toast({ title: "Utilisateur ajouté", description: suivant.ok, tone: "success" });
    }
    return suivant;
  }, {});
  const roleParDefaut = referentiels.roles.find((r) => !/admin/i.test(r.libelle))?.id ?? referentiels.roles[0]?.id ?? "";

  return (
    <>
      <button type="button" className={BOUTON_EN_TETE_PRINCIPAL} onClick={() => setOuvert(true)}>
        <span className="material-symbols-outlined text-icon-md">person_add</span>
        <span>Inviter des utilisateurs</span>
      </button>
      <Drawer
        open={ouvert}
        onClose={() => setOuvert(false)}
        title="Ajouter une personne"
        description="Elle reçoit une invitation pour définir son mot de passe. Si l’e-mail a déjà un compte Govern One (ex. auditeur d’un autre client), il est réutilisé."
      >
        <form key={etat.envoi ?? 0} action={agir} className="flex flex-col gap-space-md">
          <Field label="Nom complet" required htmlFor="inv-name">
            <Input id="inv-name" name="name" required minLength={2} maxLength={200} autoComplete="off" placeholder="Kofi Mensah" />
          </Field>
          <Field label="E-mail professionnel" required htmlFor="inv-email">
            <Input id="inv-email" name="email" type="email" required autoComplete="off" placeholder="kofi.mensah@exemple.com" />
          </Field>
          <Field label="Rôle" required htmlFor="inv-role" hint={referentiels.roles.find((r) => r.id === roleParDefaut)?.description}>
            <Select id="inv-role" name="roleId" required defaultValue={roleParDefaut} options={referentiels.roles.map((r) => ({ value: r.id, label: r.libelle }))} />
          </Field>
          <Field label="Périmètre" htmlFor="inv-entite">
            <Select id="inv-entite" name="entityId" defaultValue="organisation" options={optionsEntites(referentiels)} />
          </Field>
          <Checkbox name="inherit" defaultChecked label="Les droits s’appliquent aussi aux entités filles" />
          {etat.erreur && (
            <p role="alert" className="rounded-lg bg-error-container p-space-sm text-body-sm text-on-error-container">
              {etat.erreur}
            </p>
          )}
          <div className="flex justify-end gap-space-sm border-t border-line pt-space-md">
            <Button variant="secondary" onClick={() => setOuvert(false)}>
              Annuler
            </Button>
            <Button type="submit" icon="person_add" disabled={enCours}>
              {enCours ? "Ajout…" : "Ajouter"}
            </Button>
          </div>
        </form>
      </Drawer>
    </>
  );
}
