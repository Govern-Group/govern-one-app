"use client";

import { useState, type ReactNode, type RefObject } from "react";
import { Icon, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { Capacite, MessageAssistant, MessageUtilisateur } from "@/types/govern-ai";
import { Segments } from "./segments";
import { useT } from "@/i18n/client";

export const LIMITE_CARACTERES = 2000;

const BOUTON_CONTOUR =
  "inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-surface-container-lowest px-space-sm text-label-sm font-medium text-on-surface transition-colors hover:bg-surface-container-low";
const BOUTON_ICONE = "flex h-8 w-8 items-center justify-center rounded-lg text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-on-surface";

/** En-tête de la conversation : titre, horodatage, corpus et actions d'export / partage. */
export function EnteteConversation({ titre, date, corpus, modele }: { titre: string; date: string; corpus: string; modele: string }) {
  const tr = useT();
  const toast = useToast();
  return (
    <div className="flex flex-wrap items-center gap-space-sm border-b border-line px-space-lg py-space-sm">
      <div className="min-w-0 flex-1 basis-72">
        <h2 className="truncate text-label-md font-semibold text-on-surface">{titre}</h2>
        <div className="mt-1 flex flex-wrap gap-x-space-md gap-y-1 text-caption text-on-surface-variant">
          <span className="inline-flex items-center gap-1">
            <Icon name="menu_book" size="xs" />
            {tr(corpus)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Icon name="schedule" size="xs" />
            {tr(date)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Icon name="memory" size="xs" />
            {modele}
          </span>
        </div>
      </div>
      <div className="flex shrink-0 flex-row-reverse gap-2">
        <button
          type="button"
          title={tr("Exporter en PDF ou Word")}
          aria-label={tr("Exporter en PDF ou Word")}
          onClick={() =>
            toast({
              title: "Export de la conversation lancé",
              description: "PDF horodaté avec citations et sources officielles.",
            })
          }
          className={cn(BOUTON_CONTOUR, "w-9 justify-center px-0")}
        >
          <Icon name="download" size="sm" />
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
    <div className="flex flex-col items-end gap-1">
      <p className="text-mini text-on-surface-variant">
        {message.auteur} · <span className="tabular">{message.heure}</span>
      </p>
      <p className="max-w-[80%] rounded-2xl rounded-br-sm bg-primary-container px-space-md py-space-sm text-body-md whitespace-pre-line text-on-primary">{tr(message.texte)}</p>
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
      <div aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-forest-tint text-primary-container">
        <Icon name="auto_awesome" size="sm" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-space-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-label-sm font-semibold text-on-surface">{tr("Govern AI")}</span>
          <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-caption font-semibold", etat.classe)}>
            <Icon name={etat.icone} size="xs" />
            {tr(etat.libelle)}
          </span>
          <span className="text-caption text-on-surface-variant tabular">
            {nbSources > 0 && `${tr("{n} sources citées", { n: nbSources })} · `}
            {tr(message.meta)}
          </span>
        </div>

        <p className="text-body-md leading-relaxed text-on-surface">
          <Segments segments={message.introduction} />
        </p>

        {message.obligations.length > 0 && (
          <ol className="divide-y divide-line overflow-hidden rounded-xl border border-line">
            {message.obligations.map((o) => {
              const valide = o.statut === "valide";
              const active = citationActive === o.citation;
              return (
                <li key={o.citation} className={cn("flex gap-space-sm px-space-md py-space-sm transition-colors", active ? "bg-forest-tint/50" : "bg-surface-container-lowest")}>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-caption font-bold tabular",
                      active ? "bg-primary-container text-on-primary" : "bg-surface-container text-on-surface-variant",
                    )}
                  >
                    {o.citation}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start gap-x-2 gap-y-1">
                      <h3 className="min-w-0 flex-1 basis-56 text-label-md font-semibold text-on-surface">{tr(o.titre)}</h3>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-caption font-semibold whitespace-nowrap",
                          valide ? "bg-success-tint text-success" : "bg-warning-tint text-warning",
                        )}
                      >
                        <Icon name={valide ? "verified" : "pending"} size="xs" />
                        {valide ? tr("Mapping validé") : tr("Suggestion IA · à valider")}
                      </span>
                    </div>
                    <p className="mt-1 text-body-sm leading-relaxed text-on-surface-variant">{tr(o.texte)}</p>
                    <button
                      type="button"
                      aria-pressed={active}
                      title={tr("Afficher la source juridique")}
                      onClick={() => onCitation(o.citation)}
                      className={cn("mt-1.5 inline-flex items-center gap-1 text-caption font-semibold transition-colors", active ? "text-primary" : "text-on-surface-variant hover:text-primary")}
                    >
                      <Icon name="format_quote" size="xs" />
                      {libelleCitation(o.citation)}
                      {active && <span className="font-normal text-on-surface-variant">· {tr("affichée à droite")}</span>}
                    </button>
                  </div>
                </li>
              );
            })}
          </ol>
        )}

        {message.recommandation && (
          <div className="flex items-start gap-space-sm rounded-xl bg-info-tint px-space-md py-space-sm text-info">
            <Icon name="tips_and_updates" size="md" className="shrink-0" />
            <p className="min-w-0 text-body-sm leading-relaxed">
              <span className="font-semibold">{tr(message.recommandation.titre)}</span> <Segments segments={message.recommandation.segments} />
            </p>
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
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary-container px-space-sm text-label-sm font-semibold text-on-primary transition-colors hover:bg-primary"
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
          {message.suggestions && message.suggestions.length > 0 && (
            <div className="flex min-w-0 flex-1 flex-wrap items-center justify-end gap-1.5">
              <span className="text-caption text-on-surface-variant">{tr("Pour aller plus loin :")}</span>
              {message.suggestions.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => onSuggestion(q)}
                  className="rounded-full border border-line px-space-sm py-1 text-left text-caption font-medium text-primary-container transition-colors hover:bg-forest-tint"
                >
                  {tr(q)}
                </button>
              ))}
            </div>
          )}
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
      <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-lg bg-forest-tint text-primary-container">
        <Icon name="auto_awesome" size="sm" className="animate-pulse" />
      </span>
      {tr("Govern AI analyse le corpus réglementaire…")}
    </div>
  );
}

