"use client";

import { useActionState, useState, type ReactNode } from "react";
import { Icon } from "@/components/ui";
import { cn } from "@/lib/cn";
import { useLangue, useT } from "@/i18n/client";
import { Pastille, STATUTS_SIGNALEMENT } from "@/features/anti-corruption/elements-ethique";
import { deposerSignalement, ecrireSignalement, type EtatCanal, suivreSignalement } from "./actions-canal";
import { CARTE, CATEGORIES_SIGNALEMENT, ConfirmationCanal, EnteteCanal, ETAPES_SUIVI, EtapesDepot, PiedCanal, Reassurance, rangSuivi, Surtitre, type VueCanal } from "./elements-canal";
import { recepissePdf } from "./recepisse-pdf";

type Acces = { code: string; secret: string };

/* Boutons et champs du canal (mêmes proportions que la maquette). */
const BOUTON =
  "inline-flex h-10.5 items-center justify-center gap-1.75 rounded-xl px-4.5 text-label-md font-semibold whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-50";
const PRINCIPAL = cn(BOUTON, "bg-primary-container text-on-primary hover:bg-primary");
const SECONDAIRE_S = "inline-flex h-8.5 items-center gap-1.5 rounded-xl border border-line bg-surface-container-lowest px-3 text-compact font-semibold text-ink hover:bg-surface-container-low";
const CHAMP = "w-full rounded-xl border border-line bg-surface-container-lowest px-3.25 py-2.75 text-body-md text-ink placeholder:text-outline focus:border-primary-container focus:outline-none";
const LIBELLE = "flex items-baseline gap-1 text-compact font-semibold text-ink";
const OMBRE = "shadow-formulaire";

const locale = (l: string) => (l === "en" ? "en-GB" : "fr-FR");

const Erreur = ({ texte }: { texte?: string }) => {
  const t = useT();
  return texte ? (
    <p role="alert" className="rounded-xl bg-error-container p-space-sm text-body-sm text-on-error-container">
      {t(texte)}
    </p>
  ) : null;
};

/** Canal public de signalement (sans compte) : dépôt guidé, récépissé, puis suivi par code et secret. */
export function CanalSignalementApi({ tenantId }: { tenantId: string }) {
  const [vue, setVue] = useState<VueCanal>("depot");
  /** Identifiants remis au dépôt, repris pour ouvrir le suivi (gardés en mémoire seulement). */
  const [acces, setAcces] = useState<Acces | null>(null);
  const [depose, setDepose] = useState(false);
  /** Change à chaque « Fermer le dossier » pour repartir d’un suivi vierge. */
  const [session, setSession] = useState(0);
  const ouvrirSuivi = (a: Acces) => {
    setAcces(a);
    setVue("suivi");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="flex min-h-screen flex-col bg-canvas-vert text-ink">
      <EnteteCanal vue={vue} onVue={setVue} />
      <main className="w-full grow">
        {/* Le dépôt reste monté quand on consulte le suivi : le brouillon n'est pas perdu. */}
        <div hidden={vue !== "depot"} className="mx-auto grid max-w-300 grid-cols-1 items-start gap-10 px-5 pt-10 lg:grid-cols-[25rem_minmax(0,1fr)] lg:gap-12 lg:px-12">
          <Reassurance atteinte={depose ? 2 : 0} />
          <Depot tenantId={tenantId} onDepose={() => setDepose(true)} onSuivi={ouvrirSuivi} />
        </div>
        {vue === "suivi" && (
          <Suivi
            key={`${session}-${acces?.code ?? ""}`}
            tenantId={tenantId}
            acces={acces}
            onFermer={() => {
              setAcces(null);
              setSession((s) => s + 1);
            }}
          />
        )}
      </main>
      <PiedCanal />
    </div>
  );
}

/* ------------------------------------------------------------------ Dépôt */

const REPONSES_EN_COURS = [
  ["yes", "Oui"],
  ["no", "Non"],
  ["unknown", "Je ne sais pas"],
] as const;

