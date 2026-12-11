"use client";

import Link from "next/link";
import { startTransition, useActionState, useState, type FormEvent, type ReactNode } from "react";
import { Badge, Button, CardHeader, Field, Icon, Input, Select, Textarea, useToast } from "@/components/ui";
import type { SecuriteReelle } from "@/lib/api/securite-reelle";
import { cn } from "@/lib/cn";
import { enregistrerMessagerie, modifierRegles, supprimerMessagerie, testerMessagerie, type EtatSecurite } from "./actions-securite";
import { useT } from "@/i18n/client";

const CARTE = "rounded-xl border border-line bg-surface-container-lowest p-space-xl shadow-hairline";

function Erreur({ etat }: { etat: EtatSecurite }) {
  return etat.erreur ? (
    <p role="alert" className="rounded-lg bg-error-container p-space-sm text-body-sm text-on-error-container">
      {etat.erreur}
    </p>
  ) : null;
}

/** Action serveur avec toast de réussite ; le formulaire garde ses champs si l’API refuse. */
function useOperation(operation: (e: EtatSecurite, f: FormData) => Promise<EtatSecurite>, titre: string) {
  const toast = useToast();
  const [etat, agir, enCours] = useActionState<EtatSecurite, FormData>(async (precedent, form) => {
    const suivant = await operation(precedent, form);
    if (suivant.ok) toast({ title: titre, description: suivant.ok, tone: "success" });
    return suivant;
  }, {});
  const soumettre = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    startTransition(() => agir(form));
  };
  return { etat, soumettre, enCours };
}

function Case({ name, defaultChecked, disabled, onChange, children }: { name: string; defaultChecked: boolean; disabled?: boolean; onChange?: (v: boolean) => void; children: ReactNode }) {
  return (
    <label className={cn("flex items-start gap-space-sm text-body-sm text-on-surface", disabled && "opacity-60")}>
      <input type="checkbox" name={name} defaultChecked={defaultChecked} disabled={disabled} onChange={(e) => onChange?.(e.target.checked)} className="mt-1" />
      <span>{children}</span>
    </label>
  );
}

/** Règles de sécurité de l’organisation : séparation des tâches et MFA obligatoire. */
export function ReglesSecurite({ donnees }: { donnees: SecuriteReelle }) {
  const t = useT();
  const { etat, soumettre, enCours } = useOperation(modifierRegles, "Règles de sécurité");
  const [sod, setSod] = useState(donnees.separationTaches);
  const lecture = !donnees.peutGerer;
  return (
    <section className={CARTE}>
      <CardHeader
        icon="policy"
        title={t("Règles de sécurité")}
        subtitle={lecture ? t("Lecture seule : la permission « Modifier les paramètres » est requise.") : t("Chaque modification est journalisée.")}
      />
      <form onSubmit={soumettre} className="flex flex-col gap-space-lg">
        <input type="hidden" name="sodAvant" value={donnees.separationTaches ? "1" : "0"} />
        <Case name="segregationOfDuties" defaultChecked={donnees.separationTaches} disabled={lecture} onChange={setSod}>
          <span className="font-semibold">{t("Séparation des tâches")}</span>
          <span className="block text-caption text-on-surface-variant">{t("L’auteur d’un élément (action, rapport, preuve…) ne peut pas le valider lui-même.")}</span>
        </Case>
        {!sod && donnees.separationTaches && (
          <Field label={t("Motif de la désactivation")} required htmlFor="sod-motif" hint={t("20 caractères au moins ; journalisé.")}>
            <Textarea id="sod-motif" name="reason" rows={2} required minLength={20} placeholder={t("Équipe de deux personnes pendant la phase pilote")} />
          </Field>
        )}
        <Field label={t("Double authentification obligatoire")} htmlFor="politique-mfa" hint={t("Les rôles d’administration y sont toujours soumis.")}>
          <Select
            id="politique-mfa"
            name="mfaPolicy"
            defaultValue={donnees.politiqueMfa}
            disabled={lecture}
            options={[
              { value: "all", label: t("Pour tous les comptes") },
              { value: "admins", label: t("Pour les seuls administrateurs") },
            ]}
          />
        </Field>
        <ul className="flex flex-col gap-1 rounded-lg bg-surface-container-low p-space-md text-caption text-on-surface-variant">
          <li className="flex items-center gap-space-xs">
            <Icon name="timer" size="xs" /> {t("Session fermée après 30 minutes d’inactivité, et au plus tard 12 heures après son ouverture.")}
          </li>
          <li className="flex items-center gap-space-xs">
            <Icon name="password" size="xs" /> {t("Mot de passe : 12 caractères au moins.")}
          </li>
          <li className="flex items-center gap-space-xs">
            <Icon name="event" size="xs" /> {t("Double authentification : 7 jours pour l’activer après la première connexion.")}
          </li>
        </ul>
        <Erreur etat={etat} />
        {!lecture && (
          <Button type="submit" icon="save" disabled={enCours} className="self-start">
            {enCours ? t("Enregistrement…") : t("Enregistrer")}
          </Button>
        )}
      </form>
    </section>
  );
}

