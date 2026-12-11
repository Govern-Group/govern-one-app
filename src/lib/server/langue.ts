import "server-only";
import { cookies } from "next/headers";
import { COOKIE_LANGUE, estLangue, type Langue } from "@/i18n/langues";

const UN_AN = 60 * 60 * 24 * 365;

/** Mémorise la langue du compte (cookie lu par le proxy pour servir les pages dans cette langue). À appeler depuis une action serveur. */
export async function memoriserLangue(langue: unknown): Promise<Langue | null> {
  if (!estLangue(langue)) return null;
  (await cookies()).set(COOKIE_LANGUE, langue, { path: "/", maxAge: UN_AN, sameSite: "lax", secure: process.env.NODE_ENV === "production" });
  return langue;
}
