import type { Metadata } from "next";
import { Suspense } from "react";
import { PageBand, PageBody, PageMain } from "@/components/layout/page";
import { ToastButton } from "@/components/ui";
import { cn } from "@/lib/cn";
import { getCartographie, getReferentielsRisques, getRisquesCartographie } from "@/lib/api/risques";
import { FilAriane, OngletsRegistre } from "@/features/risques/commun";
import { CartographieInteractive } from "@/features/risques/cartographie-interactive";
import { AppetenceApi } from "@/features/risques/appetence-api";
import { getAppetenceReelle } from "@/lib/api/risques-appetence-reelle";
import { getReferentielsReels } from "@/lib/api/risques-reels";

export const metadata: Metadata = { title: "Risques — cartographie" };

const PILULE = "flex items-center gap-space-xs bg-surface-container-lowest px-space-md py-1.5 rounded-lg shadow-xs";

function Attente() {
  return (
    <div aria-busy="true" aria-label="Chargement de la cartographie" className="flex flex-col gap-space-xl p-space-xl">
      <div className="h-24 animate-pulse rounded-xl bg-surface-container" />
      <div className="h-96 animate-pulse rounded-xl bg-surface-container" />
    </div>
  );
}

export default function Page() {
  return (
    <PageMain>
      <Suspense fallback={<Attente />}>
        <Contenu />
      </Suspense>
    </PageMain>
  );
}

