"use client";

import Link from "next/link";
import { type ChangeEvent, type ReactNode, useState, useTransition } from "react";
import { Button, ChoiceCard, Field, Icon, Input, WizardModal, type WizardStep } from "@/components/ui";
import { ConfirmationMfa, demandeMfa } from "@/features/commun/confirmation-mfa";
import type { ReferentielPlan } from "@/lib/api/plan-conformite-reel";
import { cn } from "@/lib/cn";
import { useT } from "@/i18n/client";
import { importerReferentiel, type ResultatImport } from "./actions-conformite";

/*
 * « Ajouter un référentiel » : fenêtre en quatre étapes (fichier, identification, origine et droits, vérification).
 * La vérification lance une simulation (dryRun) à l’arrivée sur l’étape ; l’import réel n’est possible que sans erreur.
 */

const TAILLE_MAX = 5 * 1024 * 1024;
const LBL = "text-mini font-semibold tracking-wide text-outline uppercase";
const MODELE = "code;title;text;parent\nA;Gouvernance;;\nA.1;Politique de sécurité;Une politique de sécurité est approuvée et publiée.;A\nA.2;Revue annuelle;La politique est revue chaque année.;A\n";

type LigneCsv = { code: string; titre: string; texte: string; parent: string };
type Apercu = { nom: string; taille: number; lignes: LigneCsv[]; separateur: string; erreur?: string };

const normaliserCle = (x: string) =>
  x
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/** Découpe une ligne CSV en tenant compte des guillemets. */
function decouper(ligne: string, sep: string) {
  const champs: string[] = [];
  let cour = "";
  let guillemets = false;
  for (let i = 0; i < ligne.length; i++) {
    const c = ligne[i];
    if (c === '"') {
      if (guillemets && ligne[i + 1] === '"') {
        cour += '"';
        i++;
      } else guillemets = !guillemets;
    } else if (c === sep && !guillemets) {
      champs.push(cour);
      cour = "";
    } else cour += c;
  }
  champs.push(cour);
  return champs.map((x) => x.trim());
}

function lireCsv(nom: string, taille: number, texte: string): Apercu {
  const brutes = texte
    .replace(/^﻿/, "")
    .split(/\r?\n/)
    .filter((l) => l.trim());
  const premiere = brutes[0] ?? "";
  const separateur = (premiere.match(/;/g)?.length ?? 0) >= (premiere.match(/,/g)?.length ?? 0) ? ";" : ",";
  const base = { nom, taille, separateur, lignes: [] as LigneCsv[] };
  if (!brutes.length) return { ...base, erreur: "Le fichier est vide." };
  if (separateur !== ";") return { ...base, erreur: "Séparateur « , » détecté : le fichier doit utiliser « ; » (code;title;text;parent)." };
  const entete = /^code\b/i.test(premiere);
  const lignes = (entete ? brutes.slice(1) : brutes).map((l) => {
    const [code = "", titre = "", texte = "", parent = ""] = decouper(l, separateur);
    return { code, titre, texte, parent };
  });
  return { ...base, lignes };
}

/** Chapitres (lignes sans parent) et nombre d’exigences évaluables (lignes qui ne sont parent d’aucune autre) dans chacun. */
function structure(lignes: LigneCsv[]) {
  const parents = new Set(lignes.map((l) => l.parent).filter(Boolean));
  const parentDe = new Map(lignes.map((l) => [l.code, l.parent]));
  const racine = (code: string) => {
    let c = code;
    for (let garde = 0; parentDe.get(c) && garde < 20; garde++) c = parentDe.get(c) ?? "";
    return c;
  };
  const exigences = lignes.filter((l) => l.code && !parents.has(l.code));
  const chapitres = lignes.filter((l) => !l.parent && parents.has(l.code)).map((c) => ({ ...c, n: exigences.filter((x) => racine(x.code) === c.code).length }));
  return { chapitres, exigences: exigences.map((x) => x.code) };
}

const taille = (o: number) => (o < 1024 ? `${o} o` : o < 1024 * 1024 ? `${Math.round(o / 1024)} Ko` : `${(o / 1024 / 1024).toFixed(1)} Mo`);

