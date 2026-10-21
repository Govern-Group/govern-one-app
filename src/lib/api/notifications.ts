import { cacheLife } from "next/cache";
import { notifications } from "@/mocks/data/notifications";
import type { EspaceNotifications } from "@/types/notifications";

/** Notifications du compte connecté d'un espace, des plus récentes aux plus anciennes. */
export async function getNotifications(espace: EspaceNotifications) {
  "use cache";
  cacheLife("minutes");
  return notifications[espace];
}