/** Données lues dans l’API (ou les maquettes) derrière Suspense. */
async function Contenu() {
  const [carto, risques, { onglets }] = await Promise.all([getCartographie(), getRisquesCartographie(), getReferentielsRisques()]);
  const api = carto.appetence !== undefined;
  // Mode API : appétit, dépassements et risques non couverts réels.
  const appetence = api ? await getAppetenceReelle((await getReferentielsReels()).entitesParId) : null;
  const k = carto.kpis;
  const filtres = [
    { icone: "calendar_today", iconeClassName: "text-outline", libelle: "Période:", valeur: carto.periode },
    { icone: "account_tree", iconeClassName: "text-secondary", libelle: "Périmètre:", valeur: carto.perimetre, tronque: true },
    { icone: "category", iconeClassName: "text-outline", libelle: "Catégorie:", valeur: carto.categorie },
  ];
  const c = carto.compteurs;
  const kpis: { titre: string; valeur: number | string; valeurClassName: string; note: string; noteClassName: string; icone: string; iconeClassName: string }[] = [
    {
      titre: "Risques Inhérents Critiques",
      valeur: k.inherentsCritiques,
      valeurClassName: "text-error",
      note: `sur ${k.total} totaux (${k.partCritiques})`,
      noteClassName: "text-on-surface-variant",
      icone: "warning",
      iconeClassName: "bg-error-container text-on-error-container",
    },
    {
      titre: "Risques Résiduels Critiques",
      valeur: k.residuelsCritiques,
      valeurClassName: "text-primary",
      note: `${k.attenuationCritiques} d'atténuation`,
      noteClassName: "text-secondary font-semibold",
      icone: "health_and_safety",
      iconeClassName: "bg-secondary-container text-on-secondary-container",
    },
  ];
  if (c) {
    kpis.push(
      {
        titre: "Risques non évalués",
        valeur: c.nonEvalues,
        valeurClassName: c.nonEvalues ? "text-error" : "text-secondary",
        note: c.brouillons ? `+ ${c.brouillons} brouillon(s) à activer` : "hors cartographie",
        noteClassName: "text-on-surface-variant",
        icone: "pending",
        iconeClassName: "bg-surface-container text-primary",
      },
      {
        titre: "Cotations à migrer",
        valeur: c.aMigrer,
        valeurClassName: c.aMigrer ? "text-error" : "text-secondary",
        note: "vers la méthode en vigueur",
        noteClassName: "text-on-surface-variant",
        icone: "sync_alt",
        iconeClassName: "bg-tertiary-fixed text-on-tertiary-fixed",
      },
    );
  } else {
    kpis.push(
      {
        titre: "Efficacité Globale des Contrôles",
        valeur: k.efficaciteControles,
        valeurClassName: "text-secondary",
        note: `${k.controlesEvalues} contrôles évalués`,
        noteClassName: "text-on-surface-variant",
        icone: "task_alt",
        iconeClassName: "bg-surface-container text-primary",
      },
      {
        titre: "Dépassements Seuil d'Appétence",
        valeur: k.depassements,
        valeurClassName: "text-error",
        note: "Nécessite arbitrage CA",
        noteClassName: "text-error font-semibold",
        icone: "emergency_home",
        iconeClassName: "bg-tertiary-fixed text-on-tertiary-fixed",
      },
    );
  }
  return (
    <>
      <div className="flex w-full flex-col">
        <PageBand className="bg-surface-container-lowest pt-space-md pb-space-sm">
          <div className="mb-space-xs flex items-center justify-between">
            <FilAriane courant="Cartographie & Heatmaps" iconeClassName="text-icon-2xs" />
            <div className="flex items-center gap-space-xs">
              <span className="h-2 w-2 rounded-full bg-secondary" />
              <span className="font-caption text-caption font-semibold tracking-wider text-secondary uppercase">{carto.referentiel}</span>
            </div>
          </div>
          <div className="flex flex-col justify-between gap-space-md py-space-xs lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <h1 className="font-headline-lg text-headline-lg font-bold tracking-tight text-primary">Cartographie Comparée des Risques (Inhérent vs Résiduel)</h1>
              <p className="mt-0.5 font-body-md text-body-md text-on-surface-variant">
                Évaluation matricielle 5×5 de l&apos;impact des dispositifs de contrôle permanent sur l&apos;atténuation des risques de l&apos;entité.
              </p>
            </div>
            {!api && (
              <div className="flex shrink-0 items-center gap-space-sm">
                <ToastButton
                  toast="Seuil d'appétence"
                  toastDescription={
                    api
                      ? `${carto.appetence?.libelle}. La saisie des seuils d’appétit arrive bientôt.`
                      : `Plafond actuel : score ${carto.seuilAppetence}. Toute modification requiert une délibération du Conseil d'Administration.`
                  }
                  toastTone="info"
                  className="flex h-9 items-center gap-space-xs rounded-lg bg-surface-container px-space-md font-label-sm text-label-sm font-semibold text-on-surface shadow-xs transition-colors hover:bg-surface-container-high"
                >
                  <span className="material-symbols-outlined text-icon-md text-secondary">tune</span>
                  <span>Ajuster le seuil d&apos;appétence du Conseil</span>
                </ToastButton>
                <ToastButton
                  toast="Export de la cartographie lancé"
                  toastDescription="Cartographies inhérente et résiduelle exportées (PDF scellé et XBRL)."
                  className="flex h-9 items-center gap-space-xs rounded-lg bg-primary-container px-space-md font-label-sm text-label-sm font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary"
                >
                  <span className="material-symbols-outlined text-icon-md">file_download</span>
                  <span>Exporter la cartographie (PDF / XBRL)</span>
                </ToastButton>
              </div>
            )}
          </div>
          <div className="mt-space-md">
            <OngletsRegistre onglets={onglets} actif="cartographie" />
          </div>
        </PageBand>
        <PageBand className="flex flex-wrap items-center justify-between gap-space-md bg-surface-container-low py-space-sm">
          <div className="flex flex-wrap items-center gap-space-md">
            {api
              ? filtres.map((f) => (
                  <div key={f.libelle} className={PILULE}>
                    <span className={cn("material-symbols-outlined text-icon-sm", f.iconeClassName)}>{f.icone}</span>
                    <span className="font-caption text-caption font-medium text-outline">{f.libelle}</span>
                    <span className={cn("font-label-sm text-label-sm font-semibold text-on-surface", f.tronque && "max-w-sidebar truncate")}>{f.valeur}</span>
                  </div>
                ))
              : filtres.map((f) => (
                  <ToastButton
                    key={f.libelle}
                    toast={api ? `Filtre ${f.libelle.replace(":", "").toLowerCase()}` : `${f.libelle.replace(":", "")} figé(e) pour la campagne T1 2025`}
                    toastDescription={api ? "Le filtrage par entité, processus et catégorie arrive bientôt." : "La cartographie consolidée est arrêtée à la date de clôture de la campagne de revue."}
                    toastTone="info"
                    className={PILULE}
                  >
                    <span className={cn("material-symbols-outlined text-icon-sm", f.iconeClassName)}>{f.icone}</span>
                    <span className="font-caption text-caption font-medium text-outline">{f.libelle}</span>
                    <span className={cn("font-label-sm text-label-sm font-semibold text-on-surface", f.tronque && "max-w-sidebar truncate")}>{f.valeur}</span>
                    <span className="material-symbols-outlined cursor-pointer text-icon-sm text-outline">arrow_drop_down</span>
                  </ToastButton>
                ))}
          </div>
          {carto.appetence ? (
            <div className="flex items-center gap-space-xs rounded-lg bg-surface-container-lowest px-space-md py-1.5 shadow-xs">
              <span className={cn("material-symbols-outlined text-icon-sm", carto.appetence.actif ? "text-secondary" : "text-outline")}>{carto.appetence.actif ? "lock" : "lock_open"}</span>
              <span className="font-label-sm text-label-sm font-semibold text-on-surface">{carto.appetence.libelle}</span>
            </div>
          ) : (
            <div className="flex items-center gap-space-md rounded-lg bg-surface-container-lowest px-space-md py-1.5 shadow-xs">
              <div className="flex items-center gap-space-xs">
                <div className="flex h-3.5 w-3.5 items-center justify-center rounded bg-error">
                  <span className="material-symbols-outlined text-icon-2xs text-on-error">lock</span>
                </div>
                <span className="font-label-sm text-label-sm font-semibold text-on-surface">Seuil d&apos;appétence du Conseil (CA) : Activé</span>
              </div>
              <span className="rounded bg-error-container px-2 py-0.5 font-caption text-caption font-bold text-on-error-container">Score max toléré = {carto.seuilAppetence}</span>
              <div className="h-2 w-2 animate-pulse rounded-full bg-secondary" />
            </div>
          )}
        </PageBand>
      </div>
      <PageBody>
        <div className="grid grid-cols-1 gap-space-xl md:grid-cols-4">
          {kpis.map((c) => (
            <div key={c.titre} className="flex items-center justify-between rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
              <div>
                <span className="font-caption text-caption font-semibold text-outline uppercase">{c.titre}</span>
                <div className="mt-1 flex items-baseline gap-space-xs">
                  <span className={cn("font-headline-lg text-headline-lg font-bold tracking-tight tabular", c.valeurClassName)}>{c.valeur}</span>
                  <span className={cn("font-caption text-caption", c.noteClassName)}>{c.note}</span>
                </div>
              </div>
              <div className={cn("flex h-10 w-10 items-center justify-center rounded-lg", c.iconeClassName)}>
                <span className="material-symbols-outlined text-icon-xl">{c.icone}</span>
              </div>
            </div>
          ))}
        </div>
        <CartographieInteractive carto={carto} risques={risques} />
        {appetence && <AppetenceApi a={appetence} />}
      </PageBody>
    </>
  );
}
