import type { Metadata } from "next";
import { Suspense } from "react";
import { PageBand, PageBody, PageMain } from "@/components/layout/page";
import { ToastButton } from "@/components/ui";
import { cn } from "@/lib/cn";
import { getCartographie, getReferentielsRisques, getRisquesCartographie } from "@/lib/api/risques";
import { modeApi } from "@/lib/server/backend";
import { FilAriane, OngletsRegistre } from "@/features/risques/commun";
import { CartographieInteractive } from "@/features/risques/cartographie-interactive";
import { AppetenceApi, AppetenceMaquette, EffetControles } from "@/features/risques/appetence-api";
import { VoirCompteur } from "@/features/risques/cartographie-api";
import { getAppetenceReelle } from "@/lib/api/risques-appetence-reelle";
import { getReferentielsReels } from "@/lib/api/risques-reels";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Risques · cartographie") };
}

const BOUTON_SECONDAIRE =
  "flex h-10 items-center gap-1.5 rounded-lg border border-line bg-surface-container-lowest px-space-md text-label-sm font-medium text-on-surface transition-colors hover:bg-surface-container-low";
const BOUTON_PRINCIPAL = "flex h-10 items-center gap-1.5 rounded-lg bg-primary-container px-space-md text-label-sm font-semibold text-on-primary transition-colors hover:bg-primary";
const FILTRE = "flex h-9 items-center gap-1.5 rounded-lg border border-line bg-surface-container-lowest px-space-sm text-body-sm text-on-surface";
const PUCE = "inline-flex h-9 items-center gap-1.5 rounded-lg px-space-sm text-label-sm font-semibold";

async function Attente() {
  const t = await getT();
  return (
    <div aria-busy="true" aria-label={t("Chargement de la cartographie")} className="flex flex-col gap-space-xl">
      <div className="h-10 w-2/3 animate-pulse rounded-lg bg-surface-container" />
      <div className="h-24 animate-pulse rounded-xl bg-surface-container" />
      <div className="h-96 animate-pulse rounded-xl bg-surface-container" />
    </div>
  );
}

export default async function Page() {
  const t = await getT();
  return (
    <PageMain>
      <PageBand className="border-b border-line bg-surface-container-lowest py-space-xl lg:px-space-3xl">
        <div className="flex flex-wrap items-end justify-between gap-space-lg">
          <div className="max-w-4xl min-w-0 flex-1 basis-96 space-y-space-xs">
            <FilAriane courant={t("Cartographie")} />
            <h1 className="text-headline-lg font-bold tracking-tight text-forest-darker">{t("Cartographie des risques")}</h1>
            <p className="text-body-md text-on-surface-variant">{t("Position des risques sur la matrice probabilité × impact, avant et après contrôles.")}</p>
          </div>
          {!modeApi() && (
            <div className="flex shrink-0 flex-wrap items-center gap-space-sm">
              <ToastButton
                toast={t("Seuil d'appétence")}
                toastDescription={t("Toute modification du seuil d’appétence requiert une délibération du Conseil d'Administration.")}
                toastTone="info"
                className={BOUTON_SECONDAIRE}
              >
                <span className="material-symbols-outlined text-icon-md">tune</span>
                <span>{t("Seuils d’appétit")}</span>
              </ToastButton>
              <ToastButton toast={t("Export de la cartographie lancé")} toastDescription={t("Cartographies inhérente et résiduelle exportées (PDF scellé et XBRL).")} className={BOUTON_PRINCIPAL}>
                <span className="material-symbols-outlined text-icon-md">download</span>
                <span>{t("Exporter")}</span>
              </ToastButton>
            </div>
          )}
        </div>
      </PageBand>
      <PageBody className="lg:px-space-3xl">
        <Suspense fallback={<Attente />}>
          <Contenu />
        </Suspense>
      </PageBody>
    </PageMain>
  );
}

type Statistique = {
  titre: string;
  valeur: number | string;
  ton: "danger" | "alerte" | "neutre";
  detail: string;
  note?: string;
  icone: string;
  icone_: string;
  voir?: { bucket: "unassessed" | "to-migrate" | "drafts"; titre: string; nombre: number }[];
};

