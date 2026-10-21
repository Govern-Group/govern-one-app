"use client";

import { useEffect, useId } from "react";
import { Icon, useToast } from "@/components/ui";
import type { DossierAlerte } from "@/types/externe";

type Props = {
  open: boolean;
  onClose: () => void;
  entite: string;
  dossier: DossierAlerte;
  onSuivi: () => void;
};

/**
 * Modale « Récépissé de dépôt d'alerte certifié » : identifiants de déchiffrement à conserver.
 * Variante locale de `Modal` (fond flouté, en-tête sans séparateur, bloc sombre des identifiants).
 */
export function RecepisseSignalement({ open, onClose, entite, dossier, onSuivi }: Props) {
  const toast = useToast();
  const titreId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  const copier = async (texte: string, libelle: string) => {
    try {
      await navigator.clipboard.writeText(texte);
      toast({ title: `${libelle} copié dans le presse-papier`, description: texte });
    } catch {
      toast({ title: "Copie impossible", description: "Sélectionnez puis copiez la valeur manuellement.", tone: "warning" });
    }
  };

  const identifiants = [
    { libelle: "Identifiant de dossier unique :", valeur: dossier.identifiant, couleur: "text-on-primary", titre: "Copier l'identifiant", nom: "Identifiant" },
    { libelle: "Clé secrète de déchiffrement :", valeur: dossier.cleSecrete, couleur: "text-secondary-fixed", titre: "Copier la clé", nom: "Clé secrète" },
  ];

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center overflow-y-auto bg-inverse-surface/60 p-space-md backdrop-blur-sm" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titreId}
        onClick={(e) => e.stopPropagation()}
        className="relative flex w-full max-w-2xl flex-col gap-space-xl rounded-2xl bg-surface-container-lowest p-space-2xl shadow-xl"
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-space-md">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-secondary-container text-secondary">
              <Icon name="lock_clock" size="3xl" />
            </div>
            <div className="flex flex-col">
              <span className="inline-flex items-center gap-1 text-label-sm font-semibold text-secondary uppercase">
                <span className="h-2 w-2 rounded-full bg-secondary" />
                Récépissé de dépôt d&apos;alerte certifié
              </span>
              <h3 id={titreId} className="text-headline-md text-primary">
                Votre signalement a été chiffré avec succès
              </h3>
            </div>
          </div>
          <button type="button" aria-label="Fermer" onClick={onClose} className="text-on-surface-variant hover:text-on-surface">
            <Icon name="close" size="2xl" />
          </button>
        </div>
        <p className="text-body-sm text-on-surface-variant">
          Le dossier a été séquestré sous le protocole <strong>AES-256-GCM</strong>. Il a été transmis de manière étanche au Déontologue en chef
          de {entite}.
        </p>
        <div className="relative flex flex-col gap-space-lg overflow-hidden rounded-xl bg-primary p-space-xl text-on-primary">
          <div className="flex items-center justify-between border-b border-primary-container pb-space-sm">
            <span className="text-caption tracking-wider text-primary-fixed-dim uppercase">Identifiants exclusifs de déchiffrement</span>
            <span className="inline-flex items-center gap-1 text-caption text-secondary-fixed">
              <Icon name="shield" size="xs" />
              Non stockés en clair
            </span>
          </div>
          {identifiants.map((i) => (
            <div key={i.nom} className="flex flex-col gap-1">
              <span className="text-caption text-primary-fixed-dim">{i.libelle}</span>
              <div className="flex items-center justify-between rounded-lg bg-primary-container/80 px-space-md py-2.5">
                <span className={`font-mono text-headline-sm font-bold tracking-wider ${i.couleur}`}>{i.valeur}</span>
                <button
                  type="button"
                  title={i.titre}
                  onClick={() => copier(i.valeur, i.nom)}
                  className="flex items-center gap-1 text-caption font-semibold text-primary-fixed hover:text-on-primary"
                >
                  <Icon name="content_copy" />
                  <span>Copier</span>
                </button>
              </div>
            </div>
          ))}
          <div className="flex items-start gap-space-sm rounded-lg bg-tertiary-container/40 p-space-md text-on-primary">
            <Icon name="warning" size="lg" className="mt-0.5 shrink-0 text-tertiary-fixed" />
            <p className="text-caption leading-snug text-primary-fixed-dim">
              <strong className="text-tertiary-fixed">ATTENTION :</strong> Notez précieusement ces identifiants ! Étant donné le chiffrement sans
              connaissance (Zero-Knowledge), ils ne pourront <u>JAMAIS</u> être récupérés par nos services en cas d&apos;oubli ou de perte.
            </p>
          </div>
        </div>
        <div className="flex flex-col items-center justify-between gap-space-md pt-space-xs sm:flex-row">
          <button
            type="button"
            onClick={() =>
              toast({
                title: "Récépissé scellé en cours de génération",
                description: "Génération et scellement du PDF chiffré RFC-3161 horodaté… Téléchargement initié.",
              })
            }
            className="flex w-full items-center justify-center gap-space-xs rounded-lg bg-surface-container-low px-space-lg py-2.5 text-label-md font-semibold text-on-surface shadow-xs hover:bg-surface-container sm:w-auto"
          >
            <Icon name="picture_as_pdf" />
            <span>Télécharger mon récépissé scellé horodaté (PDF)</span>
          </button>
          <button
            type="button"
            onClick={onSuivi}
            className="flex w-full items-center justify-center gap-space-xs rounded-lg bg-primary px-space-xl py-2.5 text-label-md font-semibold text-on-primary shadow-xs hover:bg-primary-container sm:w-auto"
          >
            <span>Accéder à l&apos;espace de suivi</span>
            <Icon name="arrow_forward" />
          </button>
        </div>
      </div>
    </div>
  );
}
