"use client";

import { useState } from "react";
import { useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { CompteUtilisateur, DroitsModule, ReferentielsAdministration } from "@/types/administration";
import { AffectationUtilisateur } from "./affectation-utilisateur";

const DROITS: { cle: keyof DroitsModule; libelle: string }[] = [
  { cle: "lecture", libelle: "Lect." },
  { cle: "contribution", libelle: "Contr." },
  { cle: "validation", libelle: "Valid." },
  { cle: "admin", libelle: "Admin" },
];
const CASE = "h-3.5 w-3.5 rounded accent-primary-container";
const TITRE = "flex items-center gap-2 font-label-md text-label-md font-semibold text-primary";

/** Volet latéral : matrice RBAC, sessions et actions sensibles du compte sélectionné. */
export function ProfilUtilisateur({ compte, referentiels, onFermer }: { compte: CompteUtilisateur; referentiels?: ReferentielsAdministration; onFermer: () => void }) {
  const toast = useToast();
  const [version, setVersion] = useState(0);
  const [revoquees, setRevoquees] = useState<string[]>([]);
  const { profil } = compte;
  const nom = `${compte.prenom} ${compte.nom}`;
  const sessions = profil.sessions.filter((s) => !revoquees.includes(s.id));

  const revoquer = (id: string, appareil: string) => {
    setRevoquees((r) => [...r, id]);
    toast({ title: "Session révoquée", description: `${appareil} — ${nom}` });
  };

  return (
    <aside aria-label={`Profil de ${nom}`} className="sticky top-20 flex flex-col overflow-hidden rounded-lg bg-surface-container-lowest shadow-xs xl:col-span-5">
      <div className="flex items-start justify-between bg-surface-container-low p-space-xl">
        <div className="flex items-center gap-space-md">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary-container text-headline-sm font-bold text-on-primary shadow-xs">{compte.initiales}</div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-headline-sm text-headline-sm font-semibold text-primary">{nom}</h2>
              <span className="rounded bg-secondary-fixed px-2 py-0.5 text-mini font-bold text-on-secondary-fixed-variant">{profil.badge}</span>
            </div>
            <div className="mt-0.5 flex items-center gap-2 font-caption text-caption text-on-surface-variant">
              <span>Membre depuis {profil.membreDepuis}</span>
              <span>•</span>
              <span className="font-mono">{compte.matricule}</span>
              <span>•</span>
              <span className="font-medium text-secondary">{profil.conformite}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            title="Actions sur le profil"
            onClick={() => toast({ title: "Journal d'activité exporté", description: `Historique des accès de ${nom} (90 jours).`, tone: "info" })}
            className="flex h-8 w-8 items-center justify-center rounded text-on-surface-variant transition-colors hover:bg-surface-container-high"
          >
            <span className="material-symbols-outlined text-icon-lg">more_vert</span>
          </button>
          <button
            type="button"
            title="Fermer le volet"
            onClick={onFermer}
            className="flex h-8 w-8 items-center justify-center rounded text-on-surface-variant transition-colors hover:bg-surface-container-high"
          >
            <span className="material-symbols-outlined text-icon-lg">close</span>
          </button>
        </div>
      </div>

      <div key={version} className="space-y-space-lg overflow-y-auto p-space-xl">
        <div className="space-y-space-sm">
          <div className="flex items-center justify-between">
            <h3 className={TITRE}>
              <span className="material-symbols-outlined text-icon-md text-primary-container">verified_user</span>
              <span>Matrice des habilitations par module et entité</span>
            </h3>
            <span className="font-caption text-caption text-on-surface-variant">RBAC Strict</span>
          </div>
          <div className="flex items-start gap-2 rounded bg-surface-container-low p-2.5 text-body-sm text-on-surface-variant">
            <span className="material-symbols-outlined mt-0.5 shrink-0 text-icon-sm text-secondary">verified</span>
            <p className="font-caption text-caption leading-tight">
              Principe de séparation des tâches (SoD) validé le <strong className="text-on-surface tabular">{profil.dateSod}</strong> par le Comité des Risques et d&apos;Audit.
            </p>
          </div>
          <div className="space-y-2 rounded bg-surface-container-low/40 p-space-sm">
            <div className="flex items-center justify-between border-b border-surface-container-high pb-1 font-label-md text-label-sm font-semibold text-primary">
              <span>{profil.perimetre.entite}</span>
              <span className="text-mini font-normal text-on-surface-variant">{profil.perimetre.portee}</span>
            </div>
            <div className="space-y-1.5 font-body-sm text-small">
              {profil.perimetre.modules.map((m) => (
                <div key={m.module} className="flex items-center justify-between rounded bg-surface-container-lowest px-1.5 py-1">
                  <span className="font-medium">{m.module}</span>
                  <div className="flex items-center gap-3 text-caption text-on-surface-variant">
                    {DROITS.map((droit) => (
                      <label key={droit.cle} className="flex cursor-pointer items-center gap-1">
                        <input type="checkbox" defaultChecked={m.droits[droit.cle]} className={CASE} aria-label={`${m.module} — ${droit.libelle}`} />
                        <span>{droit.libelle}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          {profil.mandats.map((mandat) => (
            <div key={mandat.entite} className="space-y-2 rounded bg-surface-container-low/40 p-space-sm">
              <div className="flex items-center justify-between border-b border-surface-container-high pb-1 font-label-md text-label-sm font-semibold text-primary">
                <span>{mandat.entite}</span>
                <span className="text-mini font-normal text-on-surface-variant">{mandat.portee}</span>
              </div>
              <div className="flex items-center gap-4 py-1 text-caption text-on-surface-variant">
                {mandat.droits.map((droit) => (
                  <label key={droit.libelle} className="flex cursor-pointer items-center gap-1.5 font-medium text-on-surface">
                    <input type="checkbox" defaultChecked={droit.accorde} className={CASE} />
                    <span>{droit.libelle}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-space-sm pt-2">
          <div className="flex items-center justify-between">
            <h3 className={TITRE}>
              <span className="material-symbols-outlined text-icon-md text-primary-container">devices</span>
              <span>Sessions actives &amp; Appareils de confiance</span>
            </h3>
            <span className="font-caption text-caption text-on-surface-variant tabular">
              {sessions.length} poste{sessions.length > 1 ? "s" : ""}
            </span>
          </div>
          <div className="space-y-2">
            {sessions.map((s) => (
              <div key={s.id} className="flex items-start justify-between gap-space-sm rounded bg-surface-container-low p-space-sm">
                <div className="flex items-start gap-2.5">
                  <span className={cn("material-symbols-outlined mt-0.5 text-icon-lg", s.enCours ? "text-secondary" : "text-on-surface-variant")}>{s.icone}</span>
                  <div>
                    {s.enCours ? (
                      <div className="flex items-center gap-2">
                        <span className="font-label-md text-label-sm font-semibold text-on-surface">{s.appareil}</span>
                        <span className="rounded bg-secondary-fixed px-1.5 py-0.5 text-tiny font-bold text-on-secondary-fixed-variant">Session en cours</span>
                      </div>
                    ) : (
                      <span className="font-label-md text-label-sm font-semibold text-on-surface">{s.appareil}</span>
                    )}
                    <div className="mt-0.5 font-caption font-mono text-caption text-on-surface-variant">{s.detail}</div>
                  </div>
                </div>
                {!s.enCours && (
                  <button
                    type="button"
                    onClick={() => revoquer(s.id, s.appareil)}
                    className="shrink-0 rounded bg-surface-container-lowest px-2 py-1 font-caption text-mini font-semibold text-error shadow-xs transition-colors hover:bg-error-container"
                  >
                    Révoquer la session
                  </button>
                )}
              </div>
            ))}
            {sessions.length === 0 && <p className="rounded bg-surface-container-low p-space-sm font-caption text-caption text-on-surface-variant">Aucune session active sur ce compte.</p>}
          </div>
        </div>

        {compte.api && referentiels && <AffectationUtilisateur compte={{ ...compte, api: compte.api }} referentiels={referentiels} />}

        <div className="space-y-space-sm pt-2">
          <h3 className={TITRE}>
            <span className="material-symbols-outlined text-icon-md text-primary-container">security</span>
            <span>Actions de compte sensibles</span>
          </h3>
          <div className="grid grid-cols-1 gap-2">
            <button
              type="button"
              onClick={() => toast({ title: "Clé eIDAS régénérée", description: `Une nouvelle clé d'authentification a été émise pour ${nom}.` })}
              className="flex w-full items-center justify-between rounded bg-surface-container-lowest px-3 py-2 font-label-md text-label-sm font-medium text-on-surface shadow-xs transition-colors hover:bg-surface-container-low"
            >
              <span className="flex items-center gap-2">
                <span className="material-symbols-outlined text-icon-md text-primary-container">key_vertical</span>
                <span>Régénérer clé d&apos;authentification eIDAS</span>
              </span>
              <span className="material-symbols-outlined text-icon-sm text-on-surface-variant">sync</span>
            </button>
            <button
              type="button"
              onClick={() => toast({ title: "Habilitations gelées", description: `Les droits de ${nom} sont suspendus jusqu'à nouvel ordre.`, tone: "warning" })}
              className="flex w-full items-center justify-between rounded bg-error-container/50 px-3 py-2 font-label-md text-label-sm font-medium text-error transition-colors hover:bg-error-container"
            >
              <span className="flex items-center gap-2">
                <span className="material-symbols-outlined text-icon-md">lock_clock</span>
                <span>Geler les habilitations du profil</span>
              </span>
              <span className="material-symbols-outlined text-icon-sm">warning</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mt-auto flex items-center justify-end gap-space-sm bg-surface-container-low p-space-xl">
        <button
          type="button"
          onClick={() => {
            setVersion((v) => v + 1);
            setRevoquees([]);
            toast({ title: "Modifications annulées", description: `Habilitations de ${nom} rétablies.`, tone: "info" });
          }}
          className="rounded bg-surface-container-lowest px-4 py-2 font-label-md text-label-sm font-semibold text-on-surface shadow-xs transition-colors hover:bg-surface-container"
        >
          Annuler
        </button>
        <button
          type="button"
          onClick={() => toast({ title: "Habilitations enregistrées", description: `Profil de ${nom} mis à jour et tracé au journal d'audit.` })}
          className="flex items-center gap-1.5 rounded bg-primary-container px-4 py-2 font-label-md text-label-sm font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary"
        >
          <span className="material-symbols-outlined text-icon-sm">save</span>
          <span>Enregistrer les modifications</span>
        </button>
      </div>
    </aside>
  );
}
