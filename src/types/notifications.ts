import type { EspaceSession } from "./profil";

/** Espace dont la barre du haut affiche des notifications. */
export type EspaceNotifications = "organisation" | EspaceSession;

export type TonNotification = "critique" | "alerte" | "info" | "succes";

export type Notification = {
  id: string;
  titre: string;
  description: string;
  /** Date relative affichée (ex. « Il y a 12 min »). */
  date: string;
  icone: string;
  ton: TonNotification;
  /** Route de l'objet concerné. */
  href: string;
  lue: boolean;
  categorie: string;
  /** Intitulé de l’objet concerné (affiché en titre de ligne quand il existe). */
  objet?: string;
  /** Référence de l’objet (ex. ACT-2026-0010). */
  reference?: string;
  /** Échéance (date ISO), formatée à l’affichage. */
  echeance?: string;
  /** Jours de retard sur l’échéance. */
  retardJours?: number;
  /** Groupe d’affichage au pluriel, en français (traduit à l’affichage) ; à défaut, le titre. */
  groupe?: string;
  /** Rang d’urgence du groupe : le plus petit en haut. */
  rang?: number;
};
