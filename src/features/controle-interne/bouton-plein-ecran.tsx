"use client";

import { useToast } from "@/components/ui";

/** Affiche la matrice (#matrice-rcm) en plein écran via l'API Fullscreen du navigateur. */
export function BoutonPleinEcran({ className }: { className: string }) {
  const toast = useToast();
  function basculer() {
    const cible = document.getElementById("matrice-rcm");
    if (!cible?.requestFullscreen) {
      toast({ title: "Plein écran indisponible", description: "Votre navigateur ne permet pas l'affichage plein écran.", tone: "warning" });
      return;
    }
    cible.requestFullscreen().catch(() => toast({ title: "Plein écran refusé par le navigateur", tone: "warning" }));
  }
  return (
    <button type="button" onClick={basculer} className={className}>
      <span className="material-symbols-outlined text-icon-md">fullscreen</span>
      <span>Matrice en plein écran</span>
    </button>
  );
}
