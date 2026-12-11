"use client";

import { startTransition, useActionState, useRef, useState } from "react";
import { Badge, Button, Field, Input, Select, Textarea, useToast, WizardModal, type WizardStep } from "@/components/ui";
import { apercuImport, confirmerImport, type EtatImport, televerserImport } from "./actions-import";
import { useT } from "@/i18n/client";

const STATUT = { valid: { libelle: "Valide", ton: "success" }, warning: { libelle: "Avertissement", ton: "warning" }, error: { libelle: "Erreur", ton: "danger-soft" } } as const;

type Etape = "reinitialiser" | "fichier" | "apercu" | "confirmer";

/** Empreinte du fichier choisi : on ne retéléverse que si le fichier (ou « importer quand même ») a changé. */
const empreinte = (form: FormData) => {
  const f = form.get("fichier");
  return f instanceof File && f.size ? `${f.name}|${f.size}|${f.lastModified}|${form.get("force") ?? ""}` : "";
};

/**
 * Bouton « Importer » du registre et assistant en trois étapes, sur la fenêtre partagée :
 * fichier (téléversé en arrivant sur l’étape suivante), colonnes, vérification et confirmation.
 */
export function ImportRisques({ className }: { className: string }) {
  const t = useT();
  const toast = useToast();
  const [ouvert, setOuvert] = useState(false);
  const [etat, agir, enCours] = useActionState<EtatImport, { etape: Etape; form: FormData }>(async (precedent, { etape, form }) => {
    if (etape === "reinitialiser") return {};
    const suivant = etape === "fichier" ? await televerserImport(precedent, form) : etape === "apercu" ? await apercuImport(precedent, form) : await confirmerImport(precedent, form);
    if (suivant.termine) toast({ title: t("Import terminé"), description: suivant.ok, tone: "success" });
    return suivant;
  }, {});
  const [doublons, setDoublons] = useState("skip");
  const televerse = useRef("");
  const a = etat.apercu;

  const ouvrir = () => {
    televerse.current = "";
    setDoublons("skip");
    startTransition(() => agir({ etape: "reinitialiser", form: new FormData() }));
    setOuvert(true);
  };

  const surEtape = (id: string, form: FormData) => {
    if (id === "colonnes") {
      const e = empreinte(form);
      if (e && e === televerse.current && etat.importId && !etat.erreur) return;
      televerse.current = e;
      startTransition(() => agir({ etape: "fichier", form }));
    } else if (id === "verification") startTransition(() => agir({ etape: "apercu", form }));
  };

  const fichierEnErreur = !enCours && !etat.importId;
  const apercuEnErreur = !enCours && !!etat.importId && !a;
  const aImporter = a ? a.valides + a.avertissements : 0;

  const etapes: WizardStep[] = [
    {
      id: "fichier",
      label: "Fichier",
      description: "Téléversez votre registre au format du gabarit : CSV ou XLSX sans macro, 5 Mo et 5 000 lignes au plus.",
      content: (
        <>
          <p className="flex items-start gap-space-sm rounded-lg bg-forest-tint p-space-sm text-body-sm text-on-surface">
            <span aria-hidden className="material-symbols-outlined text-icon-md text-primary-container">
              download
            </span>
            <span className="flex flex-wrap items-baseline gap-x-space-sm">
              <span>
                <strong className="font-semibold">{t("Partez du gabarit :")}</strong> {t("ses colonnes sont reconnues automatiquement. Une ligne = un risque.")}
              </span>
              <a href="/risques/import/gabarit" download className="font-semibold text-primary-container hover:underline">
                {t("Télécharger le gabarit XLSX")}
              </a>
            </span>
          </p>
          <Field label={t("Fichier")} required htmlFor="imp-fichier">
            <Input id="imp-fichier" name="fichier" type="file" accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" required className="w-full" />
          </Field>
          {etat.dejaImporte && (
            <label className="flex items-center gap-space-sm text-body-sm text-on-surface">
              <input type="checkbox" name="force" /> {t("Importer quand même ce fichier déjà importé")}
            </label>
          )}
          <p className="text-body-sm text-on-surface-variant">{t("Rien n’est créé avant la confirmation, à la dernière étape.")}</p>
        </>
      ),
    },
    {
      id: "colonnes",
      label: "Colonnes",
      description: "Associez chaque champ du registre à une colonne du fichier.",
      blocked: enCours || fichierEnErreur,
      back: fichierEnErreur ? { label: "Corriger le fichier", to: "fichier", icon: "edit" } : undefined,
      content:
        enCours && !etat.champs ? (
          <Chargement texte={t("Téléversement et lecture du fichier…")} />
        ) : etat.importId ? (
          <>
            <div className="flex flex-wrap items-center gap-space-sm rounded-lg bg-surface-container-low p-space-sm text-body-sm">
              <span aria-hidden className="material-symbols-outlined text-icon-md text-primary-container">
                table_view
              </span>
              <strong className="font-semibold">{etat.fichier}</strong>
              <span className="text-on-surface-variant tabular">
                {etat.lignes ? t("{lignes} ligne(s)", { lignes: etat.lignes }) : ""}
                {etat.entetes?.length ? ` · ${t("{length} colonne(s)", { length: etat.entetes.length })}` : ""}
              </span>
            </div>
            {etat.champs?.length ? (
              <div className="grid grid-cols-1 gap-space-sm sm:grid-cols-2">
                {etat.champs.map((c) => (
                  <Field key={c.cle} label={t(c.libelle)} required={c.requis} htmlFor={`col-${c.cle}`}>
                    <Select
                      id={`col-${c.cle}`}
                      name={`col-${c.cle}`}
                      required={c.requis}
                      defaultValue={etat.mapping?.[c.cle] ?? ""}
                      options={[{ value: "", label: t("Non importé") }, ...(etat.entetes ?? []).map((h) => ({ value: h, label: h }))]}
                      className="w-full"
                    />
                  </Field>
                ))}
              </div>
            ) : (
              <p className="text-body-sm text-on-surface-variant">{t("Les colonnes du gabarit sont reconnues automatiquement.")}</p>
            )}
          </>
        ) : null,
    },
    {
      id: "verification",
      label: "Vérification",
      description: "Résultat de l’analyse : rien n’est encore créé.",
      nextLabel: aImporter ? t("Importer {v1} risque(s)", { v1: aImporter }) : "Importer",
      nextIcon: "done_all",
      blocked: enCours || !a || aImporter === 0,
      back: apercuEnErreur ? { label: "Corriger les colonnes", to: "colonnes", icon: "edit" } : undefined,
      content:
        enCours && !a ? (
          <Chargement texte={t("Analyse des lignes…")} />
        ) : a ? (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="success">{t("{n} valide(s)", { n: a.valides })}</Badge>
              <Badge tone="warning">{t("{n} avertissement(s)", { n: a.avertissements })}</Badge>
              <Badge tone="danger-soft">{t("{n} erreur(s)", { n: a.erreurs })}</Badge>
              {a.doublons > 0 && <Badge tone="muted">{t("{n} doublon(s)", { n: a.doublons })}</Badge>}
              {a.erreurs > 0 && (
                <a href={`/risques/import/${etat.importId}/rapport`} className="ml-auto inline-flex items-center gap-1 text-body-sm font-semibold text-primary-container hover:underline">
                  <span className="material-symbols-outlined text-icon-sm">download</span>
                  {t("Rapport d’erreurs (CSV)")}
                </a>
              )}
            </div>
            {a.lignes.some((l) => l.statut !== "valid") && (
              <ul className="flex max-h-56 flex-col divide-y divide-surface-container overflow-y-auto rounded-lg border border-outline-variant/40 text-body-sm">
                {a.lignes
                  .filter((l) => l.statut !== "valid")
                  .map((l) => (
                    <li key={l.ligne} className="flex flex-wrap items-baseline gap-2 px-space-sm py-1.5">
                      <span className="w-16 font-mono text-caption text-outline">{t("Ligne {ligne}", { ligne: l.ligne })}</span>
                      <Badge tone={STATUT[l.statut].ton} size="xs">
                        {t(STATUT[l.statut].libelle)}
                      </Badge>
                      <span className="min-w-0 flex-1 text-on-surface">{l.messages.join(" ; ") || l.titre}</span>
                    </li>
                  ))}
              </ul>
            )}
            <div className="grid grid-cols-1 gap-space-sm sm:grid-cols-2">
              <Field label={t("Lignes à importer")} htmlFor="imp-mode">
                <Select
                  id="imp-mode"
                  name="mode"
                  defaultValue={a.erreurs ? "valid-only" : "all"}
                  options={[
                    { value: "all", label: t("Toutes (refus si une ligne est en erreur)") },
                    { value: "valid-only", label: t("Seulement les lignes valides") },
                  ]}
                  className="w-full"
                />
              </Field>
              <Field label={t("Doublons")} htmlFor="imp-doublons">
                <Select
                  id="imp-doublons"
                  name="duplicates"
                  value={doublons}
                  onChange={(e) => setDoublons(e.target.value)}
                  options={[
                    { value: "skip", label: t("Ignorer") },
                    { value: "create", label: t("Créer quand même") },
                  ]}
                  className="w-full"
                />
              </Field>
            </div>
            {doublons === "create" && (
              <Field label={t("Justification")} required htmlFor="imp-justif" hint={t("20 caractères au moins.")}>
                <Textarea id="imp-justif" name="justification" required minLength={20} />
              </Field>
            )}
          </>
        ) : null,
    },
  ];

  return (
    <>
      <button type="button" className={className} onClick={ouvrir}>
        <span className="material-symbols-outlined text-icon-md text-secondary">upload_file</span>
        <span>{t("Importer")}</span>
      </button>
      <WizardModal
        open={ouvert}
        onClose={() => setOuvert(false)}
        title="Importer un registre de risques"
        icon="upload_file"
        steps={etapes}
        onStepChange={surEtape}
        onSubmit={(form) => startTransition(() => agir({ etape: "confirmer", form }))}
        submitting={enCours && !!a}
        error={
          etat.erreur && (
            <p role="alert" className="rounded-lg bg-error-container p-space-sm text-body-sm text-on-error-container">
              {etat.erreur}
            </p>
          )
        }
        done={
          etat.termine && (
            <div className="flex flex-col items-center gap-space-md py-space-lg text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-forest-tint text-primary-container">
                <span className="material-symbols-outlined">check</span>
              </span>
              <p className="font-label-md text-label-md font-semibold text-on-surface">{etat.ok}</p>
              <p className="text-body-sm text-on-surface-variant">{t("Les risques importés sont au statut Identifié, à coter.")}</p>
              <Button type="button" onClick={() => setOuvert(false)}>
                {t("Fermer")}
              </Button>
            </div>
          )
        }
      />
    </>
  );
}

function Chargement({ texte }: { texte: string }) {
  return (
    <p role="status" className="flex items-center gap-space-sm rounded-lg bg-surface-container-low p-space-md text-body-sm text-on-surface-variant">
      <span aria-hidden className="material-symbols-outlined animate-spin text-icon-md">
        progress_activity
      </span>
      {texte}
    </p>
  );
}
