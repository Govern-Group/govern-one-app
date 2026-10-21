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
};
