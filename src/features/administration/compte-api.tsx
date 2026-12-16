"use client";

import { useActionState } from "react";
import type { CompteUtilisateur } from "@/types/administration";
import { Operation } from "@/features/risques/operation";
import { type EtatRetrait, operationCompte, retirerUtilisateur } from "./actions";
import { useT } from "@/i18n/client";

type Api = NonNullable<CompteUtilisateur["api"]>;

const RANGEE =
  "flex min-h-14 w-full items-center gap-space-sm rounded-lg border border-line bg-surface-container-lowest px-space-md py-space-sm text-left transition-colors hover:bg-surface-container-low";
const BOUTON_DANGER = "flex h-11 items-center gap-1.5 rounded-lg px-space-md text-label-md font-semibold transition-colors disabled:opacity-60";

/** Opération de compte (`POST /users/{id}/invitation`, `/mfa/reset`, `DELETE /users/{id}/sessions`) derrière une confirmation. */
function OperationCompte({ compte, cle, libelle, description, declencheur }: { compte: CompteUtilisateur; cle: string; libelle: string; description: string; declencheur: (ouvrir: () => void) => React.ReactNode }) {
  return (
    <Operation
      declencheur={declencheur}
      titre={libelle}
      description={description}
      action={operationCompte}
      caches={{ userId: compte.id, operation: cle }}
      envoi={libelle}
      iconeEnvoi="check"
      toast={libelle}
    />
  );
}

/** Assistance au compte : renvoyer l’invitation, réinitialiser le second facteur. */
export function AssistanceCompteApi({ compte }: { compte: CompteUtilisateur }) {
  const t = useT();
  const nom = `${compte.prenom} ${compte.nom}`.trim();
  const rangee = (icone: string, titre: string, detail: string) =>
    function Declencheur(ouvrir: () => void) {
      return (
        <button type="button" onClick={ouvrir} className={RANGEE}>
          <span className="material-symbols-outlined text-icon-lg text-primary-container">{icone}</span>
          <span className="flex-1">
            <span className="block text-label-md font-semibold text-on-surface">{titre}</span>
            <span className="block text-caption text-on-surface-variant">{detail}</span>
          </span>
          <span className="material-symbols-outlined text-icon-md text-on-surface-variant">chevron_right</span>
        </button>
      );
    };
  return (
    <section className="flex flex-col gap-space-sm">
      <h2 className="text-body-lg font-semibold text-on-surface">{t("Assistance au compte")}</h2>
      <OperationCompte
        compte={compte}
        cle="invitation"
        libelle={t("Renvoyer l’invitation")}
        description={t("Un nouveau lien d’activation valable 72 heures est envoyé à {email} ; le précédent est annulé. Sans effet si le compte est déjà activé.", { email: compte.email })}
        declencheur={rangee("forward_to_inbox", t("Renvoyer l’invitation"), t("Nouveau lien valable 72 heures ; le précédent est annulé."))}
      />
      <OperationCompte
        compte={compte}
        cle="mfa"
        libelle={t("Réinitialiser le second facteur")}
        description={t("Téléphone perdu : {nom} devra réactiver son second facteur à sa prochaine connexion. Action journalisée.", { nom })}
        declencheur={rangee("phonelink_erase", t("Réinitialiser le second facteur"), t("Téléphone perdu : réactivation à la prochaine connexion."))}
      />
    </section>
  );
}

/** Zone sensible : actions à effet immédiat, regroupées et signalées. */
export function ZoneSensibleApi({ compte, api }: { compte: CompteUtilisateur; api: Api }) {
  const t = useT();
  const nom = `${compte.prenom} ${compte.nom}`.trim();
  const [retrait, retirer, retraitEnCours] = useActionState<EtatRetrait, FormData>(retirerUtilisateur, {});
  return (
    <section className="flex flex-col gap-space-sm rounded-xl border border-error-container bg-error-container/20 p-space-md">
      <h2 className="flex items-center gap-2 text-body-lg font-semibold text-error">
        <span className="material-symbols-outlined text-icon-lg">warning</span>
        {t("Zone sensible")}
      </h2>
      <p className="text-body-sm text-on-surface-variant">{t("Ces actions prennent effet immédiatement, peuvent demander votre second facteur et sont journalisées.")}</p>
      <div className="flex flex-wrap gap-space-sm">
        <OperationCompte
          compte={compte}
          cle="sessions"
          libelle={t("Fermer toutes les sessions")}
          description={t("Compte compromis ou départ : toutes les sessions de {nom} sont refusées immédiatement. Action journalisée.", { nom })}
          declencheur={(ouvrir) => (
            <button type="button" onClick={ouvrir} className={`${BOUTON_DANGER} border border-error bg-surface-container-lowest text-error hover:bg-error-container`}>
              <span className="material-symbols-outlined text-icon-md">logout</span>
              {t("Fermer toutes les sessions")}
            </button>
          )}
        />
        {!api.moi && (
          <form
            action={retirer}
            onSubmit={(e) => {
              if (!confirm(t("Retirer {nom} de l’organisation ? Ses accès sont coupés immédiatement (ses autres clients Govern One ne sont pas touchés).", { nom }))) e.preventDefault();
            }}
          >
            <input type="hidden" name="userId" value={compte.id} />
            <button type="submit" disabled={retraitEnCours} className={`${BOUTON_DANGER} bg-error text-on-primary hover:bg-error/90`}>
              <span className="material-symbols-outlined text-icon-md">person_remove</span>
              {retraitEnCours ? t("Retrait…") : t("Retirer de l’organisation")}
            </button>
          </form>
        )}
      </div>
      {retrait.erreur && (
        <p role="alert" className="text-body-sm text-error">
          {t(retrait.erreur)}
        </p>
      )}
    </section>
  );
}
