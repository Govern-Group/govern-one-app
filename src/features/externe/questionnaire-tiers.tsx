"use client";

import { useRef, useState, type ReactNode } from "react";
import { Icon, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { EtatSection, PieceJustificative, QuestionnaireTiers } from "@/types/externe";
import { useT } from "@/i18n/client";

const BADGE_OBLIGATOIRE = "rounded bg-error-container px-2 py-0.5 text-caption font-semibold text-on-error-container uppercase";

/** Styles d'une tuile de section selon son état d'avancement. */
const TUILES: Record<EtatSection, { carte: string; numero: string; icone: string; nomIcone: string; titre: string; statut: string }> = {
  valide: {
    carte: "bg-surface-container-low transition-colors hover:bg-surface-container",
    numero: "text-secondary",
    icone: "text-secondary",
    nomIcone: "check_circle",
    titre: "text-on-surface",
    statut: "text-secondary",
  },
  "en-cours": {
    carte: "bg-primary shadow-xs",
    numero: "text-primary-fixed",
    icone: "text-primary-fixed",
    nomIcone: "radio_button_checked",
    titre: "text-on-primary",
    statut: "text-primary-fixed",
  },
  "a-completer": {
    carte: "bg-surface-container-low transition-colors hover:bg-surface-container",
    numero: "text-on-surface-variant",
    icone: "text-outline",
    nomIcone: "pending",
    titre: "text-on-surface",
    statut: "text-on-surface-variant",
  },
  "non-commence": {
    carte: "bg-surface-container-low opacity-80",
    numero: "text-outline",
    icone: "text-outline",
    nomIcone: "radio_button_unchecked",
    titre: "text-on-surface",
    statut: "text-outline",
  },
  verrouille: {
    carte: "cursor-not-allowed bg-surface-container opacity-50",
    numero: "text-outline",
    icone: "text-outline",
    nomIcone: "lock",
    titre: "text-on-surface",
    statut: "text-outline",
  },
};

/** En-tête d'une question (numéro, titre, énoncé, mention obligatoire). */
function EnTeteQuestion({ numero, titre, question }: { numero: string; titre: string; question: string }) {
  const tr = useT();
  return (
    <div className="flex items-start justify-between gap-space-md">
      <div className="flex items-start gap-space-sm">
        <span className="flex h-6 shrink-0 items-center justify-center rounded bg-primary px-2 text-caption font-semibold text-on-primary">{numero}</span>
        <div>
          <h3 className="text-headline-sm text-on-surface">{titre}</h3>
          <p className="mt-1 text-body-md text-on-surface-variant">{question}</p>
        </div>
      </div>
      <span className={BADGE_OBLIGATOIRE}>{tr("Obligatoire")}</span>
    </div>
  );
}

function CarteQuestion({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-space-md rounded-lg bg-surface-container-low p-space-xl">{children}</div>;
}

/** Heure courante au format « 10:48 ». */
const heure = () => new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });

/** Mise en forme Markdown appliquée à la sélection de la zone de texte. */
const FORMATS = [
  { icone: "format_bold", libelle: "Gras", avant: "**", apres: "**" },
  { icone: "format_italic", libelle: "Italique", avant: "_", apres: "_" },
  { icone: "format_list_bulleted", libelle: "Liste à puces", avant: "\n- ", apres: "" },
  { icone: "code", libelle: "Code", avant: "`", apres: "`" },
];

type Props = {
  q: QuestionnaireTiers;
  /** Carte d'identification du dossier (rendue côté serveur). */
  entete: ReactNode;
  /** Colonne droite (indice, engagements, assistance). */
  colonne: ReactNode;
};