export const ICONES_CAPACITE: Record<string, string> = {
  recherche: "travel_explore",
  synthese: "summarize",
  mapping: "account_tree",
  gap: "difference",
};

/** Accueil d'une nouvelle analyse : invitation, zone de saisie centrée et une question d’exemple par capacité ouverte. */
export function AccueilAnalyse({
  prenom,
  capacites,
  suggestions,
  onSuggestion,
  saisie,
}: {
  prenom: string;
  capacites: Capacite[];
  suggestions: Record<string, string>;
  onSuggestion: (texte: string, capacite: string) => void;
  saisie: ReactNode;
}) {
  const tr = useT();
  const ouvertes = capacites.filter((c) => c.active && suggestions[c.id]);
  const fermees = capacites.filter((c) => !c.active);
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-space-lg py-space-lg">
      <div className="flex flex-col items-center gap-space-xs text-center">
        <div aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-tint text-primary-container">
          <Icon name="auto_awesome" size="xl" />
        </div>
        <h2 className="mt-space-xs text-headline-sm font-bold text-on-surface">{tr("Bonjour {prenom}, que voulez-vous analyser ?", { prenom })}</h2>
        <p className="max-w-xl text-body-sm text-on-surface-variant">{tr("Chaque réponse cite ses sources officielles et reste un brouillon jusqu’à votre validation.")}</p>
      </div>
      {saisie}
      {ouvertes.length > 0 && (
        <div className="grid w-full grid-cols-1 gap-space-sm md:grid-cols-2">
          {ouvertes.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => onSuggestion(suggestions[c.id], c.id)}
              className="flex gap-space-sm rounded-xl border border-line bg-surface-container-lowest p-space-md text-left transition-colors hover:border-primary-container hover:bg-forest-tint/40"
            >
              <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-forest-tint text-primary-container">
                <Icon name={ICONES_CAPACITE[c.id] ?? "auto_awesome"} size="md" />
              </span>
              <span className="min-w-0">
                <span className="block text-caption font-semibold text-primary-container">{tr(c.libelle)}</span>
                <span className="mt-0.5 block text-body-sm text-on-surface">{tr(suggestions[c.id])}</span>
              </span>
            </button>
          ))}
        </div>
      )}
      {fermees.length > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-1.5 text-caption text-on-surface-variant">
          <span>{tr("Non incluses dans votre rôle :")}</span>
          {fermees.map((c) => (
            <span key={c.id} className="inline-flex items-center gap-1 rounded-full border border-dashed border-outline-variant bg-surface-container-low px-2 py-0.5">
              <Icon name="lock" size="xs" />
              {tr(c.libelle)}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

const PUCE_CHOIX = "h-8 max-w-56 cursor-pointer appearance-none truncate rounded-full border py-0 pr-7 pl-8 text-caption font-semibold focus:border-primary-container focus:outline-hidden";

/** Liste déroulante présentée en pastille, avec icône à gauche et chevron à droite. */
function Choix({
  icone,
  valeur,
  onChange,
  options,
  label,
  actif,
}: {
  icone: string;
  valeur: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  label: string;
  actif?: boolean;
}) {
  return (
    <span className="relative inline-flex">
      <Icon name={icone} size="sm" className={cn("pointer-events-none absolute top-1.5 left-2.5", actif ? "text-on-primary" : "text-primary-container")} />
      <select
        aria-label={label}
        title={label}
        value={valeur}
        onChange={(e) => onChange(e.target.value)}
        className={cn(PUCE_CHOIX, actif ? "border-primary-container bg-primary-container text-on-primary" : "border-line bg-surface-container-lowest text-on-surface")}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <Icon name="expand_more" size="sm" className={cn("pointer-events-none absolute top-1.5 right-2", actif ? "text-on-primary" : "text-on-surface-variant")} />
    </span>
  );
}

/** Zone de saisie : question, mode (capacité), périmètre documentaire, pièce jointe et envoi. */
export function ZoneSaisie({
  texte,
  onTexte,
  onEnvoyer,
  perimetres,
  capacites,
  mode,
  onMode,
  enCours,
  champRef,
  large,
}: {
  texte: string;
  onTexte: (t: string) => void;
  onEnvoyer: () => void;
  perimetres: string[];
  capacites: Capacite[];
  mode: string;
  onMode: (m: string) => void;
  enCours: boolean;
  champRef: RefObject<HTMLTextAreaElement | null>;
  /** Version mise en avant de l’accueil d’une nouvelle analyse. */
  large?: boolean;
}) {
  const tr = useT();
  const [perimetre, setPerimetre] = useState(perimetres[0] ?? "");
  const toast = useToast();
  const vide = !texte.trim();
  return (
    <div className={cn(!large && "border-t border-line px-space-lg pt-space-sm pb-space-md")}>
      <form
        className={cn("rounded-xl border bg-surface-container-lowest focus-within:border-primary-container", large ? "border-outline-variant shadow-popover" : "border-line")}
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
          rows={large ? 3 : 2}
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
          className="block w-full resize-none bg-transparent px-space-md pt-space-sm text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-hidden"
        />
        <div className="flex flex-wrap items-center gap-1.5 border-t border-surface-container px-space-sm py-space-xs">
          <Choix
            icone={ICONES_CAPACITE[mode] ?? "auto_awesome"}
            valeur={mode}
            onChange={onMode}
            label={tr("Mode d’analyse")}
            actif
            options={capacites.filter((c) => c.active).map((c) => ({ value: c.id, label: tr(c.libelle) }))}
          />
          <span className="flex-1" />
          <Choix icone="filter_center_focus" valeur={perimetre} onChange={setPerimetre} label={tr("Périmètre documentaire")} options={perimetres.map((p) => ({ value: p, label: tr(p) }))} />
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
          <span className="hidden text-mini text-on-surface-variant tabular sm:inline">
            {texte.length} / {LIMITE_CARACTERES}
          </span>
          <button
            type="submit"
            disabled={enCours}
            aria-disabled={vide}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary-container px-space-sm text-label-sm font-semibold text-on-primary transition-colors hover:bg-primary disabled:cursor-not-allowed disabled:opacity-60"
          >
            {tr("Générer")}
            <Icon name="arrow_upward" size="sm" />
          </button>
        </div>
      </form>
      <p className="mt-space-xs text-center text-mini text-on-surface-variant">{tr("Govern AI propose des brouillons : une personne relit et valide toujours avant tout usage.")}</p>
    </div>
  );
}
