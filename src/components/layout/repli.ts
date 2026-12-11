/**
 * Classes réagissant au repli de la barre latérale (voir `CadreRepliable`).
 * Écrites en entier pour être détectées par Tailwind.
 */
export const REPLI = {
  /** Élément masqué quand la barre est repliée (libellés, titres de section, encarts). */
  masque: "group-data-[replie=true]/cadre:hidden",
  /** Élément affiché seulement quand la barre est repliée. */
  visibleSiReplie: "hidden group-data-[replie=true]/cadre:flex",
  /** Ligne icône + libellé recentrée sur l'icône quand la barre est repliée. */
  centre: "group-data-[replie=true]/cadre:justify-center group-data-[replie=true]/cadre:px-0",
  /** Barre latérale : largeur pilotée par le cadre. */
  barre: "w-(--largeur-barre) overflow-x-hidden transition-[width] duration-200",
  /** Contenu décalé de la largeur de la barre. */
  contenu: "pl-(--largeur-barre) transition-[padding] duration-200",
  /** Barre du haut fixe alignée sur le bord de la barre latérale. */
  barreDuHaut: "left-(--largeur-barre) transition-[left] duration-200",
  /** Barre flottante (espace organisation) : détachée du bord de space-md. */
  contenuFlottant: "pl-[calc(var(--largeur-barre)+var(--spacing-space-md))] transition-[padding] duration-200",
  /** Barre du haut en capsule : un écart space-md après la barre latérale (elle-même à space-md du bord). */
  barreDuHautFlottante: "left-[calc(var(--largeur-barre)+2*var(--spacing-space-md))] transition-[left] duration-200",
} as const;
