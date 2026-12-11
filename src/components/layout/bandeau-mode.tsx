import { connection } from "next/server";
import { api, modeApi } from "@/lib/server/backend";
import { CADRE } from "@/i18n/en/cadre";
import { LOCALES } from "@/i18n/langues";
import { getLangue, getT } from "@/i18n/serveur";

type Brut = Record<string, unknown>;
const texte = (v: unknown) => (typeof v === "string" ? v : "");

const MODES: Record<string, string> = {
  "read-only": "Plateforme en lecture seule",
  readonly: "Plateforme en lecture seule",
  maintenance: "Maintenance en cours",
  degraded: "Service dégradé",
  incident: "Incident en cours",
};

/** Bandeau du mode de la plateforme (`GET /status/mode`) : affiché seulement hors fonctionnement normal. */
export async function BandeauModePlateforme() {
  if (!modeApi()) return null;
  await connection();
  const r = (await (api("GET /status/mode", { authentifie: false }) as Promise<unknown>).catch(() => null)) as Brut | null;
  const mode = r?.readOnly === true ? "read-only" : texte(r?.mode ?? r?.status);
  if (!r || !mode || mode === "normal" || mode === "operational" || mode === "read-write") return null;
  const depuis = texte(r.since ?? r.from ?? r.startedAt);
  if (!r.reason && !r.message && r.cause) r.reason = r.cause;
  const [t, langue] = await Promise.all([getT(CADRE), getLangue()]);
  return (
    <div role="status" className="flex flex-wrap items-center gap-2 bg-warning-tint px-space-lg py-space-xs text-body-sm text-on-surface">
      <span className="material-symbols-outlined text-icon-md text-warning">campaign</span>
      <strong>{MODES[mode] ? t(MODES[mode]) : mode}</strong>
      {depuis && <span>{t("depuis le {date}", { date: new Date(depuis).toLocaleString(LOCALES[langue], { dateStyle: "short", timeStyle: "short" }) })}</span>}
      {texte(r.reason ?? r.message) && <span>· {texte(r.reason ?? r.message)}</span>}
    </div>
  );
}
