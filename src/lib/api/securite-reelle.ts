import "server-only";
import { connection } from "next/server";
import { api } from "@/lib/server/backend";
import { getIdentiteConnectee } from "./session";

/*
 * Sécurité de l’organisation (`/settings`, `/settings/mail`, `/audit-logs/verify`).
 * Lecture tolérante : ces réponses ne sont pas typées dans l’OpenAPI.
 */

type Brut = Record<string, unknown>;
const texte = (v: unknown) => (typeof v === "string" ? v : "");

export type MessagerieReelle = {
  configuree: boolean;
  active: boolean;
  /** Les courriels partent par le serveur de la plateforme. */
  plateforme: boolean;
  hote: string;
  port: number;
  securise: boolean;
  utilisateur: string;
  motDePasse: boolean;
  expediteur: string;
  nomExpediteur: string;
};

export type SecuriteReelle = {
  separationTaches: boolean;
  /** all : MFA pour tous ; admins : pour les seuls administrateurs. */
  politiqueMfa: "all" | "admins";
  messagerie: MessagerieReelle | null;
  /** `null` : journal non consultable avec vos droits. */
  integrite: { valide: boolean; entrees: number; rupture: number | null } | null;
  peutGerer: boolean;
  peutLireJournal: boolean;
  email: string;
};

export async function getSecuriteReelle(): Promise<SecuriteReelle> {
  await connection();
  const moi = await getIdentiteConnectee();
  const peutGerer = moi.permissions.includes("settings.manage");
  const peutLireJournal = moi.permissions.includes("audit-log.read");
  const [reglages, mail, verification] = await Promise.all([
    (api("GET /settings") as Promise<unknown>).catch(() => ({})) as Promise<Brut>,
    peutGerer ? ((api("GET /settings/mail") as Promise<unknown>).catch(() => null) as Promise<Brut | null>) : Promise.resolve(null),
    peutLireJournal ? ((api("GET /audit-logs/verify") as Promise<unknown>).catch(() => null) as Promise<Brut | null>) : Promise.resolve(null),
  ]);
  return {
    separationTaches: reglages.segregationOfDuties !== false,
    politiqueMfa: reglages.mfaPolicy === "admins" ? "admins" : "all",
    messagerie: mail
      ? {
          configuree: mail.configured === true,
          active: mail.enabled === true,
          plateforme: mail.usesPlatform !== false,
          hote: texte(mail.host),
          port: typeof mail.port === "number" ? mail.port : 587,
          securise: mail.secure === true,
          utilisateur: texte(mail.username),
          motDePasse: mail.hasPassword === true || mail.passwordSet === true,
          expediteur: texte(mail.fromAddress),
          nomExpediteur: texte(mail.fromName),
        }
      : null,
    integrite: verification
      ? {
          valide: verification.valid === true,
          entrees: typeof verification.count === "number" ? verification.count : 0,
          rupture: typeof verification.brokenAtSeq === "number" ? verification.brokenAtSeq : null,
        }
      : null,
    peutGerer,
    peutLireJournal,
    email: moi.email,
  };
}
