import "server-only";
import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { api } from "@/lib/server/backend";
import type { Notification } from "@/types/notifications";
import { getIdentiteConnectee } from "./session";
import { getLangueRequete, getTRequete } from "@/i18n/serveur";
import { LOCALES } from "@/i18n/langues";

/*
 * L’API n’a pas (encore) de centre de notifications : elles sont déduites de ce qui attend l’utilisateur
 *, actions à accepter, en retard ou à viser, rapports à valider, double authentification à activer.
 * Les identifiants sont stables : l’état « lu » est mémorisé par le navigateur.
 */

type Brut = Record<string, unknown>;
const texte = (v: unknown) => (typeof v === "string" ? v : "");
const liste = (v: unknown) => (Array.isArray(v) ? v : ((v as { items?: unknown[] } | null)?.items ?? [])) as Brut[];

/** Date relative (« Il y a 3 h », « Dans 2 j »). */
function relative(v: unknown, maintenant: number) {
  const d = new Date(texte(v)).getTime();
  if (Number.isNaN(d)) return "";
  const ecart = d - maintenant;
  const abs = Math.abs(ecart);
  const [n, u] = abs < 3_600_000 ? [Math.max(1, Math.round(abs / 60_000)), "min"] : abs < 86_400_000 ? [Math.round(abs / 3_600_000), "h"] : [Math.round(abs / 86_400_000), "j"];
  return ecart < 0 ? `Il y a ${n} ${u}` : `Dans ${n} ${u}`;
}

export async function getNotificationsReelles(): Promise<Notification[]> {
  const tr = await getTRequete();
  const locale = LOCALES[await getLangueRequete()];
  await connection(); // dates relatives : rendu à la requête
  const moi = await getIdentiteConnectee();
  if (!moi.reelle || !moi.email) return [];
  try {
    const peut = (p: string) => moi.permissions.includes(p);
    const [file, rapports, mfa, utilisateur] = await Promise.all([
      (api("GET /actions/me") as Promise<unknown>).catch(() => null) as Promise<Brut | null>,
      peut("reporting.validate") ? (api("GET /reports", { query: { status: "submitted" } }) as Promise<unknown>).then(liste).catch(() => [] as Brut[]) : Promise.resolve([] as Brut[]),
      (api("GET /users/me/mfa") as Promise<unknown>).catch(() => null) as Promise<Brut | null>,
      (api("GET /users/me") as Promise<unknown>).catch(() => null) as Promise<Brut | null>,
    ]);
    const maintenant = Date.now();
    const moiId = texte(utilisateur?.id);
    const notifications: Notification[] = [];
    const action = (a: Brut) => `${texte(a.reference)} · ${texte(a.title)}`;
    const objet = (a: Brut) => ({ reference: texte(a.reference) || undefined, objet: texte(a.title) || undefined });
    const echeance = (v: unknown) => {
      const d = new Date(texte(v));
      if (Number.isNaN(d.getTime())) return {};
      return { echeance: texte(v), retardJours: Math.max(0, Math.floor((maintenant - d.getTime()) / 86_400_000)) };
    };

    if (mfa && mfa.enabled === false) {
      const limite = new Date(texte(mfa.enrollBefore));
      const depasse = !Number.isNaN(limite.getTime()) && limite.getTime() < maintenant;
      notifications.push({
        id: "mfa-a-activer",
        description: Number.isNaN(limite.getTime()) ? "Obligatoire pour votre organisation." : tr("Obligatoire pour votre organisation, avant le {d}.", { d: limite.toLocaleDateString(locale) }),
        date: relative(mfa.enrollBefore, maintenant),
        icone: "gpp_maybe",
        ton: depasse ? "critique" : "alerte",
        href: "/profil#securite",
        lue: false,
        categorie: "Sécurité",
        titre: depasse ? "Double authentification : délai dépassé" : "Activez la double authentification",
        groupe: "Sécurité du compte",
        rang: 0,
      });
    }
    for (const a of liste(file?.toAccept)) {
      notifications.push({
        id: `action-accepter-${texte(a.id)}`,
        titre: "Action à accepter",
        description: action(a),
        ...objet(a),
        groupe: "Actions à accepter",
        rang: 3,
        date: relative(a.createdAt ?? a.updatedAt, maintenant),
        icone: "assignment_ind",
        ton: "info",
        href: "/actions",
        lue: false,
        categorie: "Actions",
      });
    }
    for (const a of liste(file?.overdue)) {
      notifications.push({
        id: `action-retard-${texte(a.id)}-${texte(a.dueDate)}`,
        titre: "Action en retard",
        description: `${action(a)} (échéance ${texte(a.dueDate).split("-").reverse().join("/")})`,
        ...objet(a),
        ...echeance(a.dueDate),
        groupe: "Actions en retard",
        rang: 1,
        date: relative(a.dueDate, maintenant),
        icone: "event_busy",
        ton: "critique",
        href: "/actions",
        lue: false,
        categorie: "Actions",
      });
    }
    for (const a of liste(file?.toValidate)) {
      notifications.push({
        id: `action-viser-${texte(a.id)}`,
        titre: "Clôture à viser",
        description: action(a),
        ...objet(a),
        groupe: "Clôtures à viser",
        rang: 2,
        date: relative(a.updatedAt, maintenant),
        icone: "fact_check",
        ton: "alerte",
        href: "/actions",
        lue: false,
        categorie: "Actions",
      });
    }
    for (const r of rapports.filter((x) => texte(x.authorId ?? x.createdBy) !== moiId)) {
      notifications.push({
        id: `rapport-valider-${texte(r.id ?? r._id)}`,
        titre: "Rapport à valider",
        description: `${texte(r.reference)} · ${texte(r.title)}`,
        reference: texte(r.reference) || undefined,
        objet: texte(r.title) || undefined,
        groupe: "Rapports à valider",
        rang: 4,
        date: relative(r.updatedAt, maintenant),
        icone: "summarize",
        ton: "alerte",
        href: "/rapports",
        lue: false,
        categorie: "Rapports",
      });
    }
    return notifications;
  } catch (e) {
    unstable_rethrow(e);
    return [];
  }
}
