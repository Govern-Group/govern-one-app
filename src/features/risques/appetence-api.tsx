import Link from "next/link";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { AppetenceReelle } from "@/lib/api/risques-appetence-reelle";
import type { RepartitionCarte } from "@/types/risques";
import { TraiterDepassement } from "./cartographie-api";
import { getT } from "@/i18n/serveur";

const CARTE = "flex flex-col gap-space-md rounded-xl border border-line bg-surface-container-lowest p-space-xl shadow-hairline";

function EnTete({ titre, sous, badge }: { titre: string; sous: string; badge?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-space-sm">
      <div>
        <h2 className="text-headline-sm font-semibold text-forest-darker">{titre}</h2>
        <p className="mt-0.5 text-caption text-on-surface-variant">{sous}</p>
      </div>
      {badge}
    </div>
  );
}

/** Ligne d'alerte : pastille, intitulé, détail et nombre ; contenu dépliable sous la ligne. */
function Alerte({ icone, titre, detail, nombre, children }: { icone: string; titre: string; detail: string; nombre: number; children?: ReactNode }) {
  return (
    <div className="border-t border-line pt-space-md">
      <div className="flex items-center gap-space-md">
        <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg", nombre ? "bg-danger-tint text-danger" : "bg-success-tint text-success")}>
          <span className="material-symbols-outlined text-icon-md">{icone}</span>
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-label-md font-semibold text-on-surface">{titre}</p>
          <p className="text-caption text-on-surface-variant">{detail}</p>
        </div>
        <span className={cn("text-headline-sm font-bold tabular", nombre ? "text-danger" : "text-forest-darker")}>{nombre}</span>
      </div>
      {children}
    </div>
  );
}

const NIVEAUX: { cle: keyof RepartitionCarte; libelle: string; barre: string; grave: boolean }[] = [
  { cle: "critique", libelle: "Critique", barre: "bg-risk-critique", grave: true },
  { cle: "eleve", libelle: "Élevé", barre: "bg-risk-eleve", grave: true },
  { cle: "modere", libelle: "Modéré", barre: "bg-risk-modere", grave: false },
  { cle: "faible", libelle: "Faible", barre: "bg-risk-faible", grave: false },
];

function Barre({ valeur, total, classe }: { valeur: number; total: number; classe: string }) {
  return (
    <div className="flex items-center gap-space-sm">
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-container-low">
        <div className={cn("h-full rounded-full", classe)} style={{ width: `${(valeur / total) * 100}%` }} />
      </div>
      <span className="w-6 text-right text-body-sm tabular">{valeur}</span>
    </div>
  );
}

