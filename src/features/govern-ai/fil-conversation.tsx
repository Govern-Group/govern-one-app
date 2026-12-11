"use client";

import { useState, type RefObject } from "react";
import { Icon, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { Capacite, MessageAssistant, MessageUtilisateur } from "@/types/govern-ai";
import { Segments } from "./segments";
import { useT } from "@/i18n/client";

export const LIMITE_CARACTERES = 2000;

const BOUTON_CONTOUR =
  "inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-surface-container-lowest px-space-sm text-label-sm font-medium text-on-surface transition-colors hover:bg-surface-container-low";
const BOUTON_ICONE = "flex h-8 w-8 items-center justify-center rounded-lg text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-on-surface";

/** En-tête de la conversation : titre, horodatage, corpus et actions d'export / partage. */
export function EnteteConversation({ titre, date, corpus, modele }: { titre: string; date: string; corpus: string; modele: string }) {
  const tr = useT();
  const toast = useToast();
  return (
    <div className="flex flex-wrap items-center gap-space-sm border-b border-line px-space-xl py-space-md">
      <div className="min-w-0 flex-1 basis-80">
        <h2 className="text-label-md font-semibold text-on-surface">{titre}</h2>
        <div className="mt-1 flex flex-wrap gap-x-space-md gap-y-1 text-caption text-on-surface-variant">
          <span className="inline-flex items-center gap-1">
            <Icon name="menu_book" size="xs" />
            {tr(corpus)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Icon name="schedule" size="xs" />
            {date}
          </span>
          <span className="inline-flex items-center gap-1">
            <Icon name="memory" size="xs" />
            {modele}
          </span>
        </div>
      </div>
      <div className="flex shrink-0 gap-2">
        <button
          type="button"
          title={tr("Exporter en PDF ou Word")}
          onClick={() =>
            toast({
              title: "Export de la conversation lancé",
              description: "PDF horodaté avec citations et sources officielles.",
            })
          }
          className={BOUTON_CONTOUR}
        >
          <Icon name="download" size="sm" />
          {tr("Exporter")}
        </button>
        <button
          type="button"
          title={tr("Partager au Conseil de Surveillance ou CODIR")}
          onClick={() =>
            toast({
              title: "Synthèse partagée au CODIR",
              description: "Les membres du CODIR ont reçu un lien sécurisé.",
            })
          }
          className={BOUTON_CONTOUR}
        >
          <Icon name="ios_share" size="sm" />
          {tr("Partager au CODIR")}
        </button>
      </div>
    </div>
  );
}

/** Question posée par l'utilisateur. */
export function BulleUtilisateur({ message }: { message: MessageUtilisateur }) {
  const tr = useT();
  return (
    <div className="flex items-start justify-end gap-space-sm">
      <div className="max-w-xl rounded-xl rounded-tr-none bg-forest-tint px-space-md py-space-sm">
        <p className="mb-1 flex items-center gap-2 text-caption font-semibold text-primary-container">
          {message.auteur}
          <span className="font-normal text-on-surface-variant tabular">{message.heure}</span>
        </p>
        <p className="text-body-md whitespace-pre-line text-on-surface">{tr(message.texte)}</p>
      </div>
      <div aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-container text-caption font-semibold text-on-primary">
        {message.initiales}
      </div>
    </div>
  );
}

type Revue = "a-revoir" | "validee" | "rejetee";

const REVUE: Record<Revue, { libelle: string; icone: string; classe: string }> = {
  "a-revoir": {
    libelle: "Brouillon à valider",
    icone: "edit_note",
    classe: "bg-warning-tint text-on-surface",
  },
  validee: {
    libelle: "Validée",
    icone: "task_alt",
    classe: "bg-forest-tint text-primary-container",
  },
  rejetee: {
    libelle: "Rejetée",
    icone: "cancel",
    classe: "bg-danger-tint text-danger",
  },
};

/** Réponse générée par Govern AI : brouillon structuré, citations cliquables et revue humaine. */
export function ReponseAssistant({
  message,
  citationActive,
  onCitation,
  libelleCitation,
  onSuggestion,
}: {
  message: MessageAssistant;
  citationActive: number;
  onCitation: (n: number) => void;
  libelleCitation: (n: number) => string;
  onSuggestion: (texte: string) => void;
}) {
  const tr = useT();
  const toast = useToast();
  const [revue, setRevue] = useState<Revue>("a-revoir");
  const etat = REVUE[revue];
  const nbSources = message.obligations.length;
  return (
    <div className={cn("flex items-start gap-space-sm", revue === "rejetee" && "opacity-60")}>
      <div aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-forest-darker text-secondary-fixed">
        <Icon name="auto_awesome" size="sm" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-space-md">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-label-sm font-semibold text-on-surface">{tr("Govern AI")}</span>
          <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-caption font-semibold", etat.classe)}>
            <Icon name={etat.icone} size="xs" />
            {tr(etat.libelle)}
          </span>
          {nbSources > 0 && <span className="text-caption text-on-surface-variant tabular">{tr("{n} sources citées", { n: nbSources })}</span>}
          <span className="text-caption text-on-surface-variant tabular">· {message.meta}</span>
        </div>

        <p className="text-body-md leading-relaxed text-on-surface">
          <Segments segments={message.introduction} />
        </p>

        {message.obligations.length > 0 && (
          <ol className="flex flex-col gap-space-sm">
            {message.obligations.map((o) => {
              const valide = o.statut === "valide";
              const active = citationActive === o.citation;
              return (
                <li
                  key={o.citation}
                  className={cn(
                    "rounded-xl border p-space-md transition-colors",
                    active ? "border-primary-container bg-surface-container-lowest ring-4 ring-forest-tint" : "border-line bg-surface-container-lowest",
                  )}
                >
                  <div className="flex items-start gap-space-sm">
                    <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-surface-container-low text-caption font-bold text-on-surface tabular">
                      {o.citation}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="min-w-0 flex-1 basis-64 text-label-md font-semibold text-on-surface">{tr(o.titre)}</h3>
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-caption font-semibold",
                            valide ? "bg-forest-tint text-primary-container" : "bg-warning-tint text-on-surface",
                          )}
                        >
                          <Icon name={valide ? "verified" : "pending"} size="xs" />
                          {valide ? tr("Mapping validé") : tr("Suggestion IA · à valider")}
                        </span>
                      </div>
                      <p className="mt-1.5 text-body-sm leading-relaxed text-on-surface-variant">{tr(o.texte)}</p>
                      <button
                        type="button"
                        aria-pressed={active}
                        title={tr("Afficher la source juridique")}
                        onClick={() => onCitation(o.citation)}
                        className={cn(
                          "mt-space-sm inline-flex min-h-7 items-center gap-1 rounded-lg border px-2 py-0.5 text-caption font-semibold transition-colors",
                          active ? "border-forest-darker bg-forest-darker text-secondary-fixed" : "border-line bg-surface-container-lowest text-primary-container hover:bg-forest-tint",
                        )}
                      >
                        <Icon name="format_quote" size="xs" />[{o.citation}] {libelleCitation(o.citation)}
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        )}

        {message.recommandation && (
          <div className="flex items-start gap-space-sm rounded-xl bg-forest-darker p-space-md text-on-primary">
            <Icon name="tips_and_updates" size="lg" className="shrink-0 text-secondary-fixed" />
            <div className="min-w-0 space-y-1">
              <p className="text-label-sm font-semibold text-secondary-fixed">{tr(message.recommandation.titre)}</p>
              <p className="text-body-sm leading-relaxed text-forest-tint">
                <Segments segments={message.recommandation.segments} sombre />
              </p>
            </div>
          </div>
        )}

        {message.suggestions && message.suggestions.length > 0 && (
          <div className="flex flex-col gap-space-xs">
            <span className="text-caption font-semibold tracking-wider text-on-surface-variant uppercase">{tr("Questions de suivi suggérées")}</span>
            <div className="flex flex-wrap gap-2">
              {message.suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => onSuggestion(s)}
                  className="inline-flex items-center gap-1 rounded-lg border border-line px-space-sm py-1.5 text-left text-label-sm text-primary-container transition-colors hover:bg-forest-tint"
                >
                  <Icon name="subdirectory_arrow_right" size="sm" />
                  {tr(s)}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            aria-pressed={revue === "validee"}
            onClick={() => {
              setRevue("validee");
              toast({
                title: "Réponse validée",
                description: "La validation est tracée dans le journal d'audit.",
              });
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary-container px-space-md text-label-sm font-semibold text-on-primary transition-colors hover:bg-primary"
          >
            <Icon name="check" size="sm" />
            {revue === "validee" ? tr("Réponse validée") : tr("Valider la réponse")}
          </button>
          <button
            type="button"
            onClick={() =>
              toast({
                title: "Mode édition",
                description: "Vos modifications seront versionnées avant validation.",
                tone: "info",
              })
            }
            className={BOUTON_CONTOUR}
          >
            <Icon name="edit" size="sm" />
            {tr("Modifier")}
          </button>
          <button
            type="button"
            aria-pressed={revue === "rejetee"}
            onClick={() => {
              setRevue("rejetee");
              toast({
                title: "Réponse rejetée",
                description: "Elle ne sera pas réutilisée dans le Plan de Conformité.",
                tone: "danger",
              });
            }}
            className={cn(BOUTON_CONTOUR, "text-danger")}
          >
            <Icon name="close" size="sm" />
            {tr("Rejeter")}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Indicateur de rédaction pendant la génération simulée. */
export function RedactionEnCours() {
  const tr = useT();
  return (
    <div role="status" className="flex items-center gap-space-sm text-body-sm text-on-surface-variant">
      <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-lg bg-forest-darker text-secondary-fixed">
        <Icon name="auto_awesome" size="sm" className="animate-pulse" />
      </span>
      {tr("Govern AI analyse le corpus réglementaire…")}
    </div>
  );
}

const ICONES_CAPACITE: Record<string, string> = {
  recherche: "travel_explore",
  synthese: "summarize",
  mapping: "account_tree",
  gap: "compare_arrows",
};

/** Accueil d'une nouvelle analyse : invitation et questions suggérées par capacité ouverte. */
export function AccueilAnalyse({
  prenom,
  capacites,
  suggestions,
  onSuggestion,
}: {
  prenom: string;
  capacites: Capacite[];
  suggestions: Record<string, string>;
  onSuggestion: (texte: string) => void;
}) {
  const tr = useT();
  const ouvertes = capacites.filter((c) => c.active && suggestions[c.id]);
  const fermees = capacites.filter((c) => !c.active);
  return (
    <div className="flex flex-col items-center gap-space-xl py-space-2xl text-center">
      <div className="flex flex-col items-center gap-space-sm">
        <div aria-hidden="true" className="flex h-14 w-14 items-center justify-center rounded-xl bg-forest-darker text-secondary-fixed">
          <Icon name="auto_awesome" size="2xl" />
        </div>
        <h2 className="text-headline-md font-bold text-on-surface">{tr("Bonjour {prenom}, que voulez-vous analyser ?", { prenom })}</h2>
        <p className="max-w-xl text-body-md text-on-surface-variant">
          {tr("Govern AI répond à partir des textes officiels BCEAO, UEMOA et CENTIF, cite chaque source et relie ses réponses à vos obligations, contrôles et risques.")}
        </p>
      </div>
      {ouvertes.length > 0 && (
        <div className="grid w-full grid-cols-1 gap-space-sm text-left md:grid-cols-2">
          {ouvertes.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => onSuggestion(suggestions[c.id])}
              className="flex gap-space-sm rounded-xl border border-line bg-surface-container-lowest p-space-md text-left transition-colors hover:border-primary-container hover:bg-forest-tint"
            >
              <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-forest-tint text-primary-container">
                <Icon name={ICONES_CAPACITE[c.id] ?? "auto_awesome"} size="md" />
              </span>
              <span>
                <span className="block text-caption font-semibold tracking-wider text-primary-container uppercase">{tr(c.libelle)}</span>
                <span className="mt-1 block text-body-sm text-on-surface">{tr(suggestions[c.id])}</span>
              </span>
            </button>
          ))}
        </div>
      )}
      {fermees.length > 0 && (
        <p className="flex items-center gap-1.5 text-caption text-on-surface-variant">
          <Icon name="lock" size="xs" />
          {tr("{capacites} : réservé aux administrateurs.", {
            capacites: fermees.map((c) => tr(c.libelle)).join(", "),
          })}
        </p>
      )}
    </div>
  );
}

/** Zone de saisie : question, périmètre documentaire, pièces jointes et envoi. */
export function ZoneSaisie({
  texte,
  onTexte,
  onEnvoyer,
  perimetres,
  enCours,
  champRef,
}: {
  texte: string;
  onTexte: (t: string) => void;
  onEnvoyer: () => void;
  perimetres: string[];
  enCours: boolean;
  champRef: RefObject<HTMLTextAreaElement | null>;
}) {
  const tr = useT();
  const [perimetre, setPerimetre] = useState(0);
  const toast = useToast();
  const vide = !texte.trim();
  return (
    <div className="sticky bottom-0 z-20 bg-surface-container-lowest px-space-xl pt-space-sm pb-space-lg">
      <form
        className="mx-auto max-w-3xl rounded-xl border border-outline-variant bg-surface-container-lowest p-space-sm shadow-popover focus-within:border-primary-container"
        onSubmit={(e) => {
          e.preventDefault();
          if (vide) {
            toast({
              title: "Saisissez une question",
              description: "La zone de saisie est vide.",
              tone: "warning",
            });
            champRef.current?.focus();
            return;
          }
          onEnvoyer();
        }}
      >
        <textarea
          ref={champRef}
          rows={2}
          value={texte}
          maxLength={LIMITE_CARACTERES}
          onChange={(e) => onTexte(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              onEnvoyer();
            }
          }}
          aria-label={tr("Question pour Govern AI")}
          placeholder={tr("Posez une question réglementaire, demandez une synthèse ou un mapping…")}
          className="w-full resize-none bg-transparent px-1 text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-hidden"
        />
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <button
            type="button"
            title={tr("Changer le périmètre documentaire")}
            onClick={() => setPerimetre((p) => (p + 1) % perimetres.length)}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-forest-tint px-space-sm text-caption font-semibold text-primary-container"
          >
            <Icon name="filter_center_focus" size="sm" />
            <span className="sr-only">{tr("Périmètre :")}</span>
            {tr(perimetres[perimetre])}
            <Icon name="expand_more" size="sm" />
          </button>
          <button
            type="button"
            title={tr("Joindre une preuve ou un rapport")}
            aria-label={tr("Joindre une preuve ou un rapport")}
            onClick={() =>
              toast({
                title: "Pièce jointe",
                description: "Sélectionnez une preuve depuis Preuves & documents.",
                tone: "info",
              })
            }
            className={BOUTON_ICONE}
          >
            <Icon name="attach_file" size="md" />
          </button>
          <button
            type="button"
            title={tr("Enregistrement vocal")}
            aria-label={tr("Enregistrement vocal")}
            onClick={() =>
              toast({
                title: "Dictée vocale indisponible",
                description: "Le microphone n'est pas autorisé sur ce poste.",
                tone: "warning",
              })
            }
            className={BOUTON_ICONE}
          >
            <Icon name="mic" size="md" />
          </button>
          <span className="flex-1" />
          <span className="text-caption text-on-surface-variant tabular">
            {texte.length} / {LIMITE_CARACTERES}
          </span>
          <button
            type="submit"
            disabled={enCours}
            aria-disabled={vide}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-forest-darker px-space-md text-label-sm font-semibold text-on-primary transition-colors hover:bg-forest-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            {tr("Générer")}
            <Icon name="arrow_upward" size="sm" className="text-secondary-fixed" />
          </button>
        </div>
      </form>
      <p className="mt-space-xs text-center text-caption text-on-surface-variant">{tr("Govern AI propose des brouillons : une personne relit et valide toujours avant tout usage.")}</p>
    </div>
  );
}
