"use client";

import { useActionState } from "react";
import type { CompteUtilisateur } from "@/types/administration";
import { Motif, Operation } from "@/features/risques/operation";
import { type EtatRetrait, operationCompte, reactiverUtilisateur, reactiverUtilisateurs, retirerUtilisateur, suspendreUtilisateurs } from "./actions";
import { useLangue, useT } from "@/i18n/client";
import { LOCALES } from "@/i18n/langues";

type Api = NonNullable<CompteUtilisateur["api"]>;

const RANGEE =
  "flex min-h-14 w-full items-center gap-space-sm rounded-lg border border-line bg-surface-container-lowest px-space-md py-space-sm text-left transition-colors hover:bg-surface-container-low";
const BOUTON_DANGER = "flex h-11 items-center gap-1.5 rounded-lg px-space-md text-label-md font-semibold transition-colors disabled:opacity-60";

/** Opération de compte (`POST /users/{id}/invitation`, `/mfa/reset`, `DELETE /users/{id}/sessions`) derrière une confirmation. */
export function OperationCompte({
  compte,
  cle,
  libelle,
  description,
  declencheur,
  controle,
}: {
  compte: CompteUtilisateur;
  cle: string;
  libelle: string;
  description: string;
  declencheur: (ouvrir: () => void) => React.ReactNode;
  controle?: { ouvert: boolean; changer: (ouvert: boolean) => void };
}) {
  return (
    <Operation
      declencheur={declencheur}
      controle={controle}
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
  const suspendu = Boolean(api.suspension);
  return (
    <section className="flex flex-col gap-space-sm rounded-xl border border-error-container bg-error-container/20 p-space-md">
      <h2 className="flex items-center gap-2 text-body-lg font-semibold text-error">
        <span className="material-symbols-outlined text-icon-lg">warning</span>
        {t("Zone sensible")}
      </h2>
      <p className="text-body-sm text-on-surface-variant">
        {suspendu
          ? t("Le retrait est définitif ; la suspension, elle, se lève à tout moment.")
          : t("Ces actions prennent effet immédiatement, peuvent demander votre second facteur et sont journalisées.")}
      </p>
      <div className="flex flex-wrap gap-space-sm">
        {!suspendu && (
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
        )}
        {!suspendu && !api.moi && (
          <SuspendreComptes
            comptes={[compte]}
            declencheur={(ouvrir) => (
              <button type="button" onClick={ouvrir} className={`${BOUTON_DANGER} border border-error bg-surface-container-lowest text-error hover:bg-error-container`}>
                <span className="material-symbols-outlined text-icon-md">pause_circle</span>
                {t("Suspendre")}
              </button>
            )}
          />
        )}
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

const nomDe = (c: CompteUtilisateur) => `${c.prenom} ${c.nom}`.trim();

/** Effets d’une suspension, rappelés avant de la confirmer. */
const EFFETS = [
  {
    texte: "Connexion refusée et sessions fermées tout de suite.",
    alerte: true,
  },
  {
    texte: "Affectations, risques détenus et historique conservés.",
    alerte: false,
  },
  {
    texte: "Ses accès chez d’autres organisations ne sont pas touchés.",
    alerte: false,
  },
  {
    texte: "Réversible à tout moment depuis l’onglet Suspendus.",
    alerte: false,
  },
];

/** Suspendre une ou plusieurs personnes (`POST /users/{id}/suspension`), avec un motif facultatif commun. */
export function SuspendreComptes({
  comptes,
  declencheur,
  controle,
  apres,
}: {
  comptes: CompteUtilisateur[];
  declencheur: (ouvrir: () => void) => React.ReactNode;
  controle?: { ouvert: boolean; changer: (ouvert: boolean) => void };
  apres?: () => void;
}) {
  const t = useT();
  const seul = comptes.length === 1 ? comptes[0] : undefined;
  const titre = seul ? t("Suspendre {nom} ?", { nom: nomDe(seul) }) : t("Suspendre {n} personnes ?", { n: comptes.length });
  return (
    <Operation
      declencheur={declencheur}
      controle={controle}
      titre={titre}
      description={seul ? [t(seul.rolePrincipal), seul.profil.perimetre.entite && t(seul.profil.perimetre.entite)].filter(Boolean).join(" · ") : comptes.map(nomDe).join(", ")}
      action={suspendreUtilisateurs}
      caches={{
        userIds: comptes.map((c) => c.id).join(","),
        noms: comptes.map(nomDe).join("|"),
      }}
      envoi={t("Suspendre l’accès")}
      iconeEnvoi="pause_circle"
      toast={t("Accès suspendu")}
      apres={apres}
    >
      <div className="flex flex-col gap-space-md">
        <ul className="flex flex-col gap-space-sm rounded-lg bg-surface-container-low p-space-md text-body-sm text-on-surface">
          {EFFETS.map((e) => (
            <li key={e.texte} className="flex gap-space-sm">
              <span aria-hidden className={e.alerte ? "font-bold text-error" : "font-bold text-primary-container"}>
                •
              </span>
              {t(e.texte)}
            </li>
          ))}
        </ul>
        <Motif
          id={`motif-suspension-${comptes.map((c) => c.id).join("-")}`}
          label={t("Motif (facultatif)")}
          requis={false}
          aide={t("Visible des seuls administrateurs, sur la fiche. Il n’est ni envoyé à la personne, ni écrit au journal.")}
        />
        <p className="flex items-center gap-space-sm text-caption text-on-surface-variant">
          <span className="material-symbols-outlined text-icon-sm">mail</span>
          {seul
            ? t("{nom} est prévenu(e) par courriel, sans le motif.", {
                nom: nomDe(seul),
              })
            : t("Chaque personne est prévenue par courriel, sans le motif.")}
        </p>
      </div>
    </Operation>
  );
}

/** Réactiver une personne suspendue (`DELETE /users/{id}/suspension`) : accès rétabli avec ses affectations d’avant. */
export function ReactiverCompte({ compte, declencheur }: { compte: CompteUtilisateur; declencheur: (ouvrir: () => void) => React.ReactNode }) {
  const t = useT();
  return (
    <Operation
      declencheur={declencheur}
      titre={t("Réactiver {nom} ?", { nom: nomDe(compte) })}
      description={t("L’accès est rétabli avec les affectations d’avant la suspension. La personne est prévenue par courriel. Refusé si le quota d’utilisateurs de votre Édition est atteint.")}
      action={reactiverUtilisateur}
      caches={{ userId: compte.id }}
      envoi={t("Réactiver")}
      iconeEnvoi="play_circle"
      toast={t("Accès rétabli")}
    />
  );
}

/** Réactiver d’un coup les personnes suspendues affichées (un appel par personne). */
export function ReactiverComptes({ comptes, declencheur }: { comptes: CompteUtilisateur[]; declencheur: (ouvrir: () => void) => React.ReactNode }) {
  const t = useT();
  return (
    <Operation
      declencheur={declencheur}
      titre={t("Réactiver {n} personne(s) ?", { n: comptes.length })}
      description={comptes.map(nomDe).join(", ")}
      action={reactiverUtilisateurs}
      caches={{ userIds: comptes.map((c) => c.id).join(","), noms: comptes.map(nomDe).join("|") }}
      envoi={t("Tout réactiver")}
      iconeEnvoi="play_circle"
      toast={t("Accès rétablis")}
    >
      <p className="text-body-sm text-on-surface-variant">
        {t("Chaque personne retrouve ses affectations d’avant la suspension et est prévenue par courriel. Si le quota d’utilisateurs de votre Édition est atteint, les réactivations s’arrêtent là.")}
      </p>
    </Operation>
  );
}

/** Date de suspension, au format de la langue de l’interface. */
export function useDateSuspension() {
  const langue = useLangue();
  return (iso: string | undefined, longue = false) => {
    const d = iso ? new Date(iso) : null;
    return d && !Number.isNaN(d.getTime())
      ? d.toLocaleDateString(LOCALES[langue], {
          day: "numeric",
          month: longue ? "long" : "short",
          year: "numeric",
        })
      : "–";
  };
}

/** Encadré de la fiche d’une personne suspendue : depuis quand, motif, et réactivation. */
export function EncadreSuspension({ compte }: { compte: CompteUtilisateur }) {
  const t = useT();
  const date = useDateSuspension();
  const s = compte.api?.suspension;
  return (
    <section aria-label={t("Suspension en cours")} className="flex flex-col gap-space-sm rounded-xl border border-error-container bg-error-container/20 p-space-md">
      <div className="flex items-center justify-between gap-space-md">
        <div className="min-w-0">
          <p className="text-label-md font-semibold text-on-error-container">
            {s
              ? t("Accès suspendu depuis le {date}", {
                  date: date(s.depuis, true),
                })
              : t("Accès suspendu")}
          </p>
          <p className="text-caption text-on-surface-variant">{t("Connexion refusée. Affectations et historique conservés.")}</p>
        </div>
        {compte.api && (
          <ReactiverCompte
            compte={compte}
            declencheur={(ouvrir) => (
              <button type="button" onClick={ouvrir} className={`${BOUTON_DANGER} shrink-0 bg-primary-container text-on-primary hover:bg-primary`}>
                <span className="material-symbols-outlined text-icon-md">play_circle</span>
                {t("Réactiver")}
              </button>
            )}
          />
        )}
      </div>
      {s && (
        <p className="flex gap-space-sm border-t border-error-container pt-space-sm text-body-sm">
          <span className="shrink-0 text-on-surface-variant">{t("Motif :")}</span>
          <span className={s.motif ? "text-on-surface" : "text-on-surface-variant italic"}>{s.motif ?? t("Aucun motif saisi")}</span>
        </p>
      )}
    </section>
  );
}