/** Effet des contrôles : effectifs par niveau avant et après contrôles, et écart (chaque risque compté une fois). */
export async function EffetControles({ inherent, residuel }: { inherent: RepartitionCarte; residuel: RepartitionCarte }) {
  const t = await getT();
  const total = Math.max(1, ...NIVEAUX.map((n) => Math.max(inherent[n.cle], residuel[n.cle])));
  return (
    <section aria-labelledby="titre-effet" className={CARTE}>
      <div id="titre-effet">
        <EnTete titre={t("Effet des contrôles par niveau")} sous={t("Nombre de risques à chaque niveau, avant et après contrôles. Chaque risque est compté une fois.")} />
      </div>
      <div className="grid grid-cols-[6rem_1fr_1fr_3.5rem] items-center gap-x-space-md gap-y-space-sm">
        <span />
        <span className="text-caption text-on-surface-variant">{t("Inhérent")}</span>
        <span className="text-caption text-on-surface-variant">{t("Résiduel")}</span>
        <span className="text-right text-caption text-on-surface-variant">{t("Écart")}</span>
        {NIVEAUX.map((n) => {
          const ecart = residuel[n.cle] - inherent[n.cle];
          const favorable = ecart !== 0 && n.grave === ecart < 0;
          return (
            <div key={n.cle} className="contents">
              <span className="flex items-center gap-1.5 text-body-sm text-on-surface">
                <span className={cn("h-2.5 w-2.5 rounded-sm", n.barre)} />
                {t(n.libelle)}
              </span>
              <Barre valeur={inherent[n.cle]} total={total} classe="bg-outline-variant" />
              <Barre valeur={residuel[n.cle]} total={total} classe={n.barre} />
              <span
                className={cn(
                  "justify-self-end rounded-full px-2 py-0.5 text-caption font-semibold tabular",
                  ecart === 0 ? "bg-surface-container-low text-outline" : favorable ? "bg-success-tint text-success" : "bg-warning-tint text-warning",
                )}
              >
                {ecart === 0 ? "=" : ecart > 0 ? `+${ecart}` : `−${-ecart}`}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/** Appétit au risque par catégorie, dépassements et risques critiques sans contrôle (API réelle). */
export async function AppetenceApi({ a }: { a: AppetenceReelle }) {
  const t = await getT();
  const avecSeuil = a.categories.filter((c) => c.seuil);
  return (
    <section aria-labelledby="titre-appetit" className={CARTE}>
      <div id="titre-appetit">
        <EnTete
          titre={t("Appétit au risque")}
          sous={t("Seuils fixés par catégorie dans le jeu de paramètres « Appétit au risque ».")}
          badge={
            <Badge tone={a.couvertes ? "success" : "muted"} size="xs">
              {t("{c} / {total} catégories", { c: a.couvertes, total: a.total })}
              {a.version ? t(" • version {version}", { version: a.version }) : ""}
            </Badge>
          }
        />
      </div>
      {a.couvertes === 0 ? (
        <div className="flex flex-wrap items-center gap-space-sm rounded-lg border border-warning-line bg-warning-tint p-space-md">
          <span className="material-symbols-outlined text-icon-md text-warning">info</span>
          <p className="min-w-0 flex-1 text-body-sm text-on-surface">{t("Sans seuil, les dépassements ne peuvent pas être détectés.")}</p>
          <Link href="/administration/securite" className="inline-flex items-center gap-0.5 text-label-sm font-semibold text-warning hover:underline">
            {t("Voir les jeux de paramètres")}
            <span className="material-symbols-outlined text-icon-sm">arrow_forward</span>
          </Link>
        </div>
      ) : (
        <ul className="flex flex-col divide-y divide-line">
          {avecSeuil.map((c) => (
            <li key={c.code} className="flex items-center justify-between gap-space-md py-1.5 text-body-sm">
              <span className="min-w-0 truncate text-on-surface" title={c.enonce || undefined}>
                {t(c.libelle)}
              </span>
              <Badge size="xs">{c.seuil}</Badge>
            </li>
          ))}
        </ul>
      )}
      <Alerte
        icone="emergency_home"
        titre={t("Dépassements d’appétit")}
        detail={a.depassements.length ? t("Risques au-delà du seuil de leur catégorie") : t("Aucun dépassement sur votre périmètre.")}
        nombre={a.depassements.length}
      >
        {a.depassements.length > 0 && (
          <ul className="mt-space-sm flex flex-col gap-1.5">
            {a.depassements.map((d) => (
              <li key={d.id} className="flex flex-wrap items-center gap-x-space-sm gap-y-1 rounded-lg bg-surface-container-low px-space-sm py-1.5">
                <Link href={`/risques/${d.risqueId}`} className="min-w-0 flex-1 text-body-sm hover:underline">
                  <span className="mr-1.5 font-mono text-label-sm font-semibold">{d.reference}</span>
                  {t(d.titre)}
                  <span className="ml-1.5 text-caption text-on-surface-variant">
                    {t("Résiduel {niveau}", { niveau: d.niveau })}
                    {d.seuil && t(" > seuil {seuil}", { seuil: d.seuil })}
                    {d.depuis && t(" • depuis le {depuis}", { depuis: d.depuis })}
                    {d.traitement && ` • ${d.traitement}`}
                  </span>
                </Link>
                <Badge tone={d.etat === "Ouvert" ? "danger-soft" : "muted"} size="xs">
                  {d.etat}
                </Badge>
                {d.etat === "Ouvert" && !d.traitement && d.risqueId && <TraiterDepassement riskId={d.risqueId} breachId={d.id} />}
              </li>
            ))}
          </ul>
        )}
      </Alerte>
      <Alerte
        icone="shield_question"
        titre={t("Risques critiques sans contrôle")}
        detail={a.nonCouverts.length ? t("Critiques à l’inhérent, sans contrôle lié") : t("Aucun risque à l’inhérent Critique sans contrôle lié.")}
        nombre={a.nonCouverts.length}
      >
        {a.nonCouverts.length > 0 && (
          <ul className="mt-space-sm flex flex-col gap-1">
            {a.nonCouverts.map((r) => (
              <li key={r.id}>
                <Link href={`/risques/${r.id}`} className="flex items-center gap-2 text-body-sm text-on-surface hover:underline">
                  <span className="font-mono font-semibold">{r.reference}</span>
                  <span className="truncate">{t(r.titre)}</span>
                  {r.entite && <span className="text-caption text-outline">{r.entite}</span>}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Alerte>
    </section>
  );
}

/** Appétence du Conseil (maquettes) : seuil de score et dépassements. */
export async function AppetenceMaquette({ seuil, depassements }: { seuil: number; depassements: number }) {
  const t = await getT();
  return (
    <section aria-labelledby="titre-appetit" className={CARTE}>
      <div id="titre-appetit">
        <EnTete
          titre={t("Appétit au risque")}
          sous={t("Seuil fixé par le Conseil d'Administration.")}
          badge={
            <Badge tone="success" size="xs">
              {t("Score max toléré = {seuilAppetence}", { seuilAppetence: seuil })}
            </Badge>
          }
        />
      </div>
      <Alerte icone="emergency_home" titre={t("Dépassements d’appétit")} detail={depassements ? t("Nécessite arbitrage CA") : t("Aucun dépassement sur votre périmètre.")} nombre={depassements} />
    </section>
  );
}
