"use client";

import { useActionState, useState } from "react";
import { Button, Field, Input, Select, Textarea } from "@/components/ui";
import { deposerSignalement, ecrireSignalement, type EtatCanal, suivreSignalement } from "./actions-canal";
import { useT } from "@/i18n/client";
import { LIBELLES_STATUT } from "@/features/commun/blocs-module";

const CATEGORIES = [
  { value: "corruption", label: "Corruption" },
  { value: "fraud", label: "Fraude" },
  { value: "harassment", label: "Harcèlement" },
  { value: "discrimination", label: "Discrimination" },
  { value: "safety", label: "Santé et sécurité" },
  { value: "conflict-of-interest", label: "Conflit d’intérêts" },
  { value: "other", label: "Autre" },
];

const Erreur = ({ texte }: { texte?: string }) =>
  texte ? (
    <p role="alert" className="rounded-lg bg-error-container p-space-sm text-body-sm text-on-error-container">
      {texte}
    </p>
  ) : null;

/** Canal public de signalement (sans compte) : dépôt, puis suivi par code et secret. */
export function CanalSignalementApi({ tenantId }: { tenantId: string }) {
  const t = useT();
  const [vue, setVue] = useState<"depot" | "suivi">("depot");
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-space-lg">
      <header className="flex flex-col gap-space-xs">
        <h1 className="font-headline-md text-headline-md text-on-surface">{t("Canal de signalement")}</h1>
        <p className="text-body-md text-on-surface-variant">{t("Vos échanges sont chiffrés. Vous pouvez rester anonyme : conservez votre code et votre secret pour suivre le traitement.")}</p>
      </header>
      <div className="flex gap-space-sm">
        {(["depot", "suivi"] as const).map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => setVue(v)}
            aria-pressed={vue === v}
            className={`rounded px-space-md py-space-xs font-label-md text-label-md ${vue === v ? "bg-primary-container text-on-primary" : "bg-surface-container text-on-surface"}`}
          >
            {v === "depot" ? t("Faire un signalement") : t("Suivre mon signalement")}
          </button>
        ))}
      </div>
      {vue === "depot" ? <Depot tenantId={tenantId} /> : <Suivi tenantId={tenantId} />}
    </div>
  );
}

function Depot({ tenantId }: { tenantId: string }) {
  const t = useT();
  const [etat, agir, enCours] = useActionState<EtatCanal, FormData>(deposerSignalement, {});
  const [anonyme, setAnonyme] = useState(true);
  if (etat.depot)
    return (
      <section className="flex flex-col gap-space-md rounded-xl bg-surface-container-lowest p-space-lg shadow-xs">
        <h2 className="font-headline-sm text-headline-sm">{t("Signalement transmis")}</h2>
        <p className="text-body-sm text-on-surface-variant">
          {t("Notez ces identifiants maintenant : ils ne seront plus affichés. Ils permettent de suivre le traitement et d’échanger avec le référent.")}
        </p>
        <dl className="grid grid-cols-[auto_1fr] gap-space-sm text-body-md">
          <dt className="text-on-surface-variant">{t("Code")}</dt>
          <dd className="tabular font-semibold">{etat.depot.code}</dd>
          <dt className="text-on-surface-variant">{t("Secret")}</dt>
          <dd className="tabular font-semibold">{etat.depot.secret}</dd>
        </dl>
        <p className="text-body-sm text-on-surface-variant">{t("Un accusé de réception vous est adressé sous 7 jours.")}</p>
      </section>
    );
  return (
    <form action={agir} className="flex flex-col gap-space-md rounded-xl bg-surface-container-lowest p-space-lg shadow-xs">
      <input type="hidden" name="tenantId" value={tenantId} />
      <Field label={t("Catégorie")} htmlFor="cs-cat" required>
        <Select id="cs-cat" name="category" options={CATEGORIES} />
      </Field>
      <Field label={t("Description des faits")} htmlFor="cs-desc" required hint={t("Qui, quoi, où, quand : sans données inutiles.")}>
        <Textarea id="cs-desc" name="description" required minLength={20} rows={6} />
      </Field>
      <Field label={t("Date des faits")} htmlFor="cs-date">
        <Input id="cs-date" name="factsDate" type="date" />
      </Field>
      <label className="flex items-center gap-space-sm text-body-sm">
        <input type="checkbox" name="anonymous" checked={anonyme} onChange={(e) => setAnonyme(e.target.checked)} /> {t("Rester anonyme")}
      </label>
      {!anonyme && (
        <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2">
          <Field label={t("Nom")} htmlFor="cs-nom">
            <Input id="cs-nom" name="name" autoComplete="name" />
          </Field>
          <Field label={t("Adresse e-mail")} htmlFor="cs-mail">
            <Input id="cs-mail" name="email" type="email" autoComplete="email" />
          </Field>
        </div>
      )}
      <Erreur texte={etat.erreur} />
      <Button type="submit" icon="send" disabled={enCours}>
        {enCours ? t("Envoi…") : t("Transmettre le signalement")}
      </Button>
    </form>
  );
}

