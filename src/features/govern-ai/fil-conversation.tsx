"use client";

import { useState, type RefObject } from "react";
import { Icon, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { MessageAssistant, MessageUtilisateur } from "@/types/govern-ai";
import { Segments } from "./segments";

export const LIMITE_CARACTERES = 2000;

const BOUTON_GRIS =
  "flex items-center gap-1.5 rounded-lg bg-surface-container px-space-sm py-1.5 text-label-sm font-semibold text-on-surface transition-colors hover:bg-surface-container-high";

/** En-tête de la conversation : titre, horodatage, corpus et actions d'export/partage. */
export function EnteteConversation({ titre, date, corpus }: { titre: string; date: string; corpus: string }) {
  const toast = useToast();
  return (
    <div className="rounded-xl bg-surface-container-lowest p-space-md shadow-xs">
      <div className="flex flex-col justify-between gap-space-sm pb-space-sm sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-secondary" />
            <h1 className="text-headline-sm font-bold text-primary">{titre}</h1>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-caption text-on-surface-variant">
            <span>{date}</span>
            <span className="text-outline">·</span>
            <span className="rounded bg-surface-container px-2 py-0.5 font-medium text-on-surface">{corpus}</span>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            title="Exporter en PDF ou Word"
            onClick={() => toast({ title: "Export de la conversation lancé", description: "PDF horodaté avec citations et sources officielles." })}
            className={BOUTON_GRIS}
          >
            <Icon name="download" size="sm" />
            <span>Exporter</span>
          </button>
          <button
            type="button"
            title="Partager au Conseil de Surveillance ou CODIR"
            onClick={() => toast({ title: "Synthèse partagée au CODIR", description: "Les membres du CODIR ont reçu un lien sécurisé." })}
            className={BOUTON_GRIS}
          >
            <Icon name="share" size="sm" />
            <span>Partager CODIR</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/** Question posée par l'utilisateur. */
export function BulleUtilisateur({ message }: { message: MessageUtilisateur }) {
  return (
    <div className="flex max-w-xl items-start gap-space-sm self-end">
      <div className="flex flex-col items-end">
        <div className="mb-1 flex items-center gap-2">
          <span className="text-label-sm font-semibold text-on-surface">{message.auteur}</span>
          <span className="text-caption text-outline tabular">{message.heure}</span>
        </div>
        <div className="rounded-xl rounded-tr-none bg-primary px-space-md py-space-sm text-on-primary shadow-xs">
          <p className="text-body-md whitespace-pre-line">{message.texte}</p>
        </div>
      </div>
      <div className="mt-4 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-container text-caption font-semibold text-on-primary">
        {message.initiales}
      </div>
    </div>
  );
}

type Revue = "a-revoir" | "validee" | "rejetee";

/** Réponse générée par Govern AI, avec revue humaine (valider / modifier / rejeter). */
export function ReponseAssistant({
  message,
  citationActive,
  onCitation,
  onSuggestion,
}: {
  message: MessageAssistant;
  citationActive: number;
  onCitation: (n: number) => void;
  onSuggestion: (texte: string) => void;
}) {
  const [revue, setRevue] = useState<Revue>("a-revoir");
  const toast = useToast();
  return (
    <div className={cn("rounded-xl bg-surface-container-lowest p-space-lg shadow-xs", revue === "rejetee" && "opacity-60")}>
      <div className="flex flex-col justify-between gap-space-sm pb-space-md sm:flex-row sm:items-center">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 rounded-full bg-secondary-container px-2.5 py-1 text-caption font-bold text-on-secondary-container shadow-xs">
            <Icon name="auto_awesome" size="sm" />
            Généré par IA
          </span>
          <span className="text-caption text-outline tabular">{message.meta}</span>
        </div>
        <div className="flex items-center gap-1.5 rounded-lg bg-surface-container-low p-1">
          <button
            type="button"
            aria-pressed={revue === "validee"}
            onClick={() => {
              setRevue("validee");
              toast({ title: "Réponse validée", description: "La validation est tracée dans le journal d'audit." });
            }}
            className="flex items-center gap-1 rounded bg-secondary px-2.5 py-1 text-label-sm font-semibold text-on-secondary shadow-xs transition-opacity hover:opacity-95"
          >
            <Icon name={revue === "validee" ? "task_alt" : "check_circle"} size="sm" />
            <span>{revue === "validee" ? "Validée" : "Valider"}</span>
          </button>
          <button
            type="button"
            onClick={() => toast({ title: "Mode édition", description: "Vos modifications seront versionnées avant validation.", tone: "info" })}
            className="flex items-center gap-1 rounded px-2 py-1 text-label-sm font-medium text-on-surface transition-colors hover:bg-surface-container"
          >
            <Icon name="edit_note" size="sm" />
            <span>Modifier</span>
          </button>
          <button
            type="button"
            aria-pressed={revue === "rejetee"}
            onClick={() => {
              setRevue("rejetee");
              toast({ title: "Réponse rejetée", description: "Elle ne sera pas réutilisée dans le Plan de Conformité.", tone: "danger" });
            }}
            className="flex items-center gap-1 rounded px-2 py-1 text-label-sm font-medium text-error transition-colors hover:bg-surface-container"
          >
            <Icon name="cancel" size="sm" />
            <span>Rejeter</span>
          </button>
        </div>
      </div>
      <div className="space-y-space-md leading-relaxed text-on-surface">
        <p className="text-body-md font-medium text-primary">
          <Segments segments={message.introduction} />
        </p>
        {message.obligations.map((o) => {
          const valide = o.statut === "valide";
          return (
            <div key={o.citation} className="rounded-lg bg-surface-container-low p-space-md transition-colors hover:bg-surface-container">
              <div className="mb-1.5 flex items-start justify-between gap-space-sm">
                <span className="text-label-md font-bold text-primary">
                  {o.citation}. {o.titre}{" "}
                  <button
                    type="button"
                    title="Cliquer pour afficher la source juridique"
                    aria-pressed={citationActive === o.citation}
                    onClick={() => onCitation(o.citation)}
                    className={cn(
                      "ml-1 inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded align-baseline text-mini font-bold",
                      valide ? "bg-primary-container text-on-primary" : "bg-surface-container-highest text-on-surface",
                      citationActive === o.citation && "ring-2 ring-secondary",
                    )}
                  >
                    [{o.citation}]
                  </button>
                </span>
                <span
                  className={cn(
                    "flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-mini font-semibold",
                    valide ? "bg-primary-container text-on-primary" : "bg-surface-container-highest text-on-surface-variant",
                  )}
                >
                  <Icon name={valide ? "verified" : "lightbulb"} size="xs" />
                  {o.statutLibelle}
                </span>
              </div>
              <p className="text-body-sm text-on-surface-variant">{o.texte}</p>
            </div>
          );
        })}
        {message.recommandation && (
          <div className="mt-space-md flex items-start gap-space-sm rounded-lg bg-surface-container p-space-md text-on-surface">
            <Icon name="tips_and_updates" size="lg" className="mt-0.5 shrink-0 text-secondary" />
            <div className="space-y-1">
              <span className="text-label-sm font-bold text-primary">{message.recommandation.titre}</span>
              <p className="text-body-sm text-on-surface-variant">
                <Segments segments={message.recommandation.segments} />
              </p>
            </div>
          </div>
        )}
        {message.suggestions && message.suggestions.length > 0 && (
          <div className="space-y-space-xs pt-space-xs">
            <span className="text-caption font-semibold tracking-wider text-outline uppercase">Questions de suivi suggérées</span>
            <div className="flex flex-wrap gap-2">
              {message.suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => onSuggestion(s)}
                  className="flex items-center gap-1 rounded-lg bg-surface-container-low px-space-sm py-1 text-left text-label-sm text-primary transition-colors hover:bg-surface-container"
                >
                  <Icon name="subdirectory_arrow_right" size="sm" className="text-secondary" />
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/** Indicateur de rédaction pendant la génération simulée. */
export function RedactionEnCours() {
  return (
    <div role="status" className="flex items-center gap-2 rounded-xl bg-surface-container-lowest p-space-md text-body-sm text-on-surface-variant shadow-xs">
      <Icon name="auto_awesome" size="sm" className="animate-pulse text-secondary" />
      Govern AI analyse le corpus réglementaire…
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
  const [perimetre, setPerimetre] = useState(0);
  const toast = useToast();
  const vide = !texte.trim();
  return (
    <form
      className="sticky bottom-4 z-20 rounded-xl bg-surface-container-lowest p-space-md shadow-xs"
      onSubmit={(e) => {
        e.preventDefault();
        if (vide) {
          toast({ title: "Saisissez une question", description: "La zone de saisie est vide.", tone: "warning" });
          champRef.current?.focus();
          return;
        }
        onEnvoyer();
      }}
    >
      <div className="relative">
        <textarea
          ref={champRef}
          rows={3}
          value={texte}
          maxLength={LIMITE_CARACTERES}
          onChange={(e) => onTexte(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              onEnvoyer();
            }
          }}
          aria-label="Question pour Govern AI"
          placeholder="Posez une question réglementaire, demandez une synthèse ou collez un extrait de texte juridique..."
          className="w-full resize-none rounded-lg bg-surface-container-low p-space-sm text-body-md text-on-surface transition-all placeholder:text-outline focus:bg-surface-container-highest focus:outline-hidden"
        />
      </div>
      <div className="mt-space-sm flex flex-col justify-between gap-space-sm sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            title="Changer le périmètre documentaire"
            onClick={() => setPerimetre((p) => (p + 1) % perimetres.length)}
            className="flex items-center gap-1.5 rounded-lg bg-surface-container-low px-space-sm py-1 text-left text-label-sm text-on-surface"
          >
            <Icon name="menu_book" size="sm" className="text-secondary" />
            <span className="font-medium">Périmètre :</span>
            <span className="font-bold text-primary">{perimetres[perimetre]}</span>
            <Icon name="arrow_drop_down" size="sm" className="text-outline" />
          </button>
          <button
            type="button"
            title="Joindre une preuve ou un rapport"
            aria-label="Joindre une preuve ou un rapport"
            onClick={() => toast({ title: "Pièce jointe", description: "Sélectionnez une preuve depuis Preuves & documents.", tone: "info" })}
            className="flex items-center justify-center rounded-lg bg-surface-container-low p-1.5 text-on-surface-variant transition-colors hover:bg-surface-container"
          >
            <Icon name="attach_file" size="md" />
          </button>
          <button
            type="button"
            title="Enregistrement vocal"
            aria-label="Enregistrement vocal"
            onClick={() => toast({ title: "Dictée vocale indisponible", description: "Le microphone n'est pas autorisé sur ce poste.", tone: "warning" })}
            className="flex items-center justify-center rounded-lg bg-surface-container-low p-1.5 text-on-surface-variant transition-colors hover:bg-surface-container"
          >
            <Icon name="mic" size="md" />
          </button>
        </div>
        <div className="flex shrink-0 items-center justify-end gap-space-md">
          <span className="text-caption text-outline tabular">
            {texte.length} / {LIMITE_CARACTERES} car.
          </span>
          <button
            type="submit"
            disabled={enCours}
            aria-disabled={vide}
            className="flex items-center gap-2 rounded-lg bg-primary-container px-space-md py-2 text-label-md font-semibold text-on-primary shadow-xs transition-all hover:bg-primary disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Icon name="send" size="md" />
            <span>Générer avec Govern AI</span>
          </button>
        </div>
      </div>
    </form>
  );
}
