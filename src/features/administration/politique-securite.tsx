"use client";

import { useState, type ReactNode } from "react";
import { ToastButton, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { MethodeAutorisee, PolitiqueSecurite } from "@/types/administration";
import { Interrupteur } from "./interrupteur";
import { useT } from "@/i18n/client";

const SECTION = "flex flex-col gap-space-lg rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-space-xl shadow-xs";
const PASTILLE_ICONE = "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-outline-variant/60 bg-surface-container-low text-primary-container";
const BOUTON =
  "flex h-9 items-center rounded border border-outline-variant/70 bg-surface-container-low px-space-md font-label-md text-label-sm text-on-surface transition-colors hover:bg-surface-container";
const TITRE_CARTE = "font-label-md text-label-sm font-semibold text-on-surface";
const BADGE_METHODE: Record<MethodeAutorisee["badgeTon"], string> = {
  recommande: "px-2 font-semibold bg-secondary-container text-on-secondary-container",
  conforme: "px-1.5 font-medium bg-surface-container-high text-on-surface-variant",
  interdit: "px-2 font-semibold bg-error/10 text-error",
};

function EnTeteSection({ icone, titre, badges, description, children }: { icone: string; titre: string; badges?: ReactNode; description: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col justify-between gap-space-md border-b border-outline-variant/40 pb-space-md md:flex-row md:items-start">
      <div className="flex items-start gap-space-md">
        <div className={PASTILLE_ICONE}>
          <span className="material-symbols-outlined text-icon-2xl">{icone}</span>
        </div>
        <div className="flex flex-col">
          {badges ? (
            <div className="flex flex-wrap items-center gap-space-sm">
              <h2 className="font-headline-sm text-headline-sm text-on-surface">{titre}</h2>
              {badges}
            </div>
          ) : (
            <h2 className="font-headline-sm text-headline-sm text-on-surface">{titre}</h2>
          )}
          <p className={cn("font-body-sm text-body-sm text-on-surface-variant", badges ? "mt-1" : "mt-0.5")}>{description}</p>
        </div>
      </div>
      {children}
    </div>
  );
}

function CommandeGlobale({ id, titre, etat, actif }: { id: string; titre: string; etat: string; actif: boolean }) {
  return (
    <div className="flex shrink-0 items-center gap-space-sm rounded-lg border border-outline-variant/50 bg-surface-container-low/70 px-space-md py-2">
      <div className="flex flex-col text-right">
        <span className={TITRE_CARTE}>{titre}</span>
        <span className="font-caption text-mini font-medium text-secondary">{etat}</span>
      </div>
      <Interrupteur id={id} label={titre} defaultChecked={actif} />
    </div>
  );
}

/** Formulaire de politique de sécurité du tenant ; « Annuler » rétablit les valeurs enregistrées. */
export function PolitiqueSecuriteFormulaire({ politique }: { politique: PolitiqueSecurite }) {
  const trad = useT();
  const toast = useToast();
  const [version, setVersion] = useState(0);
  const [delai, setDelai] = useState(politique.session.delaiParDefaut);
  const { mfa, sso, session, reseau, ia } = politique;

  const annuler = () => {
    setVersion((v) => v + 1);
    setDelai(session.delaiParDefaut);
    toast({ title: trad("Modifications annulées"), description: trad("La dernière politique homologuée a été rétablie."), tone: "info" });
  };

  return (
    <div key={version} className="flex flex-col gap-space-xl">
      {/* MFA & politiques d'accès */}
      <section className={SECTION}>
        <EnTeteSection
          icone="vpn_key"
          titre={trad("Authentification multifacteur obligatoire (MFA) & Politiques d'accès")}
          description={trad("Obligation de conformité Circulaire BCEAO n°04-2021 et ACPR. Tout utilisateur sans méthode forte enregistrée sera bloqué lors de sa prochaine connexion.")}
        >
          <CommandeGlobale id="toggle-mfa-global" titre={trad("MFA Global Obligatoire")} etat={mfa.effectivite} actif={mfa.globalActif} />
        </EnTeteSection>
        <div className="grid grid-cols-1 gap-space-lg pt-1 lg:grid-cols-3">
          <div className="flex flex-col gap-space-md lg:col-span-2">
            <span className="font-label-md text-mini font-semibold tracking-wider text-on-surface uppercase">{trad("Méthodes d'authentification forte autorisées")}</span>
            <div className="flex flex-col gap-2.5">
              {mfa.methodes.map((m) => (
                <label
                  key={m.id}
                  className={cn(
                    "flex items-start gap-space-md rounded-lg border p-space-md transition-colors",
                    m.interdite
                      ? "cursor-not-allowed border-error/20 bg-error-container/10 opacity-80"
                      : "cursor-pointer border-outline-variant/60 bg-surface-container-lowest hover:bg-surface-container-low/40",
                  )}
                >
                  <input
                    type="checkbox"
                    defaultChecked={m.active}
                    disabled={m.interdite}
                    className={cn("mt-1 h-4 w-4 rounded", m.interdite ? "cursor-not-allowed text-outline" : "accent-primary-container")}
                  />
                  <div className="flex flex-1 flex-col">
                    <div className="flex items-center gap-space-sm">
                      <span className={cn("font-label-md text-label-sm font-semibold", m.interdite ? "text-error line-through" : "text-on-surface")}>{trad(m.libelle)}</span>
                      <span className={cn("rounded py-0.5 text-tiny", BADGE_METHODE[m.badgeTon])}>{m.badge}</span>
                    </div>
                    <p className="mt-0.5 font-body-sm text-body-sm text-on-surface-variant">{trad(m.description)}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>
          <div className="flex flex-col justify-between rounded-lg border border-outline-variant/50 bg-surface-container-low/70 p-space-lg">
            <div className="flex flex-col gap-space-sm">
              <span className={TITRE_CARTE}>{trad("Périodicité de ré-authentification forte")}</span>
              <p className="font-body-sm text-body-sm text-on-surface-variant">{trad("Délai d'invalidation du token fort sur les terminaux de confiance reconnus.")}</p>
              <div className="mt-space-sm">
                <label htmlFor="frequence-reauth" className="mb-1 block font-caption text-caption text-on-surface-variant uppercase">
                  {trad("Fréquence imposée")}
                </label>
                <select
                  id="frequence-reauth"
                  defaultValue={mfa.frequenceParDefaut}
                  className="h-input w-full rounded-lg border border-outline-variant/70 bg-surface-container-lowest px-space-md text-body-sm font-medium text-on-surface focus:border-primary-container focus:outline-hidden"
                >
                  {mfa.frequences.map((f) => (
                    <option key={f.valeur} value={f.valeur}>
                      {trad(f.libelle)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="mt-space-md flex items-start gap-2 rounded border border-outline-variant/40 bg-surface-container-lowest p-space-sm">
              <span className="material-symbols-outlined mt-0.5 text-icon-sm text-primary-container">lock_clock</span>
              <span className="font-caption text-caption leading-tight text-on-surface-variant">{trad("Auditée automatiquement lors de la revue d'accréditation semestrielle BCEAO.")}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Fédération d'identité SSO */}
      <section className={SECTION}>
        <EnTeteSection
          icone="hub"
          titre={trad("Fédération d'Identité SSO Entreprise (Azure AD / Okta / PingFederate)")}
          badges={
            <span className="flex items-center gap-1 rounded bg-secondary-fixed px-2 py-0.5 text-mini font-semibold text-on-secondary-fixed-variant">
              <span className="h-1.5 w-1.5 rounded-full bg-secondary" />
              {sso.statut}
            </span>
          }
          description={trad("Délégation d'authentification centrale via protocole SAML 2.0 et gestion du cycle de vie des comptes par SCIM 2.0.")}
        />
        <div className="grid grid-cols-1 gap-space-md md:grid-cols-2 lg:grid-cols-4">
          {sso.tuiles.map((t) => (
            <div key={t.libelle} className="flex flex-col rounded-lg border border-outline-variant/40 bg-surface-container-low/50 p-space-md">
              <span className="font-caption text-caption tracking-wider text-on-surface-variant uppercase">{trad(t.libelle)}</span>
              <span className={cn("mt-1 font-label-md text-label-sm font-semibold text-on-surface", t.tronquee && "truncate")} title={t.tronquee ? t.valeur : undefined}>
                {t.valeur}
              </span>
              <span className={cn("mt-2 flex items-center gap-1 font-caption text-caption", t.tonDetail === "succes" ? "font-medium text-secondary" : "text-on-surface-variant")}>
                <span className={cn("material-symbols-outlined text-icon-xs", t.icone !== "sync" && t.tonDetail === "neutre" && "text-primary")}>{t.icone}</span>
                {t.detail}
              </span>
            </div>
          ))}
        </div>
        <div className="flex flex-col items-start justify-between gap-space-md rounded-lg border border-outline-variant/60 bg-surface-container-low/30 p-space-md sm:flex-row sm:items-center">
          <div className="flex max-w-3xl items-start gap-space-md">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-surface-container-high text-on-surface-variant">
              <span className="material-symbols-outlined text-icon-md">lock_reset</span>
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className={TITRE_CARTE}>{trad("Procédure de Secours d'Urgence (Break-Glass)")}</span>
                <span className="rounded bg-surface-container-high px-1.5 py-0.5 text-tiny font-semibold text-on-surface-variant">{trad("Règle CISO stricte")}</span>
              </div>
              <p className="mt-0.5 font-body-sm text-body-sm text-on-surface-variant">
                {trad(
                  "Autoriser la connexion locale par mot de passe + clé matérielle FIDO2 uniquement en cas de panne totale constatée de l'IdP pour les deux comptes d'urgence nominatifs désignés.",
                )}
              </p>
            </div>
          </div>
          <Interrupteur id="toggle-break-glass" label={trad("Procédure de secours d'urgence")} defaultChecked={sso.breakGlassActif} className="shrink-0" />
        </div>
        <div className="flex flex-wrap items-center gap-space-sm pt-space-xs">
          <ToastButton toast={trad("Liaison SSO opérationnelle")} toastDescription={trad("Assertion SAML reçue et signature vérifiée en 412 ms.")} className={cn(BOUTON, "gap-space-xs font-medium")}>
            <span className="material-symbols-outlined text-icon-md text-primary-container">network_ping</span>
            <span>{trad("Tester la liaison SSO")}</span>
          </ToastButton>
          <ToastButton
            toast={trad("Mapping SCIM")}
            toastDescription={trad("Les attributs department, employeeId et entité sont synchronisés.")}
            toastTone="info"
            className={cn(BOUTON, "gap-space-xs font-medium")}
          >
            <span className="material-symbols-outlined text-icon-md text-on-surface-variant">schema</span>
            <span>{trad("Configurer les attributs de mapping SCIM")}</span>
          </ToastButton>
          <ToastButton
            toast={trad("Demande de renouvellement envoyée")}
            toastDescription={trad("Le nouveau certificat SAML sera à importer dans Azure AD.")}
            className={cn(BOUTON, "gap-space-xs font-medium")}
          >
            <span className="material-symbols-outlined text-icon-md text-on-surface-variant">key</span>
            <span>{trad("Renouveler le certificat")}</span>
          </ToastButton>
        </div>
      </section>

      {/* Sessions */}
      <section className={SECTION}>
        <EnTeteSection
          icone="timer"
          titre={trad("Délai d'expiration de session & Protection contre l'inactivité")}
          description={trad("Gestion du cycle de vie des sessions web ouvertes pour prévenir l'usurpation sur poste de travail non surveillé.")}
        />
        <div className="grid grid-cols-1 gap-space-lg md:grid-cols-2 lg:grid-cols-3">
          <div className="flex flex-col justify-between rounded-lg border border-outline-variant/50 bg-surface-container-low/40 p-space-md">
            <div>
              <div className="mb-1 flex items-center justify-between">
                <span className={TITRE_CARTE}>{trad("Déconnexion automatique")}</span>
                <span className="rounded bg-secondary-fixed px-1.5 py-0.5 text-tiny font-semibold text-on-secondary-fixed-variant">{trad("Norme bancaire")}</span>
              </div>
              <p className="mb-space-md font-body-sm text-body-sm text-on-surface-variant">{trad("Délai d'inactivité avant invalidation du jeton de session JWT.")}</p>
            </div>
            <div role="radiogroup" aria-label={trad("Délai d'inactivité")} className="grid grid-cols-4 gap-2">
              {session.delais.map((minutes) => (
                <button
                  key={minutes}
                  type="button"
                  role="radio"
                  aria-checked={delai === minutes}
                  onClick={() => setDelai(minutes)}
                  className={cn(
                    "rounded py-2 text-center font-label-md text-label-sm tabular",
                    delai === minutes
                      ? "bg-primary-container font-semibold text-on-primary shadow-xs"
                      : "border border-outline-variant/60 bg-surface-container-lowest text-on-surface hover:bg-surface-container",
                  )}
                >
                  {minutes} min
                </button>
              ))}
            </div>
          </div>
          {[
            {
              id: "toggle-lock-screen",
              titre: trad("Verrouillage d'écran à l'arrière-plan"),
              texte: trad("Verrouillage immédiat d'écran lors du changement d'onglet ou minimisation de la fenêtre du navigateur."),
              icone: "shield",
              note: trad("Protection visuelle active"),
              ton: "text-secondary",
              actif: session.verrouillageArrierePlan,
            },
            {
              id: "toggle-concurrent-sessions",
              titre: trad("Sessions concurrentes uniques"),
              texte: trad("Révocation immédiate des sessions existantes si une nouvelle connexion s'établit avec les mêmes identifiants."),
              icone: "verified_user",
              note: trad("Évite le partage de compte"),
              ton: "text-primary-container",
              actif: session.sessionsUniques,
            },
          ].map((o) => (
            <div key={o.id} className="flex items-start justify-between gap-space-md rounded-lg border border-outline-variant/50 bg-surface-container-low/40 p-space-md">
              <div className="flex flex-col">
                <span className={TITRE_CARTE}>{trad(o.titre)}</span>
                <p className="mt-1 font-body-sm text-body-sm text-on-surface-variant">{trad(o.texte)}</p>
                <span className={cn("mt-2 flex items-center gap-1 font-caption text-caption font-medium", o.ton)}>
                  <span className="material-symbols-outlined text-icon-xs">{o.icone}</span>
                  {trad(o.note)}
                </span>
              </div>
              <Interrupteur id={o.id} label={trad(o.titre)} defaultChecked={o.actif} className="mt-1 shrink-0" />
            </div>
          ))}
        </div>
      </section>

      {/* Réseau */}
      <section className={SECTION}>
        <EnTeteSection
          icone="lan"
          titre={trad("Restrictions de périmètre réseau & Filtrage par adresses IP")}
          description={trad("Confinement de l'accès aux consoles d'administration et aux données bancaires critiques aux réseaux d'entreprise autorisés.")}
        >
          <CommandeGlobale id="toggle-ip-filter" titre={trad("Filtrage IP (Allowlist)")} etat={`Actif (${reseau.plages.length} plages autorisées)`} actif={reseau.filtrageActif} />
        </EnTeteSection>
        <div className="overflow-hidden rounded-lg border border-outline-variant/60 bg-surface-container-lowest">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="h-10 border-b border-outline-variant/60 bg-surface-container-low font-caption text-caption tracking-wider text-on-surface-variant uppercase">
                  <th className="px-space-md py-2 font-semibold">{trad("Plage CIDR / Adresse IP")}</th>
                  <th className="px-space-md py-2 font-semibold">{trad("Désignation & Localisation")}</th>
                  <th className="px-space-md py-2 font-semibold">{trad("Délivré par / Date")}</th>
                  <th className="px-space-md py-2 font-semibold">{trad("Validité")}</th>
                  <th className="px-space-md py-2 font-semibold">{trad("Statut")}</th>
                  <th className="px-space-md py-2 text-right font-semibold">{trad("Action")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/50 font-body-sm text-body-sm text-on-surface">
                {reseau.plages.map((p) => (
                  <tr key={p.cidr} className="h-12 transition-colors hover:bg-surface-container-low/40">
                    <td className="px-space-md py-2 font-mono font-semibold text-primary-container tabular">{p.cidr}</td>
                    <td className="px-space-md py-2">
                      <div className="flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-icon-sm text-on-surface-variant">{p.icone}</span>
                        <span>{p.designation}</span>
                      </div>
                    </td>
                    <td className="px-space-md py-2 text-on-surface-variant">{p.delivrance}</td>
                    <td className={cn("px-space-md py-2", p.temporaire ? "font-medium text-tertiary" : "text-on-surface-variant")}>{p.validite}</td>
                    <td className="px-space-md py-2">
                      <span
                        className={cn(
                          "rounded px-2 py-0.5 text-mini font-semibold",
                          p.temporaire ? "bg-tertiary-fixed text-on-tertiary-fixed-variant" : "bg-secondary-fixed text-on-secondary-fixed-variant",
                        )}
                      >
                        {p.temporaire ? trad("Temporaire") : trad("Actif")}
                      </span>
                    </td>
                    <td className="px-space-md py-2 text-right">
                      <ToastButton
                        toast={trad("Plage {cidr}", { cidr: p.cidr })}
                        toastDescription={trad("Modification de la plage soumise à double validation CISO.")}
                        toastTone="info"
                        aria-label={trad("Actions sur la plage {cidr}", { cidr: p.cidr })}
                        className="inline-flex h-8 w-8 items-center justify-center rounded text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
                      >
                        <span className="material-symbols-outlined text-icon-md">more_vert</span>
                      </ToastButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between border-t border-outline-variant/50 bg-surface-container-low/50 p-space-md">
            <span className="font-caption text-caption text-on-surface-variant">
              {trad("Toute tentative de connexion en dehors de ces plages sera consignée dans le SIEM central avec alerte de niveau 2.")}
            </span>
            <ToastButton
              toast={trad("Nouvelle plage IP")}
              toastDescription={trad("Saisie ouverte : la plage sera active après validation du CISO Groupe.")}
              toastTone="info"
              className="flex h-control-sm items-center gap-1.5 rounded border border-outline-variant/70 bg-surface-container-lowest px-space-md font-label-md text-label-sm font-semibold text-on-surface shadow-xs transition-colors hover:bg-surface-container"
            >
              <span className="material-symbols-outlined text-icon-md text-primary-container">add</span>
              <span>{trad("Ajouter une plage IP ou un sous-réseau VPN")}</span>
            </ToastButton>
          </div>
        </div>
      </section>

      {/* Gouvernance IA */}
      <section className={SECTION}>
        <EnTeteSection
          icone="cognition"
          titre={trad("Gouvernance de l'IA Souveraine & Usage des données confidentielles")}
          badges={
            <>
              <span className="flex items-center gap-1 rounded bg-secondary-fixed px-2 py-0.5 text-tiny font-semibold text-on-secondary-fixed-variant">
                <span className="h-1.5 w-1.5 rounded-full bg-secondary" />
                {trad("Modèle LLM On-Premise / Zone UEMOA & Europe")}
              </span>
              <span className="rounded bg-primary-fixed px-2 py-0.5 text-tiny font-semibold text-on-primary-fixed-variant">{trad("Garantie Zéro Fuite")}</span>
            </>
          }
          description={trad("Encadrement éthique et conformité des modèles d'assistance algorithmique aux standards de secret bancaire et de protection des données personnelles.")}
        >
          <CommandeGlobale id="toggle-govern-ai" titre={trad("Govern AI Tenant")} etat="Opérationnel & Souverain" actif={ia.actif} />
        </EnTeteSection>
        <div className="grid grid-cols-1 gap-space-lg md:grid-cols-2">
          {ia.engagements.map((e) => (
            <div key={e.titre} className="flex flex-col gap-1.5 rounded-lg border border-outline-variant/50 bg-surface-container-low/30 p-space-md">
              <div className="flex items-center gap-2 text-primary-container">
                <span className="material-symbols-outlined text-icon-md">{e.icone}</span>
                <span className={TITRE_CARTE}>{trad(e.titre)}</span>
              </div>
              <p className="font-body-sm text-body-sm leading-relaxed text-on-surface-variant">{trad(e.texte)}</p>
              <div className="mt-2 flex items-center gap-1.5 border-t border-outline-variant/30 pt-2 font-caption text-caption font-medium text-secondary">
                <span className="material-symbols-outlined text-icon-sm">{e.iconeGarantie}</span>
                {e.garantie}
              </div>
            </div>
          ))}
        </div>
        <div className="flex flex-col items-start justify-between gap-space-md rounded-lg border border-primary-container/30 bg-secondary-container/20 p-space-md sm:flex-row sm:items-center">
          <div className="flex max-w-3xl items-start gap-space-md">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-primary-container text-on-primary">
              <span className="material-symbols-outlined text-icon-md">how_to_reg</span>
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-label-md text-label-sm font-semibold text-primary">{trad("Human-in-the-Loop Obligatoire (Supervision RCCI)")}</span>
                <span className="rounded bg-primary-container px-2 py-0.5 text-tiny font-semibold text-on-primary">{trad("Verrouillé BCEAO")}</span>
              </div>
              <p className="mt-0.5 font-body-sm text-body-sm text-on-surface-variant">
                {trad(
                  "Exiger obligatoirement la relecture, modification et signature humaine qualifiée d'un Responsable Conformité (RCCI) avant toute adoption d'une recommandation ou remédiation formulée par l'IA.",
                )}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span className="material-symbols-outlined text-icon-lg text-on-surface-variant" title={trad("Paramètre verrouillé par la politique réglementaire du Groupe")}>
              lock
            </span>
            <div
              role="switch"
              aria-checked="true"
              aria-disabled="true"
              aria-label={trad("Human-in-the-Loop obligatoire")}
              className="relative h-6 w-11 cursor-not-allowed rounded-full bg-primary-container opacity-90"
            >
              <div className="absolute top-0.5 right-0.5 h-5 w-5 rounded-full bg-surface-container-lowest shadow-xs" />
            </div>
          </div>
        </div>
        <div className="flex flex-col justify-between gap-space-md pt-space-xs sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 font-body-sm text-body-sm text-on-surface-variant">
            <span className="material-symbols-outlined text-icon-md text-primary-container">history_toggle_off</span>
            <span>{trad("Journal d'audit IA WORM : Toutes les requêtes, citations juridiques et décisions sont immuables et scellées par horodatage RFC 3161.")}</span>
          </div>
          <ToastButton toast={trad("Rapport de conformité IA")} toastDescription={trad("Le rapport PDF signé est en cours de génération.")} className={cn(BOUTON, "shrink-0 gap-1.5 font-semibold")}>
            <span className="material-symbols-outlined text-icon-md text-primary-container">verified</span>
            <span>{trad("Consulter le rapport de conformité éthique & IA souveraine (PDF)")}</span>
          </ToastButton>
        </div>
      </section>

      {/* Barre d'enregistrement */}
      <div className="sticky bottom-4 z-20 flex flex-col items-center justify-between gap-space-md rounded-xl border border-outline-variant/80 bg-surface-container-lowest/95 px-space-xl py-space-md shadow-lg backdrop-blur-md sm:flex-row">
        <div className="flex items-center gap-space-md">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-outline-variant/60 bg-surface-container-low text-primary-container">
            <span className="material-symbols-outlined text-icon-md">verified</span>
          </div>
          <div className="flex flex-col">
            <span className={TITRE_CARTE}>{trad("Politique de sécurité à jour et conforme")}</span>
            <span className="font-caption text-caption text-on-surface-variant">
              {trad("Dernière révision homologuée par le CISO Groupe (")}
              <span className="font-mono">{politique.revision.email}</span>
              {trad(") le")} <span className="tabular-nums">{politique.revision.horodatage}</span>
            </span>
          </div>
        </div>
        <div className="flex w-full items-center justify-end gap-space-sm sm:w-auto">
          <button
            type="button"
            onClick={annuler}
            className="h-input rounded-lg border border-outline-variant/70 bg-surface-container-low px-space-md font-label-md text-label-sm font-medium text-on-surface transition-colors hover:bg-surface-container"
          >
            {trad("Annuler modifications")}
          </button>
          <ToastButton
            id="save-policy-btn"
            toast={trad("Politique enregistrée avec succès")}
            toastDescription={trad("Nouvelle version signée et propagée aux agents de filtrage.")}
            className="flex h-input items-center gap-2 rounded-lg bg-primary-container px-space-xl font-label-md text-label-sm font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary"
          >
            <span className="material-symbols-outlined text-icon-md">save</span>
            <span>{trad("Enregistrer la politique de sécurité")}</span>
          </ToastButton>
        </div>
      </div>
    </div>
  );
}