function Depot({ tenantId, onDepose, onSuivi }: { tenantId: string; onDepose: () => void; onSuivi: (a: Acces) => void }) {
  const t = useT();
  const langue = useLangue();
  const [etat, agir, enCours] = useActionState<EtatCanal, FormData>(async (precedent, form) => {
    const suivant = await deposerSignalement(precedent, form);
    if (suivant.depot) onDepose();
    return suivant;
  }, {});
  const [etape, setEtape] = useState(0);
  const [categorie, setCategorie] = useState("");
  const [description, setDescription] = useState("");
  const [enCoursFaits, setEnCoursFaits] = useState("");
  const [anonyme, setAnonyme] = useState(true);
  const [alerte, setAlerte] = useState("");

  if (etat.depot) return <Recepisse depot={etat.depot} onSuivi={() => onSuivi(etat.depot!)} />;

  const choisie = CATEGORIES_SIGNALEMENT.find((c) => c.value === categorie);
  const suivante = () => {
    if (etape === 0 && !categorie) return setAlerte("Choisissez le type de faits.");
    if (etape === 1 && description.trim().length < 20) return setAlerte("Décrivez les faits en 20 caractères au moins.");
    setAlerte("");
    setEtape(etape + 1);
  };
  const facultatif = <span className="text-body-sm font-normal text-outline">{t("facultatif")}</span>;

  return (
    <form action={agir} className={cn(CARTE, OMBRE, "flex flex-col gap-5.5 px-5 py-6 sm:px-7.5 sm:py-7")}>
      <input type="hidden" name="tenantId" value={tenantId} />
      <input type="hidden" name="lang" value={langue} />
      <input type="hidden" name="category" value={categorie} />
      <input type="hidden" name="ongoing" value={enCoursFaits} />
      <EtapesDepot actif={etape} />

      {/* Étape 1 : type de faits */}
      <fieldset hidden={etape !== 0} className="flex flex-col gap-3">
        <legend className="mb-3 text-label-md text-ink">{t("De quoi s’agit-il ?")}</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {CATEGORIES_SIGNALEMENT.map((c) => {
            const actif = c.value === categorie;
            return (
              <button
                key={c.value}
                type="button"
                aria-pressed={actif}
                onClick={() => {
                  setCategorie(c.value);
                  setAlerte("");
                }}
                className={cn(
                  "flex flex-col items-center gap-1.5 rounded-xl px-1.5 py-3 text-center text-label-sm font-semibold transition-colors",
                  actif ? "border-2 border-primary-container bg-forest-tint text-primary-container" : "border border-line text-on-surface-variant hover:bg-surface-container-low",
                )}
              >
                <Icon name={c.icone} size="lg" className={actif ? "text-primary-container" : "text-forest-secondary"} />
                {t(c.label)}
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Étape 2 : le récit */}
      <fieldset hidden={etape !== 1} className="flex flex-col gap-5.5">
        {choisie && (
          <div className="flex items-center gap-2.5 rounded-xl bg-forest-tint px-3 py-2.5 text-compact">
            <Icon name={choisie.icone} size="sm" className="text-primary-container" />
            <span>
              <b>{t("Type de faits :")}</b> {t(choisie.label)}
            </span>
            <button type="button" onClick={() => setEtape(0)} className="ms-auto text-body-sm font-semibold text-primary-container underline">
              {t("Modifier")}
            </button>
          </div>
        )}
        <div className="flex flex-col gap-2">
          <label htmlFor="cs-desc" className={LIBELLE}>
            {t("Que s’est-il passé ?")} <span className="text-danger">*</span>
          </label>
          <textarea
            id="cs-desc"
            name="description"
            maxLength={5000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={t("Décrivez les faits avec vos mots.")}
            className={cn(CHAMP, "h-44.5 resize-y leading-relaxed")}
          />
          <span className="flex justify-between gap-space-md text-body-sm text-outline">
            <span>{t("Qui, quoi, où, quand, comment vous l’avez appris. Évitez les données personnelles inutiles.")}</span>
            <span className="tabular shrink-0">
              {description.length.toLocaleString(locale(langue))} / {(5000).toLocaleString(locale(langue))}
            </span>
          </span>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label htmlFor="cs-date" className={LIBELLE}>
              {t("Quand ?")} {facultatif}
            </label>
            <input id="cs-date" name="factsDate" type="date" className={cn(CHAMP, "tabular")} />
          </div>
          <div className="flex flex-col gap-2">
            <span id="cs-encours" className={LIBELLE}>
              {t("Les faits durent-ils encore ?")} {facultatif}
            </span>
            <div role="radiogroup" aria-labelledby="cs-encours" className="flex gap-1.5">
              {REPONSES_EN_COURS.map(([v, l]) => (
                <button
                  key={v}
                  type="button"
                  role="radio"
                  aria-checked={enCoursFaits === v}
                  onClick={() => setEnCoursFaits(enCoursFaits === v ? "" : v)}
                  className={cn(
                    "flex-1 rounded-xl py-2.75 text-compact font-semibold transition-colors",
                    enCoursFaits === v ? "bg-primary-container text-on-primary" : "border border-line text-ink-muted hover:bg-surface-container-low",
                  )}
                >
                  {t(l)}
                </button>
              ))}
            </div>
          </div>
        </div>
        <p className="flex items-start gap-2.5 rounded-xl border border-warning-line bg-warning-tint px-3.5 py-3 text-body-sm text-warning">
          <Icon name="tips_and_updates" size="sm" className="mt-px shrink-0" />
          {t("Pour protéger votre anonymat, n’écrivez pas d’élément qui vous identifie (votre poste précis, une conversation à deux…).")}
        </p>
      </fieldset>

      {/* Étape 3 : identité et envoi */}
      <fieldset hidden={etape !== 2} className="flex flex-col gap-3">
        <legend className="mb-3 text-label-md text-ink">{t("Souhaitez-vous donner votre identité ?")}</legend>
        <input type="hidden" name="anonymous" value={anonyme ? "on" : ""} />
        <div role="radiogroup" className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <ChoixIdentite actif={anonyme} onClick={() => setAnonyme(true)} titre="Rester anonyme" texte="Vous suivrez le dossier avec votre code et votre secret." />
          <ChoixIdentite actif={!anonyme} onClick={() => setAnonyme(false)} titre="Donner mon identité" texte="Nom et e-mail, visibles par le seul référent." />
        </div>
        {!anonyme && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <label htmlFor="cs-nom" className={LIBELLE}>
                {t("Nom")}
              </label>
              <input id="cs-nom" name="name" autoComplete="name" className={CHAMP} />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="cs-mail" className={LIBELLE}>
                {t("Adresse e-mail")}
              </label>
              <input id="cs-mail" name="email" type="email" autoComplete="email" className={CHAMP} />
            </div>
          </div>
        )}
      </fieldset>

      <Erreur texte={alerte || etat.erreur} />

      <div className="flex flex-wrap items-center justify-between gap-space-md border-t border-line pt-4">
        {etape > 0 ? (
          <button type="button" onClick={() => setEtape(etape - 1)} className="flex h-10.5 items-center gap-1.75 text-label-md font-semibold text-ink-muted hover:text-ink">
            <Icon name="arrow_back" size="sm" />
            {t("Retour")}
          </button>
        ) : (
          <span />
        )}
        <div className="flex items-center gap-3.5">
          <span className="hidden items-center gap-1 text-body-sm text-outline sm:flex">
            <Icon name="save" size="xs" />
            {t("Rien n’est envoyé avant la dernière étape")}
          </span>
          {etape < 2 ? (
            <button type="button" onClick={suivante} className={PRINCIPAL}>
              {t("Continuer")}
              <Icon name="arrow_forward" size="sm" />
            </button>
          ) : (
            <button type="submit" disabled={enCours} className={PRINCIPAL}>
              <Icon name="send" size="sm" />
              {enCours ? t("Envoi…") : t("Transmettre le signalement")}
            </button>
          )}
        </div>
      </div>
    </form>
  );
}

function ChoixIdentite({ actif, onClick, titre, texte }: { actif: boolean; onClick: () => void; titre: string; texte: string }) {
  const t = useT();
  return (
    <button
      type="button"
      role="radio"
      aria-checked={actif}
      onClick={onClick}
      className={cn(
        "flex flex-col gap-1.25 rounded-xl px-3.5 py-3 text-left transition-colors",
        actif ? "border-2 border-primary-container bg-forest-tint" : "border border-line hover:bg-surface-container-low",
      )}
    >
      <span className={cn("flex items-center gap-1.75 text-compact", actif ? "font-bold text-primary-container" : "font-semibold text-ink")}>
        <Icon name={actif ? "radio_button_checked" : "radio_button_unchecked"} size="sm" className={actif ? "" : "text-outline"} />
        {t(titre)}
      </span>
      <span className="text-body-sm text-ink-muted">{t(texte)}</span>
    </button>
  );
}

/* ------------------------------------------------------------------ Récépissé */

function Identifiant({ libelle, valeur }: { libelle: string; valeur: string }) {
  const t = useT();
  const [copie, setCopie] = useState(false);
  return (
    <div className="min-w-0 flex-1 rounded-2xl border border-line bg-surface-container-lowest px-4.5 py-4">
      {/* Bouton sur la ligne du libellé : la valeur garde toute la largeur et tient sur une ligne. */}
      <div className="flex items-center justify-between gap-space-sm">
        <Surtitre>{t(libelle)}</Surtitre>
        <button
          type="button"
          onClick={() => {
            void navigator.clipboard?.writeText(valeur);
            setCopie(true);
          }}
          className={cn(SECONDAIRE_S, "h-7.5 shrink-0")}
        >
          <Icon name={copie ? "check" : "content_copy"} size="sm" />
          {copie ? t("Copié") : t("Copier")}
        </button>
      </div>
      <p className="tabular mt-2 font-mono text-headline-md font-bold tracking-wide break-all text-primary-container">{valeur}</p>
    </div>
  );
}

const SUITE = [
  ["mark_email_read", "Sous 7 jours", "Accusé de réception visible dans votre suivi."],
  ["forum", "Pendant l’analyse", "Le référent peut vous poser des questions : revenez consulter le suivi."],
  ["gavel", "Sous 3 mois", "Information sur les suites données."],
] as const;

function Recepisse({ depot, onSuivi }: { depot: Acces; onSuivi: () => void }) {
  const t = useT();
  const langue = useLangue();
  const [note, setNote] = useState(false);
  const [recuLe] = useState(() => new Date().toLocaleString(locale(langue), { dateStyle: "long", timeStyle: "short" }));
  const telecharger = () => {
    const pdf = recepissePdf({
      titre: t("Récépissé de signalement"),
      recuLe: t("Reçu le {date}", { date: recuLe }),
      libelleCode: t("Code du dossier"),
      code: depot.code,
      libelleSecret: t("Secret"),
      secret: depot.secret,
      avertissement: t("Ils ne seront plus jamais affichés et personne ne peut les retrouver pour vous, pas même le référent. Sans eux, vous ne pourrez plus suivre ce dossier."),
      suite: SUITE.map(([, titre, texte]) => `${t(titre)} : ${t(texte)}`),
    });
    const lien = document.createElement("a");
    lien.href = URL.createObjectURL(pdf);
    lien.download = `recepisse-${depot.code}.pdf`;
    lien.click();
    URL.revokeObjectURL(lien.href);
  };

  return (
    <section aria-live="polite" className={cn(CARTE, OMBRE, "flex flex-col gap-5.5 p-5 sm:p-7.5")}>
      <div className="flex items-center gap-4">
        <span className="flex h-13 w-13 shrink-0 items-center justify-center rounded-full bg-success-tint text-success">
          <Icon name="check_circle" size="2xl" filled />
        </span>
        <div>
          <h2 className="text-headline-md font-bold text-primary-container">{t("Signalement transmis")}</h2>
          <p className="mt-0.75 text-compact text-ink-muted">{t("Reçu le {date} · le référent déontologue est prévenu.", { date: recuLe })}</p>
        </div>
      </div>
      <div className="flex flex-col gap-3.5 rounded-2xl border border-line bg-canvas p-4.5">
        <p className="flex items-center gap-2 text-label-md font-bold text-warning">
          <Icon name="key" />
          {t("Notez ces deux identifiants maintenant")}
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Identifiant libelle="Code du dossier" valeur={depot.code} />
          <Identifiant libelle="Secret" valeur={depot.secret} />
        </div>
        <p className="text-body-sm text-ink-muted">
          {t("Ils ne seront plus jamais affichés et personne ne peut les retrouver pour vous, pas même le référent. Sans eux, vous ne pourrez plus suivre ce dossier.")}
        </p>
        <div className="flex flex-wrap gap-2.5">
          <button type="button" onClick={telecharger} className={SECONDAIRE_S}>
            <Icon name="download" size="sm" />
            {t("Télécharger le récépissé (PDF)")}
          </button>
          <button type="button" onClick={() => window.print()} className={SECONDAIRE_S}>
            <Icon name="print" size="sm" />
            {t("Imprimer")}
          </button>
        </div>
      </div>
      <label className="flex cursor-pointer items-center gap-2.5 text-compact font-medium text-ink">
        <input type="checkbox" checked={note} onChange={(e) => setNote(e.target.checked)} className="peer sr-only" />
        <Icon name={note ? "check_box" : "check_box_outline_blank"} filled={note} className="rounded text-primary-container peer-focus-visible:outline-2 peer-focus-visible:outline-forest" />
        {t("J’ai noté mon code et mon secret en lieu sûr")}
      </label>
      <div>
        <Surtitre className="mb-2.5">{t("La suite")}</Surtitre>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {SUITE.map(([icone, titre, texte]) => (
            <div key={titre} className="rounded-xl border border-line p-3.25">
              <Icon name={icone} className="text-forest-secondary" />
              <p className="mt-1.75 text-compact font-semibold text-ink">{t(titre)}</p>
              <p className="mt-0.75 text-body-sm text-ink-muted">{t(texte)}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-space-md border-t border-line pt-4">
        <span className="text-body-sm text-ink-muted">{t("Sur un appareil partagé, fermez cet onglet après avoir noté vos identifiants.")}</span>
        <button type="button" disabled={!note} onClick={onSuivi} className={PRINCIPAL}>
          <Icon name="key" size="sm" />
          {t("Accéder à mon suivi")}
        </button>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ Suivi */

function Suivi({ tenantId, acces, onFermer }: { tenantId: string; acces: Acces | null; onFermer: () => void }) {
  const t = useT();
  const [etat, suivre, enCours] = useActionState<EtatCanal, FormData>(suivreSignalement, {});
  const [voirSecret, setVoirSecret] = useState(false);
  return (
    <div className="mx-auto grid max-w-310 grid-cols-1 items-start gap-8 px-5 pt-9 lg:grid-cols-[21.25rem_minmax(0,1fr)] lg:px-12">
      <form action={suivre} className={cn(CARTE, "flex flex-col gap-3.5 p-5.5")}>
        <input type="hidden" name="tenantId" value={tenantId} />
        <h1 className="text-body-lg font-bold text-primary-container">{t("Suivre mon signalement")}</h1>
        <p className="text-body-sm text-ink-muted">{t("Saisissez les identifiants remis lors du dépôt.")}</p>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="sv-code" className={LIBELLE}>
            {t("Code du dossier")}
          </label>
          <input id="sv-code" name="code" required autoComplete="off" defaultValue={acces?.code} className={cn(CHAMP, "tabular font-mono tracking-wider")} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="sv-secret" className={LIBELLE}>
            {t("Secret")}
          </label>
          <div className="relative">
            <input
              id="sv-secret"
              name="secret"
              type={voirSecret ? "text" : "password"}
              required
              autoComplete="off"
              defaultValue={acces?.secret}
              className={cn(CHAMP, "pe-10", !voirSecret && "tracking-widest")}
            />
            <button
              type="button"
              onClick={() => setVoirSecret(!voirSecret)}
              aria-label={voirSecret ? t("Masquer le secret") : t("Afficher le secret")}
              className="absolute inset-y-0 end-0 flex items-center px-3 text-outline hover:text-ink"
            >
              <Icon name={voirSecret ? "visibility_off" : "visibility"} size="sm" />
            </button>
          </div>
        </div>
        <Erreur texte={etat.erreur} />
        <button type="submit" disabled={enCours} className={PRINCIPAL}>
          <Icon name="lock_open" size="sm" />
          {enCours ? t("Recherche…") : t("Ouvrir mon dossier")}
        </button>
        <p className="text-body-sm text-outline">
          {t("Identifiants perdus ? Déposez un nouveau signalement en mentionnant le précédent : aucun moyen de récupération n’existe, c’est ce qui garantit votre anonymat.")}
        </p>
      </form>
      {etat.suivi ? (
        <Dossier key={etat.suivi.code} tenantId={tenantId} initial={etat.suivi} onFermer={onFermer} />
      ) : (
        <div className="hidden flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-line px-6 py-20 text-center text-body-md text-ink-muted lg:flex">
          <Icon name="folder_open" size="2xl" className="text-outline" />
          {t("Votre dossier s’affichera ici une fois vos identifiants saisis.")}
        </div>
      )}
    </div>
  );
}

type DonneesSuivi = NonNullable<EtatCanal["suivi"]>;

function Dossier({ tenantId, initial, onFermer }: { tenantId: string; initial: DonneesSuivi; onFermer: () => void }) {
  const t = useT();
  const langue = useLangue();
  const [fil, ecrire, ecriture] = useActionState<EtatCanal, FormData>(ecrireSignalement, {});
  const [represailles, setRepresailles] = useState(false);
  const [fermeture, setFermeture] = useState(false);
  const suivi = fil.suivi ?? initial;
  const rang = rangSuivi(suivi.statut);
  const date = (d: string, court = false) =>
    d ? new Date(d).toLocaleString(locale(langue), court ? { day: "numeric", month: "short", year: "numeric" } : { dateStyle: "medium", timeStyle: "short" }) : "";
  const categorie = CATEGORIES_SIGNALEMENT.find((c) => c.value === suivi.categorie);
  const sousTitre = [
    categorie && t(categorie.label),
    suivi.depotLe && (suivi.anonyme === false ? t("déposé le {date}", { date: date(suivi.depotLe, true) }) : t("déposé anonymement le {date}", { date: date(suivi.depotLe, true) })),
  ].filter(Boolean);

  return (
    <section className={cn(CARTE, "overflow-hidden")}>
      <header className="flex flex-wrap items-center gap-4 border-b border-line px-6 py-5">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="tabular font-mono text-headline-sm font-bold text-primary-container">{suivi.code}</span>
            <Pastille table={STATUTS_SIGNALEMENT} v={suivi.statut || "received"} />
          </div>
          {sousTitre.length > 0 && <p className="mt-0.75 text-body-sm text-ink-muted">{sousTitre.join(" · ")}</p>}
        </div>
        <button type="button" onClick={() => setFermeture(true)} aria-haspopup="dialog" className={cn(SECONDAIRE_S, "ms-auto")}>
          <Icon name="logout" size="sm" />
          {t("Fermer le dossier")}
        </button>
        <ConfirmationCanal
          ouvert={fermeture}
          onAnnuler={() => setFermeture(false)}
          onConfirmer={onFermer}
          titre="Fermer le dossier ?"
          texte="Pour le rouvrir, vous devrez saisir à nouveau votre code et votre secret. Un message en cours de rédaction sera perdu."
          icone="logout"
          confirmer="Fermer le dossier"
        />
      </header>

      <ol className="flex items-center overflow-x-auto border-b border-line px-6 py-4" aria-label={t("Avancement du traitement")}>
        {ETAPES_SUIVI.map((e, i) => (
          <li key={e} aria-current={i === rang ? "step" : undefined} className={cn("flex items-center gap-2", i < ETAPES_SUIVI.length - 1 && "flex-1")}>
            <span
              className={cn(
                "flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-full",
                i < rang ? "bg-forest-secondary text-on-primary" : i === rang ? "border-2 border-primary-container bg-surface-container-lowest" : "bg-surface-container-low",
              )}
            >
              {i < rang && <Icon name="check" size="2xs" />}
              {i === rang && <span className="h-2 w-2 rounded-full bg-primary-container" />}
            </span>
            <span className={cn("text-body-sm font-semibold whitespace-nowrap", i <= rang ? "text-ink" : "text-outline")}>{t(e)}</span>
            {i < ETAPES_SUIVI.length - 1 && <span aria-hidden className={cn("mx-3 h-0.5 min-w-6 flex-1", i < rang ? "bg-forest-secondary" : "bg-line")} />}
          </li>
        ))}
      </ol>

      <ul className="flex flex-col gap-3.5 px-6 py-5">
        {suivi.messages.map((m, i) => {
          const moi = m.de === "reporter";
          return (
            <li key={i} className={cn("flex flex-col gap-1", moi ? "items-end" : "items-start")}>
              <span className="text-caption text-outline">
                {moi ? t("Vous") : t("Référent déontologue")}
                {m.date && <span className="tabular"> · {date(m.date)}</span>}
              </span>
              <Bulle moi={moi}>{m.texte}</Bulle>
            </li>
          );
        })}
        {!suivi.messages.length && <li className="text-center text-body-sm text-ink-muted">{t("Aucun message pour l’instant.")}</li>}
      </ul>

      <form action={ecrire} className="flex flex-col gap-2.5 border-t border-line bg-canvas px-6 py-4">
        <input type="hidden" name="tenantId" value={tenantId} />
        <input type="hidden" name="code" value={suivi.code} />
        <input type="hidden" name="secret" value={suivi.secret} />
        <input type="hidden" name="retaliation" value={represailles ? "on" : ""} />
        <label htmlFor="sv-msg" className="sr-only">
          {t("Votre message")}
        </label>
        <textarea id="sv-msg" name="body" required placeholder={t("Écrire au référent…")} key={fil.ok ? suivi.messages.length : "brouillon"} className={cn(CHAMP, "h-16 resize-y")} />
        <Erreur texte={fil.erreur} />
        {fil.ok && <p className="text-body-sm text-success">{t(fil.ok)}</p>}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            aria-pressed={represailles}
            onClick={() => setRepresailles(!represailles)}
            className={cn(
              "flex items-center gap-1.75 rounded-xl border px-2.75 py-1.75 text-body-sm font-semibold transition-colors",
              represailles ? "border-danger bg-danger text-on-primary" : "border-danger-line bg-danger-tint text-danger hover:bg-danger-line",
            )}
          >
            <Icon name="report" size="sm" />
            {t("Je subis des représailles")}
          </button>
          <span className="text-body-sm text-outline">{t("Ce message sera traité en priorité.")}</span>
          <button type="submit" disabled={ecriture} className={cn(PRINCIPAL, "ms-auto")}>
            <Icon name="send" size="sm" />
            {ecriture ? t("Envoi…") : t("Envoyer")}
          </button>
        </div>
      </form>
    </section>
  );
}

function Bulle({ moi, children }: { moi: boolean; children: ReactNode }) {
  return (
    <p
      className={cn(
        "max-w-[78%] rounded-2xl px-3.5 py-3 text-compact leading-relaxed whitespace-pre-wrap",
        moi ? "rounded-br-sm bg-primary-container text-on-primary" : "rounded-bl-sm bg-forest-tint/70 text-ink",
      )}
    >
      {children}
    </p>
  );
}
