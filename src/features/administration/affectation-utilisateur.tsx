"use client";

import { useActionState, useState } from "react";
import { Checkbox, Field, Select } from "@/components/ui";
import type { CompteUtilisateur, ReferentielsAdministration } from "@/types/administration";
import { enregistrerAcces, type EtatAffectation } from "./actions";
import { useT } from "@/i18n/client";
import { ConfirmationMfa, demandeMfa } from "@/features/commun/confirmation-mfa";

type CompteApi = CompteUtilisateur & { api: NonNullable<CompteUtilisateur["api"]> };
type Choix = { roleId?: string; entityId?: string; inherit?: boolean; managerId?: string };

/**
 * État de l’onglet « Accès » : tenu par le tiroir, dont le pied porte le bouton Enregistrer.
 * Le choix est conservé après un refus (confirmation MFA demandée…) : sans cela, React remettrait
 * les menus sur les valeurs actuelles et la personne croirait sa modification ignorée.
 */
export function useAcces() {
  const [choix, setChoix] = useState<Choix>({});
  const [etat, agir, enCours] = useActionState<EtatAffectation, FormData>(async (precedent, form) => {
    setChoix({ roleId: String(form.get("roleId") ?? ""), entityId: String(form.get("entityId") ?? ""), inherit: form.get("inherit") === "on", managerId: String(form.get("managerId") ?? "") });
    const suivant = await enregistrerAcces(precedent, form);
    if (suivant.ok) setChoix({});
    return suivant;
  }, {});
  return { choix, etat, agir, enCours };
}

/** Rôle, périmètre et responsable hiérarchique réels du compte (`PUT /users/{id}/assignments` et `/manager`). */
export function ChampsAcces({
  compte,
  referentiels,
  formId,
  acces,
}: {
  compte: CompteApi;
  referentiels: ReferentielsAdministration;
  formId: string;
  acces: ReturnType<typeof useAcces>;
}) {
  const t = useT();
  const { choix, etat, agir } = acces;
  const { api } = compte;
  const entites = [{ value: "organisation", label: t("Toute l’organisation") }, ...referentiels.entites.filter((e) => !e.racine).map((e) => ({ value: e.id, label: e.libelle }))];
  const responsables = (referentiels.utilisateurs ?? []).filter((u) => u.id !== compte.id);
  const initiale = [api.roleId, api.entityId ?? "organisation", api.inherit ? "1" : "0"].join("|");

  return (
    <section className="flex flex-col gap-space-md">
      <h2 className="text-body-lg font-semibold text-on-surface">{t("Rôle et périmètre")}</h2>
      <form id={formId} key={`${api.roleId}-${api.managerId}-${etat.erreur ?? etat.ok ?? ""}`} action={agir} className="flex flex-col gap-space-md">
        <input type="hidden" name="userId" value={compte.id} />
        <input type="hidden" name="affectationInitiale" value={initiale} />
        <input type="hidden" name="managerInitial" value={api.managerId} />
        <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2">
          <Field label={t("Rôle")} htmlFor={`role-${compte.id}`}>
            <Select
              id={`role-${compte.id}`}
              name="roleId"
              defaultValue={choix.roleId || api.roleId}
              options={[...(api.roleId ? [] : [{ value: "", label: t("Aucun rôle") }]), ...referentiels.roles.map((r) => ({ value: r.id, label: r.libelle }))]}
              className="w-full"
            />
          </Field>
          <Field label={t("Périmètre")} htmlFor={`perimetre-${compte.id}`}>
            <Select id={`perimetre-${compte.id}`} name="entityId" defaultValue={choix.entityId || (api.entityId ?? "organisation")} options={entites} className="w-full" />
          </Field>
        </div>
        <Checkbox id={`heritage-${compte.id}`} name="inherit" defaultChecked={choix.inherit ?? api.inherit} label={t("S’applique aussi aux entités filles")} />
        <Field label={t("Responsable hiérarchique")} htmlFor={`manager-${compte.id}`} hint={t("Reçoit les escalades (attestations en retard, relances).")}>
          <Select
            id={`manager-${compte.id}`}
            name="managerId"
            defaultValue={choix.managerId ?? api.managerId}
            options={[{ value: "", label: t("Aucun") }, ...responsables.map((u) => ({ value: u.id, label: u.libelle }))]}
            className="w-full"
          />
        </Field>
        {etat.erreur && (
          <p role="alert" className="rounded bg-error-container p-space-sm text-body-sm text-on-error-container">
            {t(etat.erreur)}
          </p>
        )}
        {etat.ok && (
          <p role="status" className="rounded bg-success-tint p-space-sm text-body-sm text-success">
            {t(etat.ok)}
          </p>
        )}
      </form>
      {demandeMfa(etat.erreur) && <ConfirmationMfa key={etat.erreur} id={`acces-${compte.id}`} />}
    </section>
  );
}