/** Questionnaire tiers : réponses de la section active, progression recalculée à la saisie et barre d'actions. */
export function QuestionnaireTiersInteractif({ q, entete, colonne }: Props) {
  const tr = useT();
  const toast = useToast();
  const [q21, setQ21] = useState(q.q21.reponse);
  const [piece, setPiece] = useState<PieceJustificative | null>(q.q21.piece);
  const [expiration, setExpiration] = useState(q.q21.expiration);
  const [numeroCertif, setNumeroCertif] = useState(q.q21.numeroCertification);
  const [q22, setQ22] = useState(q.q22.reponse);
  const [praActif, setPraActif] = useState(q.q23.actif);
  const [rto, setRto] = useState(q.q23.rto.valeur);
  const [rpo, setRpo] = useState(q.q23.rpo.valeur);
  const [rapport, setRapport] = useState<string | null>(null);
  const [cases, setCases] = useState(() => Object.fromEntries(q.q24.reponses.map((r) => [r.id, r.coche])));
  const [enregistrement, setEnregistrement] = useState(q.dernierEnregistrement);
  const zoneTexte = useRef<HTMLTextAreaElement>(null);
  const fichierCertif = useRef<HTMLInputElement>(null);
  const fichierRapport = useRef<HTMLInputElement>(null);

  /** Toute saisie déclenche la sauvegarde automatique. */
  const saisir =
    <T,>(maj: (v: T) => void) =>
    (v: T) => {
      maj(v);
      setEnregistrement(`Dernier enregistrement à ${heure()} (à l'instant)`);
    };

  const completes = [
    q21 === "non" || (piece !== null && expiration.trim() !== "" && numeroCertif.trim() !== ""),
    q22.trim().length >= q.q22.longueurMin,
    !praActif || (rto.trim() !== "" && rpo.trim() !== ""),
    Object.values(cases).some(Boolean),
  ];
  const nbCompletes = completes.filter(Boolean).length;
  const validees = q.exigencesValideesHorsSection + nbCompletes;
  const pourcentage = Math.round((validees / q.exigencesTotal) * 100);
  const q22Suffisante = completes[1];

  const formater = (avant: string, apres: string) => {
    const zone = zoneTexte.current;
    if (!zone) return;
    const { selectionStart: debut, selectionEnd: fin } = zone;
    const texte = q22.slice(0, debut) + avant + q22.slice(debut, fin) + apres + q22.slice(fin);
    saisir(setQ22)(texte.slice(0, q.q22.longueurMax));
    requestAnimationFrame(() => {
      zone.focus();
      zone.setSelectionRange(debut + avant.length, fin + avant.length);
    });
  };

  const enregistrer = () => {
    setEnregistrement(`Dernier enregistrement à ${heure()} (à l'instant)`);
    toast({ title: tr("Brouillon enregistré"), description: tr("Vos réponses sont horodatées et chiffrées (WORM).") });
  };

  const sectionSuivante = () => {
    if (nbCompletes < completes.length) {
      toast({
        title: tr("Section incomplète"),
        description: tr("{v1} question(s) obligatoire(s) restent à compléter dans la section 2.", { v1: completes.length - nbCompletes }),
        tone: "warning",
      });
      return;
    }
    const suivante = q.sections[q.sectionActive.numero];
    toast({ title: tr("Section 2 enregistrée"), description: tr("Passage à la section {numero} « {titre} ».", { numero: suivante.numero, titre: suivante.titre }) });
  };

  return (
    <>
      <div className="grid grid-cols-1 items-start gap-space-xl lg:grid-cols-12">
        <div className="flex flex-col gap-space-xl lg:col-span-8">
          {entete}

          <div className="rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
            <div className="mb-space-md flex items-center justify-between">
              <div className="flex items-center gap-space-sm">
                <span className="text-headline-sm text-on-surface">{tr("Progression de la soumission")}</span>
                <span className="tabular rounded-full bg-secondary-container px-2 py-0.5 text-label-sm font-semibold text-on-secondary-container">
                  {tr("{pourcentage}% complété", { pourcentage })}
                </span>
              </div>
              <span className="tabular text-caption text-on-surface-variant">{tr("{validees} sur {exigencesTotal} exigences validées", { validees, exigencesTotal: q.exigencesTotal })}</span>
            </div>
            <div
              role="progressbar"
              aria-valuenow={pourcentage}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={tr("Progression de la soumission")}
              className="mb-space-lg h-2 w-full overflow-hidden rounded-full bg-surface-container"
            >
              <div className="h-full rounded-full bg-secondary transition-all duration-500" style={{ width: `${pourcentage}%` }} />
            </div>
            <div className="grid grid-cols-2 gap-space-xs md:grid-cols-5">
              {q.sections.map((s) => {
                const t = TUILES[s.etat];
                const verrouille = s.etat === "verrouille";
                return (
                  <button
                    key={s.numero}
                    type="button"
                    disabled={verrouille}
                    aria-current={s.etat === "en-cours" ? "step" : undefined}
                    onClick={() =>
                      s.etat !== "en-cours" &&
                      toast({
                        title: `Section ${s.numero} · ${s.titre}`,
                        description: "Enregistrez la section active avant de changer de domaine.",
                        tone: "info",
                      })
                    }
                    className={cn("flex flex-col justify-between rounded p-space-sm text-left", t.carte)}
                  >
                    <div className="mb-1 flex w-full items-center justify-between">
                      <span className={cn("text-caption font-semibold", t.numero)}>{s.numero}</span>
                      <Icon name={t.nomIcone} size="sm" className={t.icone} />
                    </div>
                    <span className={cn("line-clamp-1 text-label-sm font-semibold", t.titre)}>{tr(s.titre)}</span>
                    <span className={cn("text-caption", t.statut)}>{s.statut}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-space-2xl rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
            <div className="flex flex-col justify-between gap-space-sm pb-space-lg sm:flex-row sm:items-center">
              <div>
                <span className="text-caption font-semibold tracking-wider text-secondary uppercase">{q.sectionActive.surtitre}</span>
                <h2 className="text-headline-md font-semibold text-on-surface">{tr(q.sectionActive.titre)}</h2>
              </div>
              <span className="inline-flex items-center gap-1 rounded bg-surface-container px-space-sm py-1 text-caption text-on-surface-variant">
                <Icon name="security" size="sm" />
                {q.sectionActive.perimetre}
              </span>
            </div>

            {/* Q 2.1 */}
            <CarteQuestion>
              <EnTeteQuestion numero="Q 2.1" titre={tr(q.q21.titre)} question={q.q21.question} />
              <div className="mt-space-xs grid grid-cols-1 gap-space-md sm:grid-cols-2">
                {q.q21.options.map((o) => {
                  const choisie = q21 === o.valeur;
                  return (
                    <label
                      key={o.valeur}
                      className={cn("flex cursor-pointer items-center gap-space-md rounded bg-surface-container-lowest p-space-md", choisie ? "shadow-xs" : "opacity-70 hover:opacity-100")}
                    >
                      <input className="h-4 w-4 accent-primary" name="q2_1" type="radio" value={o.valeur} checked={choisie} onChange={() => saisir(setQ21)(o.valeur)} />
                      <div className="flex flex-col">
                        <span className="text-label-md font-semibold text-on-surface">{tr(o.titre)}</span>
                        <span className="text-caption text-on-surface-variant">{tr(o.texte)}</span>
                      </div>
                    </label>
                  );
                })}
              </div>
              <div className="mt-space-xs flex flex-col gap-space-md rounded bg-surface-container-lowest p-space-lg">
                <input
                  ref={fichierCertif}
                  type="file"
                  accept=".pdf"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f)
                      saisir(setPiece)({
                        nom: f.name,
                        meta: `${(f.size / 1024 / 1024).toFixed(1).replace(".", ",")} Mo • Déposé le ${new Date().toLocaleDateString("fr-FR")} à ${heure()}`,
                      });
                    e.target.value = "";
                  }}
                />
                {piece ? (
                  <>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-space-sm">
                        <Icon name="verified" size="lg" className="text-secondary" />
                        <span className="text-label-md font-semibold text-on-surface">{tr("Document justificatif déposé")}</span>
                      </div>
                      <span className="rounded bg-secondary-container px-2 py-0.5 text-caption font-semibold text-secondary">{tr("Horodaté & Contrôlé SHA-256")}</span>
                    </div>
                    <div className="flex flex-col justify-between gap-space-md rounded bg-surface-container-low p-space-md sm:flex-row sm:items-center">
                      <div className="flex min-w-0 items-center gap-space-md">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded bg-tertiary-fixed text-tertiary">
                          <Icon name="description" size="2xl" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-label-md font-semibold text-on-surface">{piece.nom}</p>
                          <p className="font-mono text-caption text-on-surface-variant">{piece.meta}</p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-space-sm">
                        <button
                          type="button"
                          onClick={() => toast({ title: "Ouverture du document", description: piece.nom, tone: "info" })}
                          className="flex items-center gap-1 rounded bg-surface-container px-space-md py-1.5 text-label-sm text-on-surface transition-colors hover:bg-surface-container-high"
                        >
                          <Icon name="visibility" size="sm" />
                          {tr("Consulter")}
                        </button>
                        <button
                          type="button"
                          aria-label={tr("Supprimer le document")}
                          onClick={() => {
                            saisir(setPiece)(null);
                            toast({ title: "Document retiré", description: piece.nom, tone: "warning" });
                          }}
                          className="flex h-8 w-8 items-center justify-center rounded bg-surface-container text-outline transition-colors hover:text-error"
                        >
                          <Icon name="delete" />
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-between gap-space-md rounded bg-surface-container-low p-space-lg sm:flex-row">
                    <div className="flex items-center gap-space-md">
                      <div className="flex h-10 w-10 items-center justify-center rounded bg-surface-container-high text-on-surface-variant">
                        <Icon name="upload_file" size="xl" />
                      </div>
                      <div>
                        <span className="block text-label-md font-semibold text-on-surface">{tr("Certificat ou rapport d'audit en vigueur")}</span>
                        <span className="text-caption text-on-surface-variant">{tr("Fichier PDF émis par l'organisme certificateur (Max 25 Mo)")}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => fichierCertif.current?.click()}
                      className="flex items-center gap-2 rounded bg-surface-container-lowest px-space-lg py-2 text-label-md font-semibold whitespace-nowrap text-on-surface shadow-xs transition-colors hover:bg-surface"
                    >
                      <Icon name="add_circle" />
                      {tr("Déposer un fichier")}
                    </button>
                  </div>
                )}
                <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2">
                  <div>
                    <label htmlFor="q21-expiration" className="mb-1 block text-caption font-medium text-on-surface-variant">
                      {tr("Date d'expiration du certificat")}
                    </label>
                    <div className="relative">
                      <input
                        id="q21-expiration"
                        className="w-full rounded bg-surface-container-low px-space-md py-2 text-body-md text-on-surface outline-hidden focus:bg-surface-container-lowest"
                        type="text"
                        value={expiration}
                        onChange={(e) => saisir(setExpiration)(e.target.value)}
                      />
                      <Icon name="calendar_today" className="pointer-events-none absolute top-2.5 right-3 text-on-surface-variant" />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="q21-numero" className="mb-1 block text-caption font-medium text-on-surface-variant">
                      {tr("Numéro de certification officiel")}
                    </label>
                    <input
                      id="q21-numero"
                      className="w-full rounded bg-surface-container-low px-space-md py-2 font-mono text-body-md text-on-surface outline-hidden focus:bg-surface-container-lowest"
                      type="text"
                      value={numeroCertif}
                      onChange={(e) => saisir(setNumeroCertif)(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </CarteQuestion>

            {/* Q 2.2 */}
            <CarteQuestion>
              <EnTeteQuestion numero="Q 2.2" titre={tr(q.q22.titre)} question={q.q22.question} />
              <div className="flex flex-col gap-space-sm rounded bg-surface-container-lowest p-space-md shadow-xs">
                <div className="flex items-center justify-between pb-space-xs text-on-surface-variant">
                  <div className="flex items-center gap-space-sm">
                    {FORMATS.map((f) => (
                      <button key={f.icone} type="button" title={tr(f.libelle)} aria-label={tr(f.libelle)} onClick={() => formater(f.avant, f.apres)} className="flex hover:text-on-surface">
                        <Icon name={f.icone} />
                      </button>
                    ))}
                  </div>
                  <span className="font-mono text-caption text-outline">{tr("Formatage Markdown supporté")}</span>
                </div>
                <textarea
                  ref={zoneTexte}
                  aria-label={tr(q.q22.titre)}
                  className="w-full resize-y bg-transparent text-body-md leading-relaxed text-on-surface outline-hidden"
                  rows={4}
                  maxLength={q.q22.longueurMax}
                  value={q22}
                  onChange={(e) => saisir(setQ22)(e.target.value)}
                />
                <div className="flex items-center justify-between pt-space-xs">
                  {q22Suffisante ? (
                    <span className="inline-flex items-center gap-1 text-caption text-secondary">
                      <Icon name="check" size="xs" />
                      {tr("Spécification technique suffisante")}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-caption text-error">
                      <Icon name="error" size="xs" />
                      {tr("Spécification insuffisante ({longueurMin} caractères minimum)", { longueurMin: q.q22.longueurMin })}
                    </span>
                  )}
                  <span className="tabular font-mono text-caption text-on-surface-variant">
                    {q22.length} / {q.q22.longueurMax} caractères
                  </span>
                </div>
              </div>
            </CarteQuestion>

            {/* Q 2.3 */}
            <CarteQuestion>
              <EnTeteQuestion numero="Q 2.3" titre={tr(q.q23.titre)} question={q.q23.question} />
              <div className="flex flex-col gap-space-lg rounded bg-surface-container-lowest p-space-lg shadow-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-space-sm">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={praActif}
                      aria-label={q.q23.libelleOui}
                      onClick={() => saisir(setPraActif)(!praActif)}
                      className={cn("relative flex h-6 w-10 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors", praActif ? "bg-primary" : "bg-outline-variant")}
                    >
                      <span className={cn("h-5 w-5 rounded-full bg-on-primary shadow-xs transition-all", praActif && "ml-auto")} />
                    </button>
                    <span className="text-label-md font-semibold text-on-surface">{praActif ? q.q23.libelleOui : tr("Non, aucun PRA testé au cours des 12 derniers mois")}</span>
                  </div>
                  {praActif && <span className="text-caption font-semibold text-secondary">{q.q23.dernierExercice}</span>}
                </div>
                {praActif && (
                  <>
                    <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2">
                      {[
                        { ...q.q23.rto, id: "rto", valeur: rto, maj: setRto },
                        { ...q.q23.rpo, id: "rpo", valeur: rpo, maj: setRpo },
                      ].map((c) => (
                        <div key={c.id} className="flex flex-col gap-space-xs rounded bg-surface-container-low p-space-md">
                          <label htmlFor={`q23-${c.id}`} className="text-caption font-medium text-on-surface-variant uppercase">
                            {tr(c.libelle)}
                          </label>
                          <div className="flex items-center gap-space-sm">
                            <input
                              id={`q23-${c.id}`}
                              className="w-full rounded bg-surface-container-lowest px-space-md py-1.5 text-headline-sm font-semibold text-on-surface outline-hidden"
                              type="text"
                              value={c.valeur}
                              onChange={(e) => saisir(c.maj)(e.target.value)}
                            />
                            <span className="text-caption whitespace-nowrap text-on-surface-variant">{tr(c.note)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="flex flex-col items-center justify-between gap-space-md rounded bg-surface-container-low p-space-lg sm:flex-row">
                      <div className="flex items-center gap-space-md">
                        <div className={cn("flex h-10 w-10 items-center justify-center rounded", rapport ? "bg-tertiary-fixed text-tertiary" : "bg-surface-container-high text-on-surface-variant")}>
                          <Icon name={rapport ? "description" : "upload_file"} size="xl" />
                        </div>
                        <div>
                          <span className="block text-label-md font-semibold text-on-surface">{tr(q.q23.rapport.titre)}</span>
                          <span className="text-caption text-on-surface-variant">{rapport ?? q.q23.rapport.texte}</span>
                        </div>
                      </div>
                      <input
                        ref={fichierRapport}
                        type="file"
                        accept=".pdf"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            saisir(setRapport)(`${f.name} • déposé à ${heure()}`);
                            toast({ title: "Rapport de test déposé", description: f.name });
                          }
                          e.target.value = "";
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => fichierRapport.current?.click()}
                        className="flex items-center gap-2 rounded bg-surface-container-lowest px-space-lg py-2 text-label-md font-semibold whitespace-nowrap text-on-surface shadow-xs transition-colors hover:bg-surface"
                      >
                        <Icon name={rapport ? "sync" : "add_circle"} />
                        {rapport ? tr("Remplacer le fichier") : tr("Déposer un fichier")}
                      </button>
                    </div>
                  </>
                )}
              </div>
            </CarteQuestion>

            {/* Q 2.4 */}
            <CarteQuestion>
              <EnTeteQuestion numero="Q 2.4" titre={tr(q.q24.titre)} question={q.q24.question} />
              <div className="mt-space-xs grid grid-cols-1 gap-space-sm">
                {q.q24.reponses.map((r) => {
                  const coche = cases[r.id];
                  return (
                    <label
                      key={r.id}
                      className={cn("flex cursor-pointer items-start gap-space-md rounded bg-surface-container-lowest p-space-md", coche ? "shadow-xs" : "opacity-70 hover:opacity-100")}
                    >
                      <input className="mt-1 h-4 w-4 rounded accent-primary" type="checkbox" checked={coche} onChange={(e) => saisir(setCases)({ ...cases, [r.id]: e.target.checked })} />
                      <div className="flex flex-col">
                        <span className="text-label-md font-semibold text-on-surface">{tr(r.titre)}</span>
                        <span className="text-body-sm text-on-surface-variant">{tr(r.texte)}</span>
                      </div>
                    </label>
                  );
                })}
              </div>
            </CarteQuestion>
          </div>
        </div>
        {colonne}
      </div>

      <aside aria-label={tr("Actions réglementaires")} className="fixed right-0 bottom-0 left-0 z-40 bg-surface-container-lowest px-gutter-desktop py-space-md shadow-bar">
        <div className="mx-auto flex max-w-content flex-col items-center justify-between gap-space-md md:flex-row">
          <div className="flex items-center gap-space-md">
            <div className="flex items-center gap-space-xs text-secondary">
              <Icon name="cloud_done" />
              <span className="text-caption font-semibold">{tr("Sauvegarde automatique active")}</span>
            </div>
            <span className="text-caption text-outline">•</span>
            <span className="text-caption text-on-surface-variant" aria-live="polite">
              {enregistrement}
            </span>
          </div>
          <div className="hidden items-center gap-space-sm rounded bg-surface-container px-space-md py-1 xl:flex">
            <Icon name={nbCompletes === completes.length ? "check_box" : "indeterminate_check_box"} size="sm" className="text-secondary" />
            <span className="text-label-sm font-medium text-on-surface">
              {tr("Section {numero} :", { numero: q.sectionActive.numero })}{" "}
              <strong className="tabular">
                {nbCompletes} / {completes.length}
              </strong>{" "}
              {tr("questions complétées")}
            </span>
          </div>
          <div className="flex w-full items-center justify-end gap-space-md md:w-auto">
            <button
              type="button"
              onClick={enregistrer}
              className="flex items-center gap-1.5 rounded bg-surface-container px-space-md py-2 text-label-md font-semibold text-on-surface transition-colors hover:bg-surface-container-high"
            >
              <Icon name="save" size="sm" />
              {tr("Enregistrer brouillon")}
            </button>
            <button
              type="button"
              onClick={sectionSuivante}
              className="flex items-center gap-1.5 rounded bg-secondary px-space-lg py-2 text-label-md font-semibold text-on-secondary shadow-xs transition-all hover:opacity-95"
            >
              <span>{tr("Section suivante")}</span>
              <Icon name="arrow_forward" size="sm" />
            </button>
            <button
              type="button"
              disabled
              title={tr("Toutes les sections (1 à 5) doivent être validées à 100% avant la signature finale.")}
              className="hidden cursor-not-allowed items-center gap-1.5 rounded bg-surface-container-high px-space-md py-2 text-label-md font-semibold text-outline opacity-60 sm:inline-flex"
            >
              <Icon name="draw" size="sm" />
              <span>{tr("Signature eIDAS")}</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