/** Messagerie de l’organisation : serveur SMTP propre ou serveur de la plateforme ; courriel d’essai. */
export function MessagerieOrganisation({ donnees }: { donnees: SecuriteReelle }) {
  const t = useT();
  const m = donnees.messagerie;
  const enregistrement = useOperation(enregistrerMessagerie, "Messagerie");
  const suppression = useOperation(supprimerMessagerie, "Messagerie");
  const essai = useOperation(testerMessagerie, "Courriel d’essai");
  const [ouvert, setOuvert] = useState(false);
  if (!m) return null;
  return (
    <section className={CARTE}>
      <CardHeader icon="mail" title={t("Messagerie de l’organisation")} subtitle={t("Invitations, relances et rapports planifiés partent par ce serveur.")} />
      <div className="flex flex-col gap-space-lg">
        <div className="flex flex-wrap items-center justify-between gap-space-sm rounded-lg bg-surface-container-low p-space-md">
          <p className="text-body-sm text-on-surface">
            {m.configuree ? (
              <>
                {t("Serveur propre :")} <span className="font-mono">{m.hote}</span>
                {t(":{port} · expéditeur", { port: m.port })} <span className="font-semibold">{m.expediteur}</span>
              </>
            ) : (
              t("Les courriels partent par le serveur de la plateforme Govern One.")
            )}
          </p>
          <Badge tone={m.configuree && m.active ? "success" : "muted"} size="xs">
            {m.configuree ? (m.active ? t("Serveur propre actif") : t("Serveur propre inactif")) : t("Serveur de la plateforme")}
          </Badge>
        </div>

        {!ouvert ? (
          <Button variant="secondary" icon="settings" onClick={() => setOuvert(true)} className="self-start">
            {m.configuree ? t("Modifier le serveur") : t("Configurer un serveur propre")}
          </Button>
        ) : (
          <form key={enregistrement.etat.envoi ?? 0} onSubmit={enregistrement.soumettre} className="flex flex-col gap-space-md">
            <div className="grid grid-cols-1 gap-space-md sm:grid-cols-3">
              <div className="sm:col-span-2">
                <Field label={t("Serveur SMTP")} required htmlFor="smtp-hote">
                  <Input id="smtp-hote" name="host" required defaultValue={m.hote} placeholder="smtp.mon-organisation.bj" />
                </Field>
              </div>
              <Field label={t("Port")} required htmlFor="smtp-port" hint={t("587 (STARTTLS) ou 465 (SMTPS).")}>
                <Input id="smtp-port" name="port" type="number" required defaultValue={m.port} />
              </Field>
            </div>
            <Case name="secure" defaultChecked={m.securise}>
              {t("Connexion chiffrée dès l’ouverture (SMTPS, port 465)")}
            </Case>
            <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2">
              <Field label={t("Identifiant")} htmlFor="smtp-utilisateur">
                <Input id="smtp-utilisateur" name="username" defaultValue={m.utilisateur} autoComplete="off" />
              </Field>
              <Field label={t("Mot de passe")} htmlFor="smtp-mdp" hint={m.configuree ? t("Vide : mot de passe actuel conservé.") : t("Chiffré, jamais réaffiché.")}>
                <Input id="smtp-mdp" name="password" type="password" autoComplete="new-password" />
              </Field>
            </div>
            {m.configuree && (
              <Case name="effacerMotDePasse" defaultChecked={false}>
                {t("Supprimer le mot de passe enregistré")}
              </Case>
            )}
            <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2">
              <Field label={t("Adresse d’expédition")} required htmlFor="smtp-expediteur">
                <Input id="smtp-expediteur" name="fromAddress" type="email" required defaultValue={m.expediteur} />
              </Field>
              <Field label={t("Nom d’expéditeur")} htmlFor="smtp-nom">
                <Input id="smtp-nom" name="fromName" defaultValue={m.nomExpediteur} placeholder={t("Conformité · Mon organisation")} />
              </Field>
            </div>
            <Case name="enabled" defaultChecked={m.configuree ? m.active : true}>
              {t("Utiliser ce serveur (décoché : paramètres conservés, envoi par la plateforme)")}
            </Case>
            <Erreur etat={enregistrement.etat} />
            <div className="flex flex-wrap gap-space-sm">
              <Button type="submit" icon="save" disabled={enregistrement.enCours}>
                {enregistrement.enCours ? t("Enregistrement…") : t("Enregistrer")}
              </Button>
              <Button type="button" variant="ghost" onClick={() => setOuvert(false)}>
                {t("Annuler")}
              </Button>
            </div>
          </form>
        )}

        {m.configuree && (
          <div className="flex flex-col gap-space-sm border-t border-line pt-space-md">
            <form onSubmit={essai.soumettre} className="flex flex-wrap items-end gap-space-sm">
              <div className="min-w-60 flex-1">
                <Field label={t("Envoyer un courriel d’essai à")} htmlFor="smtp-essai">
                  <Input id="smtp-essai" name="to" type="email" required defaultValue={donnees.email} />
                </Field>
              </div>
              <Button type="submit" variant="secondary" icon="send" disabled={essai.enCours}>
                {essai.enCours ? t("Envoi…") : t("Tester")}
              </Button>
            </form>
            <Erreur etat={essai.etat} />
            <form
              onSubmit={(e) => {
                if (!confirm("Supprimer la messagerie propre ? Les courriels repartiront par le serveur de la plateforme.")) e.preventDefault();
                else suppression.soumettre(e);
              }}
            >
              <Button type="submit" variant="ghost" icon="delete" disabled={suppression.enCours} className="text-error">
                {t("Revenir au serveur de la plateforme")}
              </Button>
            </form>
            <Erreur etat={suppression.etat} />
          </div>
        )}
      </div>
    </section>
  );
}

/** Bandeau d'alerte en tête de rubrique quand la chaîne du journal d'audit est rompue. */
export function AlerteJournal({ donnees }: { donnees: SecuriteReelle }) {
  const t = useT();
  const i = donnees.integrite;
  if (!donnees.peutLireJournal || !i || i.valide) return null;
  return (
    <div role="alert" className="flex items-start gap-space-md rounded-xl border border-error/30 bg-error-container p-space-md text-on-error-container">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-error text-on-error">
        <Icon name="gpp_bad" />
      </span>
      <div className="min-w-0 flex-1 text-body-sm">
        <p className="font-bold">{t("Chaîne rompue à l’entrée n° {v1}", { v1: i.rupture ?? "?" })}</p>
        <p>{t("{entrees} entrées vérifiées avant la rupture : une entrée a été modifiée ou supprimée. Signalez-le à votre contact Govern One.", { entrees: i.entrees })}</p>
      </div>
      <Link href="/administration/journal" className="shrink-0 self-center rounded-lg border border-error/40 px-space-md py-1.5 text-label-sm font-semibold hover:bg-error/10">
        {t("Ouvrir le journal")}
      </Link>
    </div>
  );
}
