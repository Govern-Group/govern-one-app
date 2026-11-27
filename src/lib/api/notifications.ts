import { cacheLife } from "next/cache";
import { notifications } from "@/mocks/data/notifications";
import { modeApi } from "@/lib/server/backend";
import type { EspaceNotifications } from "@/types/notifications";
import { getNotificationsReelles } from "./notifications-reelles";

/** Notifications du compte connecté d'un espace : déduites de l'API (espace organisation), sinon maquette. */
export async function getNotifications(espace: EspaceNotifications) {
  return modeApi() && espace === "organisation" ? getNotificationsReelles() : getNotificationsMaquette(espace);
}

/** Notifications de démonstration, des plus récentes aux plus anciennes. */
async function getNotificationsMaquette(espace: EspaceNotifications) {
  "use cache";
  cacheLife("minutes");
  return notifications[espace];
}
