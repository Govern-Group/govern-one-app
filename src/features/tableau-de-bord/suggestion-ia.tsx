"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/ui";
import type { SuggestionIA as Suggestion } from "@/types/tableau-de-bord";

/** Carte « Govern AI — Veille proactive » : la suggestion peut être ignorée ou examinée. */
export function SuggestionIA({ suggestion }: { suggestion: Suggestion }) {
  const [ignoree, setIgnoree] = useState(false);
  return (
    <section className="rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
      <div className="mb-space-md flex items-center justify-between pb-space-md">
        <div className="flex items-center gap-space-sm">
          <Icon name="auto_awesome" size="lg" className="text-primary-container" />
          <h2 className="text-body-lg font-bold text-primary">Govern AI — Veille proactive</h2>
        </div>
        <span className="rounded bg-secondary-fixed px-1.5 py-0.5 text-tiny font-bold text-on-secondary-fixed-variant">Généré par IA</span>
      </div>
      {ignoree ? (
        <div className="flex items-center justify-between rounded-xl bg-surface-container-low p-space-md text-body-sm text-on-surface-variant">
          <span>Suggestion ignorée.</span>
          <button type="button" onClick={() => setIgnoree(false)} className="font-semibold text-secondary hover:text-primary">
            Annuler
          </button>
        </div>
      ) : (
        <div className="space-y-space-sm rounded-xl bg-surface-container-low p-space-md">
          <div className="flex items-center gap-1.5 text-body-sm font-semibold text-primary">
            <Icon name="lightbulb" size="sm" />
            <span>{suggestion.titre}</span>
          </div>
          <p className="text-body-sm leading-relaxed text-on-surface-variant">{suggestion.texte}</p>
          <div className="flex items-center justify-between gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIgnoree(true)}
              className="flex-1 rounded bg-surface-container-highest px-3 py-1.5 text-caption font-semibold tracking-wider text-on-surface uppercase transition-colors hover:bg-surface-dim"
            >
              Ignorer
            </button>
            <Link
              href="/govern-ai"
              className="flex flex-1 items-center justify-center gap-1 rounded bg-secondary px-3 py-1.5 text-caption font-semibold tracking-wider text-on-primary uppercase shadow-xs transition-colors hover:bg-primary-container"
            >
              <Icon name="psychology" size="xs" />
              <span>Examiner</span>
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