function telecharger(nom: string, contenu: string) {
  const url = URL.createObjectURL(new Blob([`﻿${contenu}`], { type: "text/csv;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: nom });
  a.click();
  URL.revokeObjectURL(url);
}

export function ImporterReferentiel({ declencheur, referentiels, onEvaluer }: { declencheur: (ouvrir: () => void) => ReactNode; referentiels: ReferentielPlan[]; onEvaluer?: (cle: string) => void }) {
  const t = useT();
  const [ouvert, setOuvert] = useState(false);
  const [source, setSource] = useState<"csv" | "pack">("csv");
  const [apercu, setApercu] = useState<Apercu | null>(null);
  const [cle, setCle] = useState("");
  const [cleTouchee, setCleTouchee] = useState(false);
  const [valeurs, setValeurs] = useState<Record<string, string>>({});
  const [simulation, setSimulation] = useState<ResultatImport | null>(null);
  const [simulationEnCours, demarrerSimulation] = useTransition();
  const [final, setFinal] = useState<ResultatImport | null>(null);
  const [envoiEnCours, demarrerEnvoi] = useTransition();

  const ouvrir = () => {
    setSource("csv");
    setApercu(null);
    setCle("");
    setCleTouchee(false);
    setSimulation(null);
    setFinal(null);
    setOuvert(true);
  };
  const existant = referentiels.find((r) => r.cle === normaliserCle(cle));
  const { chapitres, exigences } = structure(apercu?.lignes ?? []);
  const ecarts = existant && [
    { icone: "add_circle", ton: "text-success", libelle: "Exigences nouvelles", n: exigences.filter((c) => !existant.codes.includes(c)).length },
    { icone: "sync_alt", ton: "text-info", libelle: "Exigences reprises (même code)", n: exigences.filter((c) => existant.codes.includes(c)).length },
    { icone: "remove_circle", ton: "text-danger", libelle: "Exigences retirées", n: existant.codes.filter((c) => !exigences.includes(c)).length },
  ];

  const choisirFichier = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    setSimulation(null);
    if (!f) return setApercu(null);
    if (f.size > TAILLE_MAX) return setApercu({ nom: f.name, taille: f.size, separateur: "", lignes: [], erreur: "Le fichier dépasse 5 Mo." });
    if (!/\.csv$/i.test(f.name)) return setApercu({ nom: f.name, taille: f.size, separateur: "", lignes: [], erreur: "Fichier CSV uniquement." });
    setApercu(lireCsv(f.name, f.size, await f.text()));
    if (!cleTouchee) setCle(normaliserCle(f.name.replace(/\.csv$/i, "").replace(/[-_ ]?(v?\d{4}|v\d+(\.\d+)*)$/i, "")));
  };

  const surEtape = (id: string, form: FormData) => {
    if (id !== "verification") return;
    setValeurs(Object.fromEntries([...form.entries()].filter(([, x]) => typeof x === "string")) as Record<string, string>);
    setSimulation(null);
    demarrerSimulation(async () => setSimulation(await importerReferentiel(form, true)));
  };
  const envoyer = (form: FormData) => demarrerEnvoi(async () => setFinal(await importerReferentiel(form, false)));

  const erreursSimulation = (simulation?.rapport ?? []).filter((l) => l.erreurs.length);
  const enErreur = !!simulation && !simulation.erreur && (simulation.rejetees ?? 0) > 0;
  const aImporter = exigences.length || (simulation?.valides ?? 0);

  const etapes: WizardStep[] = [
    {
      id: "fichier",
      label: "Fichier",
      description: "Choisissez la source puis déposez le fichier.",
      blocked: source === "pack",
      validate: () => (apercu?.erreur ? apercu.erreur : null),
      content: (
        <>
          <div className="grid gap-space-md sm:grid-cols-2">
            <ChoiceCard
              name="source"
              value="csv"
              title="Importer un fichier CSV"
              description="Votre propre référentiel, ou une nouvelle version d’un référentiel existant."
              defaultChecked
              onChange={() => setSource("csv")}
            />
            <ChoiceCard
              name="source"
              value="pack"
              title="Activer un pack réglementaire"
              description="Référentiels prêts à l’emploi, tenus à jour : ouvre le catalogue des packs."
              onChange={() => setSource("pack")}
            />
          </div>
          {source === "pack" ? (
            <div className="flex items-center gap-space-md rounded-xl bg-canvas p-space-lg">
              <Icon name="inventory_2" className="text-primary-container" />
              <p className="flex-1 text-body-sm text-on-surface-variant">{t("Les packs s’activent depuis leur catalogue : le référentiel apparaît ensuite ici, sans fichier à préparer.")}</p>
              <Link href="/packs" className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary-container px-space-md text-body-sm font-semibold text-on-primary">
                {t("Ouvrir le catalogue")}
                <Icon name="arrow_forward" size="sm" />
              </Link>
            </div>
          ) : (
            <>
              <label
                className={cn(
                  "flex cursor-pointer items-center gap-space-md rounded-xl border-[1.5px] border-dashed p-space-lg transition-colors hover:bg-canvas",
                  apercu?.erreur ? "border-danger-line bg-danger-tint/40" : apercu ? "border-success-line bg-success-tint/30" : "border-outline-variant",
                )}
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-forest-tint text-primary-container">
                  <Icon name={apercu ? "description" : "upload_file"} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-compact font-semibold text-ink">{apercu ? apercu.nom : t("Choisir un fichier CSV")}</span>
                  <span className="block text-body-sm text-ink-muted tabular">
                    {apercu
                      ? apercu.erreur
                        ? t(apercu.erreur)
                        : t("{taille} · {n} lignes · séparateur « ; »", { taille: taille(apercu.taille), n: apercu.lignes.length })
                      : t("Cliquez pour choisir le fichier. CSV, 5 Mo au plus.")}
                  </span>
                </span>
                {apercu && !apercu.erreur && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-success-tint px-2 py-0.5 text-mini font-semibold text-success">
                    <Icon name="check" size="xs" />
                    {t("Format reconnu")}
                  </span>
                )}
                <input type="file" name="fichier" accept=".csv,text/csv" required onChange={choisirFichier} className="sr-only" />
              </label>
              <div>
                <div className="mb-space-sm flex items-center justify-between">
                  <span className={LBL}>{t(apercu?.lignes.length ? "Aperçu des premières lignes" : "Format attendu")}</span>
                  <Button type="button" variant="link" icon="download" onClick={() => telecharger("modele-referentiel.csv", MODELE)}>
                    {t("Télécharger le modèle CSV")}
                  </Button>
                </div>
                <div className="overflow-hidden rounded-lg border border-line text-body-sm">
                  <div className="grid grid-cols-[5rem_12rem_minmax(0,1fr)_4.5rem] bg-canvas font-semibold text-outline">
                    {["code", "title", "text", "parent"].map((c) => (
                      <span key={c} className="px-2.5 py-space-sm font-mono text-mini">
                        {c}
                      </span>
                    ))}
                  </div>
                  {(apercu?.lignes.length ? apercu.lignes : lireCsv("", 0, MODELE).lignes).slice(0, 4).map((l, i) => (
                    <div key={i} className="grid grid-cols-[5rem_12rem_minmax(0,1fr)_4.5rem] border-t border-surface-container">
                      <span className="truncate px-2.5 py-space-sm font-mono font-semibold text-forest-secondary">{l.code}</span>
                      <span className="truncate px-2.5 py-space-sm text-ink">{l.titre}</span>
                      <span className="truncate px-2.5 py-space-sm text-ink-muted">{l.texte}</span>
                      <span className="truncate px-2.5 py-space-sm font-mono text-outline">{l.parent}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </>
      ),
    },
    {
      id: "identification",
      label: "Identification",
      description: "Comment le référentiel sera nommé dans Govern One.",
      content: (
        <>
          <div className="grid gap-space-lg sm:grid-cols-2">
            <Field label={t("Clé")} required htmlFor="import-cle" hint={t("Proposée d’après le nom du fichier. Majuscules, chiffres et tirets.")}>
              <Input
                id="import-cle"
                name="key"
                required
                value={cle}
                onChange={(e) => {
                  setCle(e.target.value);
                  setCleTouchee(true);
                }}
                onBlur={() => setCle(normaliserCle(cle))}
                className="font-mono font-semibold"
              />
            </Field>
            <Field label={t("Libellé de version")} required htmlFor="import-version" hint={t("Ex. : 2022, v4.1, Révision 2024.")}>
              <Input id="import-version" name="label" required />
            </Field>
            <Field label={t("Intitulé")} required htmlFor="import-titre">
              <Input id="import-titre" name="title" required defaultValue={existant?.titre} key={`t-${existant?.cle ?? ""}`} />
            </Field>
            <Field label={t("Éditeur")} required htmlFor="import-editeur">
              <Input id="import-editeur" name="publisher" required defaultValue={existant?.editeur} key={`e-${existant?.cle ?? ""}`} />
            </Field>
          </div>
          {existant && (
            <div className="flex gap-space-md rounded-xl bg-info-tint p-space-md text-body-sm text-info">
              <Icon name="history" />
              <p>
                <b>{t("{cle} existe déjà", { cle: existant.cle })}</b> {t("(version {version}, {n} exigences).", { version: existant.version || "—", n: existant.codes.length })}{" "}
                {t("Cet import en crée une nouvelle version ; la version actuelle reste consultable.")}
              </p>
            </div>
          )}
        </>
      ),
    },
    {
      id: "origine",
      label: "Origine et droits",
      description: "D’où vient le texte, et ce que vous avez le droit d’en montrer.",
      content: (
        <>
          <p className="text-body-sm text-ink-muted">
            {t(
              existant
                ? "Facultatif pour une nouvelle version d’un référentiel existant."
                : "Obligatoire pour un nouveau référentiel : ces informations accompagnent le texte des exigences et les exports.",
            )}
          </p>
          <Field label={t("Source")} required={!existant} htmlFor="import-source" hint={t("Texte officiel dont provient le référentiel. Ex. : ISO/IEC 27001:2022.")}>
            <Input id="import-source" name="originSource" required={!existant} />
          </Field>
          <fieldset className="m-0 flex flex-col gap-space-sm border-0 p-0">
            <legend className="mb-space-sm text-label-sm text-on-surface-variant">{t("Droits d’usage")}</legend>
            <div className="grid gap-space-sm sm:grid-cols-3">
              <ChoiceCard name="originLicense" value="internal" title="Interne" description="Texte rédigé par votre organisation." defaultChecked />
              <ChoiceCard name="originLicense" value="public" title="Public" description="Texte librement réutilisable (loi, règlement)." />
              <ChoiceCard name="originLicense" value="licensed" title="Sous licence" description="Norme achetée : diffusion limitée." />
            </div>
          </fieldset>
          <fieldset className="m-0 flex flex-col gap-space-sm border-0 p-0">
            <legend className="mb-space-sm text-label-sm text-on-surface-variant">{t("Restitution du texte")}</legend>
            <div className="grid gap-space-sm sm:grid-cols-3">
              <ChoiceCard name="originRestitution" value="full" title="Texte intégral" description="Le texte complet est affiché." defaultChecked />
              <ChoiceCard name="originRestitution" value="excerpt" title="Extraits" description="Seul un extrait est affiché." />
              <ChoiceCard name="originRestitution" value="reference" title="Référence seule" description="Code et titre, sans le texte." />
            </div>
          </fieldset>
          <Field label={t("Mention d’attribution")} required={!existant} htmlFor="import-attribution" hint={t("Requise dès qu’une source est indiquée. Ex. : © ISO, reproduit avec autorisation.")}>
            <Input id="import-attribution" name="originAttribution" required={!existant} />
          </Field>
        </>
      ),
      validate: (form) => (String(form.get("originSource") ?? "").trim() && !String(form.get("originAttribution") ?? "").trim() ? "Indiquez la mention d’attribution de la source." : null),
    },
    {
      id: "verification",
      label: "Vérification",
      description: "Contrôle ligne par ligne avant tout enregistrement.",
      blocked: simulationEnCours || !simulation || !!simulation.erreur || enErreur,
      nextLabel: enErreur ? "Importer" : t(aImporter === 1 ? "Importer {n} exigence" : "Importer {n} exigences", { n: aImporter }),
      nextIcon: "upload",
      back: enErreur ? { label: "Corriger le fichier", to: "fichier", icon: "edit" } : undefined,
      content: (
        <>
          <p className="flex items-center gap-space-sm text-body-sm text-ink-muted">
            <Icon name={simulationEnCours ? "progress_activity" : "science"} size="md" className={cn("text-forest-secondary", simulationEnCours && "animate-spin")} />
            {t(simulationEnCours ? "Simulation en cours…" : "Simulation lancée automatiquement : rien n’est encore enregistré.")}
          </p>
          {simulation?.erreur && (
            <div role="alert" className="flex flex-col gap-space-sm">
              <p className="rounded-lg bg-error-container p-space-sm text-body-sm text-on-error-container">{t(simulation.erreur)}</p>
              {demandeMfa(simulation.erreur) && (
                <p className="text-body-sm text-ink-muted">{t("Confirmez votre second facteur ci-dessous, puis revenez à l’étape précédente et repassez à la vérification.")}</p>
              )}
            </div>
          )}
          {simulation && !simulation.erreur && (
            <>
              <div className="grid grid-cols-3 gap-space-md">
                {[
                  { libelle: "Lignes lues", n: simulation.total ?? 0, ton: "bg-canvas text-ink" },
                  { libelle: "Valides", n: simulation.valides ?? 0, ton: "bg-success-tint text-success" },
                  { libelle: "Rejetées", n: simulation.rejetees ?? 0, ton: enErreur ? "bg-danger-tint text-danger" : "bg-canvas text-outline-variant" },
                ].map((x) => (
                  <div key={x.libelle} className={cn("rounded-xl px-space-lg py-space-md", x.ton)}>
                    <p className="text-mini font-semibold tracking-wide uppercase opacity-80">{t(x.libelle)}</p>
                    <p className="mt-1 text-headline-sm font-bold tabular">{x.n}</p>
                  </div>
                ))}
              </div>
              {enErreur ? (
                <>
                  <div className="flex gap-space-md rounded-xl bg-danger-tint p-space-md text-body-sm text-danger">
                    <Icon name="error" />
                    <p>
                      <b>{t("Import tout ou rien : aucune ligne ne sera importée tant que ces {n} erreurs restent.", { n: simulation.rejetees ?? 0 })}</b>
                      <br />
                      {t("Corrigez le fichier puis redéposez-le à l’étape 1.")}
                    </p>
                  </div>
                  <div>
                    <div className="mb-space-sm flex items-center justify-between">
                      <span className={LBL}>{t("Rapport d’erreurs")}</span>
                      <Button
                        type="button"
                        variant="link"
                        icon="download"
                        onClick={() =>
                          telecharger(
                            `rapport-import-${normaliserCle(cle) || "referentiel"}.csv`,
                            ["ligne;code;erreur", ...erreursSimulation.map((l) => `${l.ligne};${l.code};${l.erreurs.join(" | ").replace(/;/g, ",")}`)].join("\n"),
                          )
                        }
                      >
                        {t("Télécharger le rapport (CSV)")}
                      </Button>
                    </div>
                    <div className="max-h-64 overflow-y-auto rounded-lg border border-line text-body-sm">
                      <div className="sticky top-0 grid grid-cols-[4rem_6rem_minmax(0,1fr)] bg-canvas font-semibold text-outline">
                        <span className="px-2.5 py-space-sm">{t("Ligne")}</span>
                        <span className="px-2.5 py-space-sm">{t("Code")}</span>
                        <span className="px-2.5 py-space-sm">{t("Erreur")}</span>
                      </div>
                      {erreursSimulation.map((l) => (
                        <div key={`${l.ligne}-${l.code}`} className="grid grid-cols-[4rem_6rem_minmax(0,1fr)] border-t border-surface-container">
                          <span className="px-2.5 py-space-sm text-ink-muted tabular">{l.ligne}</span>
                          <span className="px-2.5 py-space-sm font-mono font-semibold text-forest-secondary">{l.code || "—"}</span>
                          <span className="px-2.5 py-space-sm text-danger">{l.erreurs.join(" ; ")}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className={cn("grid gap-space-md", ecarts && "sm:grid-cols-2")}>
                    {chapitres.length > 0 && (
                      <div className="rounded-xl border border-line p-space-md">
                        <p className={cn(LBL, "mb-space-sm")}>{t("Structure détectée")}</p>
                        <div className="max-h-48 overflow-y-auto">
                          {chapitres.map((c) => (
                            <div key={c.code} className="flex items-center gap-space-sm border-t border-surface-container py-1.5 text-body-sm">
                              <span className="w-10 shrink-0 font-mono font-semibold text-forest-secondary">{c.code}</span>
                              <span className="min-w-0 flex-1 truncate">{c.titre}</span>
                              <span className="text-mini text-outline tabular">{t(c.n === 1 ? "{n} exigence" : "{n} exigences", { n: c.n })}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {existant && ecarts && (
                      <div className="rounded-xl border border-line p-space-md">
                        <p className={cn(LBL, "mb-space-sm")}>{t("Par rapport à la version {version}", { version: existant.version || t("actuelle") })}</p>
                        {ecarts.map((e) => (
                          <div key={e.libelle} className="flex items-center gap-space-sm border-t border-surface-container py-1.5 text-body-sm">
                            <Icon name={e.icone} size="md" className={e.ton} />
                            <span className="flex-1">{t(e.libelle)}</span>
                            <span className="font-semibold tabular">{e.n}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-space-md rounded-xl bg-canvas p-space-md text-body-sm text-on-surface-variant">
                    <Icon name="summarize" className="text-forest-secondary" />
                    <p>
                      <b className="text-ink">
                        {normaliserCle(valeurs.key ?? "")} · {valeurs.label}
                      </b>
                      {[valeurs.title, valeurs.publisher, valeurs.originSource && t("Source : {source}", { source: valeurs.originSource })].filter(Boolean).map((x) => ` — ${x}`)}
                    </p>
                  </div>
                </>
              )}
            </>
          )}
        </>
      ),
    },
  ];

  const erreurEnvoi = final && (final.erreur ?? (!final.importe ? "Import refusé : relancez la vérification." : undefined));
  const termine = final?.importe ? final : null;

  return (
    <>
      {declencheur(ouvrir)}
      <WizardModal
        open={ouvert}
        onClose={() => setOuvert(false)}
        title="Ajouter un référentiel"
        icon="library_add"
        steps={etapes}
        onStepChange={surEtape}
        onSubmit={envoyer}
        submitting={envoiEnCours}
        error={
          (erreurEnvoi || demandeMfa(simulation?.erreur)) && (
            <div className="flex flex-col gap-space-sm">
              {erreurEnvoi && (
                <p role="alert" className="rounded-lg bg-error-container p-space-sm text-body-sm text-on-error-container">
                  {t(erreurEnvoi)}
                </p>
              )}
              {(demandeMfa(erreurEnvoi ?? undefined) || demandeMfa(simulation?.erreur)) && <ConfirmationMfa id="import-referentiel" />}
            </div>
          )
        }
        done={
          termine && (
            <div className="flex flex-col items-center gap-space-md py-space-xl text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-success-tint text-success">
                <Icon name="check_circle" size="xl" />
              </span>
              <h3 className="text-headline-sm font-semibold text-ink">{t("{cle} · {version} importé", { cle: termine.cle ?? "", version: valeurs.label ?? "" })}</h3>
              <p className="max-w-md text-body-sm text-ink-muted tabular">{t("{n} exigences importées. Le référentiel apparaît maintenant dans le plan de conformité.", { n: aImporter })}</p>
              <div className="mt-space-sm flex gap-space-sm">
                <Button type="button" variant="secondary" onClick={() => setOuvert(false)}>
                  {t("Fermer")}
                </Button>
                {onEvaluer && (
                  <Button
                    type="button"
                    icon="fact_check"
                    onClick={() => {
                      setOuvert(false);
                      onEvaluer(termine.cle ?? "");
                    }}
                  >
                    {t("Commencer l’évaluation")}
                  </Button>
                )}
              </div>
            </div>
          )
        }
      />
    </>
  );
}