/** Données lues dans l’API (ou les maquettes) derrière Suspense. */
async function Contenu() {
  const t = await getT();
  const [carto, risques, { onglets }] = await Promise.all([getCartographie(), getRisquesCartographie(), getReferentielsRisques()]);
  const api = carto.appetence !== undefined;
  // Mode API : appétit, dépassements et risques non couverts réels.
  const appetence = api ? await getAppetenceReelle((await getReferentielsReels()).entitesParId) : null;
  const k = carto.kpis;
  const c = carto.compteurs;
  const stats: Statistique[] = [
    {
      titre: t("Inhérents critiques"),
      valeur: k.inherentsCritiques,
      ton: k.inherentsCritiques ? "danger" : "neutre",
      detail: t("sur {total} risques ({part})", { total: k.total, part: k.partCritiques }),
      note: t("Avant contrôles"),
      icone: "warning",
      icone_: "bg-danger-tint text-danger",
    },
    {
      titre: t("Résiduels critiques"),
      valeur: k.residuelsCritiques,
      ton: k.residuelsCritiques ? "danger" : "neutre",
      detail: t("après contrôles"),
      note: carto.attenuationBrute !== "–" ? t("Atténuation globale {v}", { v: carto.attenuationBrute }) : undefined,
      icone: "health_and_safety",
      icone_: "bg-forest-tint text-forest",
    },
    c
      ? {
          titre: t("Risques non évalués"),
          valeur: c.nonEvalues,
          ton: c.nonEvalues ? "alerte" : "neutre",
          detail: c.brouillons ? t("+ {n} brouillon(s) à activer", { n: c.brouillons }) : t("hors cartographie"),
          icone: "pending",
          icone_: "bg-warning-tint text-warning",
          voir: [
            { bucket: "unassessed", titre: t("Risques non évalués"), nombre: c.nonEvalues },
            { bucket: "drafts", titre: t("Risques en brouillon"), nombre: c.brouillons },
          ],
        }
      : {
          titre: t("Efficacité des contrôles"),
          valeur: k.efficaciteControles,
          ton: "neutre",
          detail: t("{n} contrôles évalués", { n: k.controlesEvalues }),
          icone: "task_alt",
          icone_: "bg-forest-tint text-forest",
        },
    c
      ? {
          titre: t("Cotations à migrer"),
          valeur: c.aMigrer,
          ton: c.aMigrer ? "alerte" : "neutre",
          detail: t("vers la méthode en vigueur"),
          note: c.aMigrer ? undefined : t("Tout est à jour"),
          icone: "sync_alt",
          icone_: "bg-surface-container-low text-on-surface-variant",
          voir: [{ bucket: "to-migrate", titre: t("Cotations à migrer"), nombre: c.aMigrer }],
        }
      : {
          titre: t("Dépassements d’appétence"),
          valeur: k.depassements,
          ton: k.depassements ? "danger" : "neutre",
          detail: t("Nécessite arbitrage CA"),
          icone: "emergency_home",
          icone_: "bg-danger-tint text-danger",
        },
  ];
  const filtres = [
    { icone: "account_tree", libelle: t("Périmètre"), valeur: carto.perimetre },
    { icone: "category", libelle: t("Catégorie"), valeur: carto.categorie },
    { icone: "schedule", libelle: t("Date"), valeur: carto.periode },
  ];
  const appetitActif = carto.appetence ? carto.appetence.actif : true;

  return (
    <>
      <OngletsRegistre onglets={onglets} actif="cartographie" />

      <div className="flex flex-wrap items-center justify-between gap-space-sm">
        <div className="flex flex-wrap items-center gap-space-sm">
          {filtres.map((f) =>
            api ? (
              <span key={f.libelle} className={FILTRE}>
                <span className="material-symbols-outlined text-icon-sm text-outline">{f.icone}</span>
                <span className="text-on-surface-variant">{f.libelle}</span>
                <span className="max-w-sidebar truncate font-semibold">{t(f.valeur)}</span>
              </span>
            ) : (
              <ToastButton
                key={f.libelle}
                toast={t("{v1} figé(e) pour la campagne T1 2025", { v1: f.libelle })}
                toastDescription={t("La cartographie consolidée est arrêtée à la date de clôture de la campagne de revue.")}
                toastTone="info"
                className={FILTRE}
              >
                <span className="material-symbols-outlined text-icon-sm text-outline">{f.icone}</span>
                <span className="text-on-surface-variant">{f.libelle}</span>
                <span className="max-w-sidebar truncate font-semibold">{t(f.valeur)}</span>
                <span className="material-symbols-outlined text-icon-md text-outline">expand_more</span>
              </ToastButton>
            ),
          )}
        </div>
        <div className="flex flex-wrap items-center gap-space-sm">
          <span className={cn(PUCE, appetitActif ? "bg-success-tint text-success" : "bg-surface-container-low text-on-surface-variant")}>
            <span className="material-symbols-outlined text-icon-sm">{appetitActif ? "lock" : "lock_open"}</span>
            {carto.appetence ? (carto.appetence.actif ? t(carto.appetence.libelle) : t("Aucun seuil d’appétit défini")) : t("Score max toléré par le Conseil : {s}", { s: carto.seuilAppetence })}
          </span>
        </div>
      </div>

      <section aria-label={t("Synthèse de la cartographie")} className="grid grid-cols-2 overflow-hidden rounded-xl border border-line bg-surface-container-lowest shadow-hairline xl:grid-cols-4">
        {stats.map((s, n) => (
          <div key={s.titre} className={cn("relative flex flex-col gap-1 border-line p-space-lg", n > 0 && "xl:border-l", n % 2 === 1 && "border-l", n >= 2 && "border-t xl:border-t-0")}>
            <span className={cn("absolute top-space-lg right-space-lg flex h-9 w-9 items-center justify-center rounded-lg", s.icone_)}>
              <span className="material-symbols-outlined text-icon-md">{s.icone}</span>
            </span>
            <p className="pr-12 text-caption font-semibold tracking-wider text-on-surface-variant uppercase">{s.titre}</p>
            <div className="flex flex-wrap items-baseline gap-x-space-sm">
              <span className={cn("text-headline-lg leading-tight font-bold tabular", s.ton === "danger" ? "text-danger" : s.ton === "alerte" ? "text-warning" : "text-forest-darker")}>
                {s.valeur}
              </span>
              <span className="text-caption text-on-surface-variant tabular">{s.detail}</span>
            </div>
            {s.note && <p className="text-caption text-on-surface-variant tabular">{s.note}</p>}
            {s.voir?.map((v) => (
              <VoirCompteur key={v.bucket} bucket={v.bucket} titre={v.titre} nombre={v.nombre} />
            ))}
          </div>
        ))}
      </section>

      <CartographieInteractive carto={carto} risques={risques} />

      <div className="grid grid-cols-1 gap-space-xl xl:grid-cols-[1.2fr_1fr]">
        <EffetControles inherent={carto.inherent.repartition} residuel={carto.residuel.repartition} />
        {appetence ? <AppetenceApi a={appetence} /> : <AppetenceMaquette seuil={carto.seuilAppetence} depassements={k.depassements} />}
      </div>
    </>
  );
}
