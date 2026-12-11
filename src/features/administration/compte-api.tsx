"use client";

import { Field, Select } from "@/components/ui";
import type { CompteUtilisateur, ReferentielsAdministration } from "@/types/administration";
import { Operation } from "@/features/risques/operation";
import { definirResponsable, operationCompte } from "./actions";
import { useT } from "@/i18n/client";

const LIGNE = "flex w-full items-center justify-between rounded px-3 py-2 font-label-md text-label-sm font-medium shadow-xs transition-colors";
const NORMAL = `${LIGNE} bg-surface-container-lowest text-on-surface hover:bg-surface-container-low`;
const DANGER = `${LIGNE} bg-error-container/50 text-error hover:bg-error-container`;
const TITRE = "flex items-center gap-2 font-label-md text-label-md font-semibold text-primary";

type Api = NonNullable<CompteUtilisateur["api"]>;

/** Actions de compte réelles : responsable hiérarchique, invitation, MFA, sessions. */
export function CompteSensibleApi({ compte, api, referentiels }: { compte: CompteUtilisateur; api: Api; referentiels?: ReferentielsAdministration }) {
  const t = useT();
  const nom = `${compte.prenom} ${compte.nom}`;
  const responsables = (referentiels?.utilisateurs ?? []).filter((u) => u.id !== compte.id);
  const responsable = responsables.find((u) => u.id === api.managerId)?.libelle;
  const bouton = (icone: string, libelle: string, danger = false) =>
    function Declencheur(ouvrir: () => void) {
      return (
        <button type="button" onClick={ouvrir} className={danger ? DANGER : NORMAL}>
          <span className="flex items-center gap-2">
            <span className="material-symbols-outlined text-icon-md">{icone}</span>
            <span>{libelle}</span>
          </span>
          <span className="material-symbols-outlined text-icon-sm">chevron_right</span>
        </button>
      );
    };
  const operation = (cle: string, icone: string, libelle: string, description: string, danger = false) => (
    <Operation
      declencheur={bouton(icone, libelle, danger)}
      titre={libelle}
      description={description}
      action={operationCompte}
      caches={{ userId: compte.id, operation: cle }}
      envoi={libelle}
      iconeEnvoi={icone}
      toast={libelle}
    />
  );
  return (
    <div className="space-y-space-sm pt-2">
      <h3 className={TITRE}>
        <span className="material-symbols-outlined text-icon-md text-primary-container">security</span>
        <span>{t("Actions de compte sensibles")}</span>
      </h3>
      <div className="grid grid-cols-1 gap-2">
        <Operation
          declencheur={bouton("supervisor_account", responsable ? `Responsable hiérarchique : ${responsable}` : "Définir le responsable hiérarchique")}
          titre={t("Responsable hiérarchique")}
          description={t("Destinataire des escalades concernant {nom} (par exemple les attestations de politiques non faites). Personne active, distincte de {nom_}.", { nom, nom_: nom })}
          action={definirResponsable}
          caches={{ userId: compte.id }}
          envoi={t("Enregistrer")}
          iconeEnvoi="save"
          toast={t("Responsable hiérarchique")}
        >
          <Field label={t("Responsable")} htmlFor={`manager-${compte.id}`}>
            <Select
              id={`manager-${compte.id}`}
              name="managerId"
              defaultValue={api.managerId}
              options={[{ value: "", label: t("Aucun") }, ...responsables.map((u) => ({ value: u.id, label: u.libelle }))]}
              className="w-full"
            />
          </Field>
        </Operation>
        {!api.moi && (
          <>
            {operation(
              "invitation",
              "forward_to_inbox",
              t("Renvoyer l’invitation"),
              t("Un nouveau lien d’activation valable 72 heures est envoyé à {email} ; le précédent est annulé. Sans effet si le compte est déjà activé.", { email: compte.email }),
            )}
            {operation("mfa", "phonelink_erase", t("Réinitialiser le MFA"), t("Téléphone perdu : {nom} devra réactiver son second facteur à sa prochaine connexion. Action journalisée.", { nom }))}
            {operation(
              "sessions",
              "logout",
              t("Fermer toutes les sessions"),
              t("Compte compromis ou départ : toutes les sessions de {nom} sont refusées immédiatement. Action journalisée.", { nom }),
              true,
            )}
          </>
        )}
      </div>
    </div>
  );
}
