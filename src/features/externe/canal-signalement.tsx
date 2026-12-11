"use client";

import { useState, useSyncExternalStore, type ReactNode } from "react";
import { Icon } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { CanalSignalement } from "@/types/externe";
import { FormulaireSignalement } from "./formulaire-signalement";
import { RecepisseSignalement } from "./recepisse-signalement";
import { SuiviDossier } from "./suivi-dossier";
import { useT } from "@/i18n/client";

type Vue = "nouveau" | "suivi";

const ONGLETS: { vue: Vue; icone: string; libelle: string }[] = [
  { vue: "nouveau", icone: "add_moderator", libelle: "Nouveau signalement" },
  { vue: "suivi", icone: "key", libelle: "Consulter un dossier existant" },
];

const EVENEMENT_ANCRE = "externe:ancre";

/**
 * Ancre demandée par le dernier lien cliqué vers cette page. Le routeur met à jour l'URL de façon
 * asynchrone (sans « hashchange »), on lit donc la cible directement dans le lien.
 */
let ancreDemandee: string | null = null;

/** Abonnement aux changements d'ancre : URL, historique, onglets internes et liens du cadre. */
function abonnerAncre(notifier: () => void) {
  const depuisUrl = () => {
    ancreDemandee = null;
    notifier();
  };
  const surClic = (e: MouseEvent) => {
    const lien = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>("a[href]");
    if (!lien) return;
    const cible = new URL(lien.href, window.location.href);
    if (cible.origin !== window.location.origin || cible.pathname !== window.location.pathname) return;
    ancreDemandee = cible.hash;
    notifier();
  };
  window.addEventListener("hashchange", depuisUrl);
  window.addEventListener("popstate", depuisUrl);
  window.addEventListener(EVENEMENT_ANCRE, depuisUrl);
  document.addEventListener("click", surClic);
  return () => {
    window.removeEventListener("hashchange", depuisUrl);
    window.removeEventListener("popstate", depuisUrl);
    window.removeEventListener(EVENEMENT_ANCRE, depuisUrl);
    document.removeEventListener("click", surClic);
    ancreDemandee = null;
  };
}

/** « #suivi » ouvre l'espace de suivi ; toute autre ancre (ou aucune) affiche le dépôt. */
const lireVue = (): Vue => ((ancreDemandee ?? window.location.hash) === "#suivi" ? "suivi" : "nouveau");
const vueServeur = (): Vue => "nouveau";

type Props = {
  canal: CanalSignalement;
  /** Bandeau des garanties, affiché entre l'en-tête et la vue courante. */
  garanties: ReactNode;
  /** Colonne gauche de la vue « nouveau dépôt ». */
  session: ReactNode;
};

/** Canal de signalement : bascule « nouveau dépôt / suivi de dossier », formulaire et récépissé. */
export function CanalSignalementVues({ canal, garanties, session }: Props) {
  const t = useT();
  const vue = useSyncExternalStore(abonnerAncre, lireVue, vueServeur);
  const [recepisseOuvert, setRecepisseOuvert] = useState(false);
  /** Identifiants préremplis dans l'espace de suivi (depuis le récépissé). */
  const [acces, setAcces] = useState<{ identifiant: string; cle: string } | null>(null);

  const basculer = (v: Vue) => {
    const url = window.location.pathname + window.location.search + (v === "suivi" ? "#suivi" : "");
    window.history.replaceState(window.history.state, "", url);
    window.dispatchEvent(new Event(EVENEMENT_ANCRE));
  };

  const allerVersSuivi = () => {
    setRecepisseOuvert(false);
    setAcces({ identifiant: canal.dossierDemo.identifiant, cle: canal.dossierDemo.cleSecrete });
    basculer("suivi");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <section className="w-full">
        <div className="flex flex-col items-center justify-between gap-space-lg rounded-xl bg-surface-container-low p-space-xl shadow-xs lg:flex-row">
          <div className="flex w-full items-center gap-space-md lg:w-auto">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary shadow-xs">
              <Icon name="account_balance" size="lg" />
            </div>
            <div className="flex flex-col">
              <div className="flex flex-wrap items-center gap-space-xs">
                <span className="text-headline-sm text-on-surface">{canal.entite}</span>
                <span className="text-caption text-on-surface-variant">•</span>
                <span className="text-caption font-medium tracking-wide text-secondary uppercase">{canal.direction}</span>
              </div>
              <p className="text-body-sm text-on-surface-variant">{canal.protocole}</p>
            </div>
          </div>
          <div role="tablist" aria-label={t("Type de démarche")} className="inline-flex w-full justify-center rounded-lg bg-surface-container p-1 lg:w-auto">
            {ONGLETS.map((o) => {
              const actif = vue === o.vue;
              return (
                <button
                  key={o.vue}
                  type="button"
                  role="tab"
                  aria-selected={actif}
                  onClick={() => basculer(o.vue)}
                  className={cn(
                    "flex items-center gap-space-xs rounded-md px-space-lg py-2 text-label-md transition-all duration-200",
                    actif ? "bg-surface-container-lowest text-primary shadow-xs" : "text-on-surface-variant hover:text-on-surface",
                  )}
                >
                  <Icon name={o.icone} />
                  <span>{t(o.libelle)}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
      {garanties}
      {vue === "nouveau" ? (
        <div className="flex w-full flex-col gap-space-xl lg:grid lg:grid-cols-12">
          {session}
          <div className="flex flex-col gap-space-xl lg:col-span-8">
            <FormulaireSignalement canal={canal} onEmettre={() => setRecepisseOuvert(true)} />
          </div>
        </div>
      ) : (
        <SuiviDossier key={acces?.identifiant ?? "vide"} dossier={canal.dossierDemo} acces={acces} />
      )}
      <RecepisseSignalement open={recepisseOuvert} onClose={() => setRecepisseOuvert(false)} entite={canal.entite} dossier={canal.dossierDemo} onSuivi={allerVersSuivi} />
    </>
  );
}