function Suivi({ tenantId }: { tenantId: string }) {
  const t = useT();
  const [etat, suivre, enCours] = useActionState<EtatCanal, FormData>(suivreSignalement, {});
  const [fil, ecrire, ecriture] = useActionState<EtatCanal, FormData>(ecrireSignalement, {});
  const suivi = fil.suivi ?? etat.suivi;
  if (!suivi)
    return (
      <form action={suivre} className="flex flex-col gap-space-md rounded-xl bg-surface-container-lowest p-space-lg shadow-xs">
        <input type="hidden" name="tenantId" value={tenantId} />
        <Field label={t("Code")} htmlFor="sv-code" required>
          <Input id="sv-code" name="code" required autoComplete="off" />
        </Field>
        <Field label={t("Secret")} htmlFor="sv-secret" required>
          <Input id="sv-secret" name="secret" type="password" required autoComplete="off" />
        </Field>
        <Erreur texte={etat.erreur} />
        <Button type="submit" icon="search" disabled={enCours}>
          {enCours ? t("Recherche…") : t("Consulter")}
        </Button>
      </form>
    );
  return (
    <section className="flex flex-col gap-space-md rounded-xl bg-surface-container-lowest p-space-lg shadow-xs">
      <h2 className="font-headline-sm text-headline-sm">{t("Suivi du signalement {code}", { code: suivi.code })}</h2>
      <p className="text-body-sm text-on-surface-variant">
        {t("État :")} {suivi.statut ? t(LIBELLES_STATUT[suivi.statut] ?? suivi.statut) : t("en cours de traitement")}
      </p>
      <ul className="flex flex-col gap-space-sm">
        {suivi.messages.map((m, i) => (
          <li key={i} className={`rounded-lg p-space-sm text-body-sm ${m.de === "reporter" ? "bg-surface-container-low" : "bg-secondary-container/40"}`}>
            <p className="text-label-sm text-on-surface-variant">
              {m.de === "reporter" ? t("Vous") : t("Référent")} {m.date && `· ${new Date(m.date).toLocaleString("fr-FR")}`}
            </p>
            <p className="whitespace-pre-wrap">{t(m.texte)}</p>
          </li>
        ))}
        {!suivi.messages.length && <li className="text-body-sm text-on-surface-variant">{t("Aucun message pour l’instant.")}</li>}
      </ul>
      <form action={ecrire} className="flex flex-col gap-space-sm">
        <input type="hidden" name="tenantId" value={tenantId} />
        <input type="hidden" name="code" value={suivi.code} />
        <input type="hidden" name="secret" value={suivi.secret} />
        <Field label={t("Votre message")} htmlFor="sv-msg">
          <Textarea id="sv-msg" name="body" required />
        </Field>
        <label className="flex items-center gap-space-sm text-body-sm">
          <input type="checkbox" name="retaliation" /> {t("Je signale des représailles")}
        </label>
        <Erreur texte={fil.erreur} />
        {fil.ok && <p className="text-body-sm text-success">{fil.ok}</p>}
        <Button type="submit" icon="send" disabled={ecriture}>
          {ecriture ? t("Envoi…") : t("Envoyer")}
        </Button>
      </form>
    </section>
  );
}
