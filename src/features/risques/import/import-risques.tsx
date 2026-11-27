"use client";

import { type FormEvent, startTransition, useActionState, useState } from "react";
import { Badge, Button, Drawer, Field, Input, Select, Textarea, useToast } from "@/components/ui";
import { apercuImport, confirmerImport, type EtatImport, televerserImport } from "./actions-import";

const STATUT = { valid: { libelle: "Valide", ton: "success" }, warning: { libelle: "Avertissement", ton: "warning" }, error: { libelle: "Erreur", ton: "danger-soft" } } as const;

/** Bouton « Importer » du registre et assistant en trois étapes : fichier, colonnes et aperçu, confirmation. */
export function ImportRisques({ className }: { className: string }) {
  const toast = useToast();
  const [ouvert, setOuvert] = useState(false);
  const [etat, agir, enCours] = useActionState<EtatImport, { etape: "fichier" | "apercu" | "confirmer"; form: FormData }>(async (precedent, { etape, form }) => {
    const suivant = etape === "fichier" ? await televerserImport(precedent, form) : etape === "apercu" ? await apercuImport(precedent, form) : await confirmerImport(precedent, form);
    if (suivant.termine) toast({ title: "Import terminé", description: suivant.ok, tone: "success" });
    return suivant;
  }, {});
  const [doublons, setDoublons] = useState("skip");
  const envoyer = (etape: "fichier" | "apercu" | "confirmer") => (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    startTransition(() => agir({ etape, form }));
  };
  const recommencer = () => startTransition(() => agir({ etape: "fichier", form: new FormData() }));
  const a = etat.apercu;

  return (
    <>
      <button type="button" className={className} onClick={() => setOuvert(true)}>
        <span className="material-symbols-outlined text-icon-md text-secondary">upload_file</span>
        <span>Importer</span>
      </button>
      <Drawer
        open={ouvert}
        onClose={() => setOuvert(false)}
        width="max-w-3xl"
        title="Importer un registre de risques"
        description="CSV ou XLSX sans macro, 5 Mo et 5 000 lignes au plus. Rien n’est créé avant la confirmation."
      >
        <div className="flex flex-col gap-space-lg">
          {etat.erreur && (
            <p role="alert" className="rounded-lg bg-error-container p-space-sm text-body-sm text-on-error-container">
              {etat.erreur}
            </p>
          )}

          {etat.termine ? (
            <div className="flex flex-col gap-space-md rounded-lg bg-surface-container-low p-space-lg">
              <p className="font-label-md text-label-md font-semibold text-on-surface">{etat.ok}</p>
              <p className="text-body-sm text-on-surface-variant">Les risques importés sont au statut Identifié, à coter.</p>
              <div className="flex justify-end">
                <Button type="button" onClick={() => setOuvert(false)}>
                  Fermer
                </Button>
              </div>
            </div>
          ) : !etat.importId ? (
            <form onSubmit={envoyer("fichier")} className="flex flex-col gap-space-md">
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- téléchargement de fichier (route), pas une page */}
              <a href="/risques/import/gabarit" download className="inline-flex items-center gap-1 self-start text-body-sm font-semibold text-primary-container hover:underline">
                <span className="material-symbols-outlined text-icon-sm">download</span>
                Télécharger le gabarit XLSX
              </a>
              <Field label="Fichier" required htmlFor="imp-fichier">
                <Input id="imp-fichier" name="fichier" type="file" accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" required className="w-full" />
              </Field>
              {etat.dejaImporte && (
                <label className="flex items-center gap-space-sm text-body-sm text-on-surface">
                  <input type="checkbox" name="force" /> Importer quand même ce fichier déjà importé
                </label>
              )}
              <div className="flex justify-end">
                <Button type="submit" icon="upload" disabled={enCours}>
                  {enCours ? "Téléversement…" : "Téléverser"}
                </Button>
              </div>
            </form>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-surface-container-low p-space-sm text-body-sm">
                <span>
                  <strong>{etat.fichier}</strong>
                  {etat.lignes ? ` • ${etat.lignes} ligne(s)` : ""}
                  {etat.entetes?.length ? ` • ${etat.entetes.length} colonne(s)` : ""}
                </span>
                <Button type="button" variant="ghost" size="sm" icon="restart_alt" onClick={recommencer}>
                  Autre fichier
                </Button>
              </div>

              <form onSubmit={envoyer("apercu")} className="flex flex-col gap-space-md">
                <h3 className="font-label-md text-label-md font-semibold text-primary">Colonnes du fichier</h3>
                {etat.champs?.length ? (
                  <div className="grid grid-cols-1 gap-space-sm sm:grid-cols-2">
                    {etat.champs.map((c) => (
                      <Field key={c.cle} label={c.libelle} required={c.requis} htmlFor={`col-${c.cle}`}>
                        <Select
                          id={`col-${c.cle}`}
                          name={`col-${c.cle}`}
                          defaultValue={etat.mapping?.[c.cle] ?? ""}
                          options={[{ value: "", label: "— Non importé —" }, ...(etat.entetes ?? []).map((h) => ({ value: h, label: h }))]}
                          className="w-full"
                        />
                      </Field>
                    ))}
                  </div>
                ) : (
                  <p className="text-body-sm text-on-surface-variant">Les colonnes du gabarit sont reconnues automatiquement.</p>
                )}
                <div className="flex justify-end">
                  <Button type="submit" variant="secondary" icon="preview" disabled={enCours}>
                    {enCours ? "Analyse…" : "Aperçu"}
                  </Button>
                </div>
              </form>

              {a && (
                <div className="flex flex-col gap-space-md">
                  <div className="flex flex-wrap gap-2">
                    <Badge tone="success">{a.valides} valide(s)</Badge>
                    <Badge tone="warning">{a.avertissements} avertissement(s)</Badge>
                    <Badge tone="danger-soft">{a.erreurs} erreur(s)</Badge>
                    {a.doublons > 0 && <Badge tone="muted">{a.doublons} doublon(s)</Badge>}
                    {a.erreurs > 0 && (
                      <a href={`/risques/import/${etat.importId}/rapport`} className="inline-flex items-center gap-1 text-body-sm font-semibold text-primary-container hover:underline">
                        <span className="material-symbols-outlined text-icon-sm">download</span>
                        Rapport d’erreurs (CSV)
                      </a>
                    )}
                  </div>
                  {a.lignes.some((l) => l.statut !== "valid") && (
                    <ul className="flex max-h-64 flex-col gap-1 overflow-y-auto rounded-lg bg-surface-container-low p-space-sm text-body-sm">
                      {a.lignes
                        .filter((l) => l.statut !== "valid")
                        .map((l) => (
                          <li key={l.ligne} className="flex flex-wrap items-baseline gap-2">
                            <span className="font-mono text-caption text-outline">Ligne {l.ligne}</span>
                            <Badge tone={STATUT[l.statut].ton} size="xs">
                              {STATUT[l.statut].libelle}
                            </Badge>
                            <span className="text-on-surface">{l.messages.join(" ; ") || l.titre}</span>
                          </li>
                        ))}
                    </ul>
                  )}

                  <form onSubmit={envoyer("confirmer")} className="flex flex-col gap-space-md rounded-lg border border-outline-variant/40 p-space-md">
                    <h3 className="font-label-md text-label-md font-semibold text-primary">Confirmer l’import</h3>
                    <div className="grid grid-cols-1 gap-space-sm sm:grid-cols-2">
                      <Field label="Lignes à importer" htmlFor="imp-mode">
                        <Select
                          id="imp-mode"
                          name="mode"
                          defaultValue={a.erreurs ? "valid-only" : "all"}
                          options={[
                            { value: "all", label: "Toutes (refus si une ligne est en erreur)" },
                            { value: "valid-only", label: "Seulement les lignes valides" },
                          ]}
                          className="w-full"
                        />
                      </Field>
                      <Field label="Doublons" htmlFor="imp-doublons">
                        <Select
                          id="imp-doublons"
                          name="duplicates"
                          value={doublons}
                          onChange={(e) => setDoublons(e.target.value)}
                          options={[
                            { value: "skip", label: "Ignorer" },
                            { value: "create", label: "Créer quand même" },
                          ]}
                          className="w-full"
                        />
                      </Field>
                    </div>
                    {doublons === "create" && (
                      <Field label="Justification" required htmlFor="imp-justif" hint="20 caractères au moins.">
                        <Textarea id="imp-justif" name="justification" required minLength={20} />
                      </Field>
                    )}
                    <div className="flex justify-end">
                      <Button type="submit" icon="done_all" disabled={enCours || a.valides + a.avertissements === 0}>
                        {enCours ? "Import…" : `Importer ${a.valides + a.avertissements} risque(s)`}
                      </Button>
                    </div>
                  </form>
                </div>
              )}
            </>
          )}
        </div>
      </Drawer>
    </>
  );
}
