"use client";

import { useState, type FormEvent } from "react";
import { Icon, useToast } from "@/components/ui";
import type { DossierAlerte } from "@/types/externe";

const CHAMP =
  "h-11 w-full rounded-md bg-surface-container-low px-space-md font-mono text-body-md text-on-surface shadow-xs focus:ring-2 focus:ring-primary focus:outline-hidden";

type Props = {
  dossier: DossierAlerte;
  /** Identifiants préremplis (venant du récépissé) : le dossier s'ouvre directement. */
  acces: { identifiant: string; cle: string } | null;
};

/** Espace de suivi sécurisé : déchiffrement d'un dossier existant et échanges avec le déontologue. */
export function SuiviDossier({ dossier, acces }: Props) {
  const toast = useToast();
  const [identifiant, setIdentifiant] = useState(acces?.identifiant ?? "");
  const [cle, setCle] = useState(acces?.cle ?? "");
  const [ouvert, setOuvert] = useState(acces !== null);
  const [reponse, setReponse] = useState("");
  const [reponses, setReponses] = useState<string[]>([]);

  const dechiffrer = (e: FormEvent) => {
    e.preventDefault();
    if (identifiant.trim().toUpperCase() === dossier.identifiant && cle.trim() === dossier.cleSecrete) {
      setOuvert(true);
      return;
    }
    setOuvert(false);
    toast({
      title: "Identifiants non reconnus",
      description: "Vérifiez l'identifiant du dossier et la clé secrète remis sur votre récépissé.",
      tone: "danger",
    });
  };

  const envoyer = () => {
    if (!reponse.trim()) return;
    setReponses((l) => [...l, reponse.trim()]);
    setReponse("");
    toast({ title: "Réponse chiffrée transmise", description: "Le Déontologue référent en sera notifié sans révéler votre identité." });
  };

  return (
    <div id="suivi" className="mx-auto flex w-full max-w-3xl scroll-mt-24 flex-col gap-space-2xl">
      <div className="flex flex-col gap-space-xl rounded-xl bg-surface-container-lowest p-space-2xl shadow-xs">
        <div className="flex items-center gap-space-md">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary-container text-on-primary">
            <Icon name="vpn_key" size="3xl" />
          </div>
          <div className="flex flex-col">
            <h2 className="text-headline-md text-primary">Accès à votre espace de suivi sécurisé</h2>
            <p className="text-body-sm text-on-surface-variant">
              Consultez l&apos;état d&apos;avancement de votre alerte ou dialoguez en direct avec le Déontologue.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-2 rounded-lg bg-surface-container-low p-space-md text-body-sm text-on-surface-variant">
          <Icon name="info" size="lg" className="shrink-0 text-secondary" />
          <span>
            Votre identifiant et votre clé secrète ont été générés lors de votre dépôt initial. Aucun mot de passe n&apos;étant stocké en
            clair sur nos serveurs, la perte de ces identifiants est définitive.
          </span>
        </div>
        <form className="flex flex-col gap-space-lg" onSubmit={dechiffrer}>
          <div className="flex flex-col gap-1">
            <label htmlFor="input-dossier-id" className="text-label-sm font-semibold text-on-surface">
              Identifiant unique du dossier (Ex: BA-2025-ALRT-XXXX)
            </label>
            <input
              id="input-dossier-id"
              className={`${CHAMP} uppercase`}
              placeholder={dossier.identifiant}
              required
              type="text"
              value={identifiant}
              onChange={(e) => setIdentifiant(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="input-cle-secrete" className="text-label-sm font-semibold text-on-surface">
              Clé secrète de déchiffrement
            </label>
            <input
              id="input-cle-secrete"
              className={CHAMP}
              placeholder="••••-••••-••••-••••"
              required
              type="password"
              autoComplete="off"
              value={cle}
              onChange={(e) => setCle(e.target.value)}
            />
          </div>
          <button
            className="flex w-full items-center justify-center gap-space-sm rounded-lg bg-primary py-3 text-label-md font-semibold text-on-primary shadow-md transition-all hover:bg-primary-container"
            type="submit"
          >
            <Icon name="lock_open" size="lg" />
            <span>Déchiffrer mon dossier &amp; Voir les échanges</span>
          </button>
        </form>
        {ouvert && (
          <div className="flex flex-col gap-space-lg border-t border-surface-container pt-space-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-secondary" />
                <span className="text-label-md font-bold text-on-surface">Dossier {dossier.identifiant}</span>
              </div>
              <span className="rounded bg-secondary-fixed px-space-sm py-1 text-caption font-semibold text-on-secondary-fixed">{dossier.statut}</span>
            </div>
            <ol className="relative flex flex-col gap-space-md border-l-2 border-secondary pl-6">
              {dossier.chronologie.map((ev) => (
                <li key={ev.horodatage} className="flex flex-col">
                  <span className="font-mono text-caption text-on-surface-variant">{ev.horodatage}</span>
                  <span className="text-label-sm font-semibold text-on-surface">{ev.titre}</span>
                  <p className="text-body-sm text-on-surface-variant">{ev.texte}</p>
                </li>
              ))}
            </ol>
            <div className="flex flex-col gap-space-sm rounded-lg bg-surface-container-low p-space-md">
              <div className="flex items-center justify-between">
                <span className="text-label-sm font-semibold text-primary">{dossier.message.auteur}</span>
                <span className="text-caption text-on-surface-variant">{dossier.message.date}</span>
              </div>
              <p className="rounded bg-surface-container-lowest p-space-sm text-body-sm text-on-surface">{dossier.message.texte}</p>
              {reponses.map((r, i) => (
                <p key={i} className="ml-space-2xl rounded bg-secondary-fixed/40 p-space-sm text-body-sm text-on-surface">
                  <span className="block text-caption font-semibold text-secondary">Vous (anonyme) — à l&apos;instant</span>
                  {r}
                </p>
              ))}
              <div className="mt-1 flex gap-2">
                <input
                  aria-label="Votre réponse"
                  className="h-9 w-full rounded bg-surface-container-lowest px-space-sm text-body-sm focus:ring-1 focus:ring-primary focus:outline-hidden"
                  placeholder="Répondre de manière chiffrée et anonyme..."
                  type="text"
                  value={reponse}
                  onChange={(e) => setReponse(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && envoyer()}
                />
                <button type="button" onClick={envoyer} className="rounded bg-primary px-space-md py-1 text-label-sm font-semibold text-on-primary">
                  Envoyer
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
