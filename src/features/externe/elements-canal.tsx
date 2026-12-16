"use client";

import { useState, type ReactNode } from "react";
import { Button, Icon, Modal } from "@/components/ui";
import { cn } from "@/lib/cn";
import { LogoSymbole, LogoTexte } from "@/components/layout/logo";
import { useT } from "@/i18n/client";
import { SelecteurLangue } from "@/components/layout/selecteur-langue";

/** Catégories acceptées par l’API (`FileReportDto.category`), avec leur pictogramme. */
export const CATEGORIES_SIGNALEMENT = [
  { value: "fraud", label: "Fraude", icone: "payments" },
  { value: "corruption", label: "Corruption", icone: "handshake" },
  { value: "conflict-of-interest", label: "Conflit d’intérêts", icone: "balance" },
  { value: "harassment", label: "Harcèlement", icone: "front_hand" },
  { value: "discrimination", label: "Discrimination", icone: "diversity_3" },
  { value: "safety", label: "Santé et sécurité", icone: "health_and_safety" },
  { value: "other", label: "Autre", icone: "more_horiz" },
];

/** Étapes vues par la personne qui signale, et rang atteint selon le statut renvoyé par l’API. */
export const ETAPES_SUIVI = ["Reçu", "Recevable", "En enquête", "Clôturé"];
export function rangSuivi(statut: string) {
  if (["closed", "concluded", "inadmissible", "destroyed"].includes(statut)) return 3;
  if (["investigating", "investigation"].includes(statut)) return 2;
  if (["admissible", "qualified"].includes(statut)) return 1;
  return 0;
}

/** Libellé de section en petites capitales. */
export const Surtitre = ({ children, className }: { children: ReactNode; className?: string }) => (
  <span className={cn("block text-caption font-semibold tracking-wider text-outline uppercase", className)}>{children}</span>
);

/** Carte blanche du canal (bordure fine, coins arrondis). */
export const CARTE = "rounded-2xl border border-line bg-surface-container-lowest";

/* ------------------------------------------------------------------ En-tête et pied de page */

/** Page neutre ouverte par « Quitter vite » : remplace l’onglet sans laisser la page dans l’historique. */
const SORTIE = "https://www.google.com/";

export type VueCanal = "depot" | "suivi";

/** Fenêtre de confirmation du canal : l’action ne part qu’après « confirmer » (le bouton de confirmation reçoit le focus). */
export function ConfirmationCanal({
  ouvert,
  onAnnuler,
  onConfirmer,
  titre,
  texte,
  icone,
  confirmer,
  annuler = "Annuler",
}: {
  ouvert: boolean;
  onAnnuler: () => void;
  onConfirmer: () => void;
  titre: string;
  texte: string;
  icone: string;
  confirmer: string;
  annuler?: string;
}) {
  const t = useT();
  return (
    <Modal
      open={ouvert}
      onClose={onAnnuler}
      title={titre}
      className="max-w-md"
      footer={
        <>
          <Button type="button" variant="ghost" onClick={onAnnuler}>
            {t(annuler)}
          </Button>
          <Button type="button" variant="danger" icon={icone} onClick={onConfirmer} autoFocus>
            {t(confirmer)}
          </Button>
        </>
      }
    >
      <p className="text-body-md text-on-surface-variant">{t(texte)}</p>
    </Modal>
  );
}

/** Barre haute du canal : le canal d’abord, les deux démarches, puis chiffrement, langue et sortie rapide. Pas d’icône de compte. */
export function EnteteCanal({ vue, onVue }: { vue: VueCanal; onVue: (v: VueCanal) => void }) {
  const t = useT();
  const [sortie, setSortie] = useState(false);
  return (
    <header className="border-b border-line bg-surface-container-lowest">
      <div className="mx-auto flex min-h-17 max-w-content flex-wrap items-center gap-x-4 gap-y-3 px-5 py-3 lg:px-12">
        <span className="flex h-9.5 w-9.5 shrink-0 items-center justify-center rounded-xl bg-forest-tint text-primary-container">
          <Icon name="account_balance" size="lg" />
        </span>
        <div className="min-w-0 leading-tight">
          <p className="text-body-lg font-bold text-ink">{t("Canal d’alerte éthique")}</p>
          <p className="text-body-sm text-ink-muted">{t("Confidentiel · géré par la Déontologie")}</p>
        </div>
        <nav role="tablist" aria-label={t("Type de démarche")} className="order-last flex w-full gap-1 rounded-xl bg-surface-container-low p-1 lg:order-none lg:ms-9 lg:w-auto">
          {(
            [
              ["depot", "edit_note", "Faire un signalement"],
              ["suivi", "key", "Suivre mon signalement"],
            ] as const
          ).map(([v, icone, libelle]) => (
            <button
              key={v}
              type="button"
              role="tab"
              aria-selected={vue === v}
              onClick={() => onVue(v)}
              className={cn(
                "flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-compact font-semibold transition-colors lg:flex-none",
                vue === v ? "bg-surface-container-lowest text-primary-container shadow-xs" : "text-ink-muted hover:text-ink",
              )}
            >
              <Icon name={icone} size="sm" />
              {t(libelle)}
            </button>
          ))}
        </nav>
        <div className="ms-auto flex items-center gap-3.5 text-body-sm text-ink-muted">
          <span className="hidden items-center gap-1.5 sm:flex">
            <Icon name="lock" size="sm" className="text-forest-secondary" />
            {t("Connexion chiffrée")}
          </span>
          <span aria-hidden className="hidden h-5 w-px bg-line sm:block" />
          <SelecteurLangue />
          <button
            type="button"
            onClick={() => setSortie(true)}
            aria-haspopup="dialog"
            aria-describedby="aide-sortie"
            className="flex items-center gap-1.5 rounded-lg bg-danger-tint px-2.5 py-1.5 font-semibold text-danger transition-colors hover:bg-danger-line"
          >
            <Icon name="logout" size="sm" />
            {t("Quitter vite")}
          </button>
          <span id="aide-sortie" className="sr-only">
            {t("Ferme immédiatement cette page et ouvre un moteur de recherche.")}
          </span>
        </div>
      </div>
      <ConfirmationCanal
        ouvert={sortie}
        onAnnuler={() => setSortie(false)}
        onConfirmer={() => window.location.replace(SORTIE)}
        titre="Quitter la page ?"
        texte="Ce que vous avez saisi sera effacé et la page remplacée par un moteur de recherche. Rien n’est envoyé."
        icone="logout"
        confirmer="Quitter maintenant"
        annuler="Rester sur la page"
      />
    </header>
  );
}

/** Signature discrète en bas de page. */
export function PiedCanal() {
  const t = useT();
  return (
    <footer className="flex flex-wrap justify-center gap-x-1.5 px-5 py-4.5 text-center text-caption text-outline">
      <span className="inline-flex items-center gap-1.5">
        {t("Service fourni par")}
        <span className="inline-flex items-center gap-1 opacity-75">
          <LogoSymbole className="h-4" />
          <LogoTexte className="h-2.5" />
        </span>
      </span>
      <span>· {t("aucune adresse IP conservée")}</span>
    </footer>
  );
}

/* ------------------------------------------------------------------ Colonne de réassurance */

const ENGAGEMENTS = [
  { icone: "visibility_off", titre: "Vous pouvez rester anonyme", texte: "Ni nom, ni e-mail, ni adresse IP ne sont demandés ou conservés." },
  { icone: "shield_person", titre: "Vous êtes protégé", texte: "Toute mesure de représailles est interdite par la loi et la charte d’éthique." },
  { icone: "lock", titre: "Votre récit est chiffré", texte: "Seuls les référents désignés peuvent le lire." },
];

const DEROULE = [
  { titre: "Vous décrivez les faits", texte: "5 minutes environ" },
  { titre: "Vous recevez un code et un secret", texte: "À conserver : ils remplacent un compte" },
  { titre: "Accusé de réception", texte: "Sous 7 jours" },
  { titre: "Échanges avec le référent", texte: "Retour sur les suites sous 3 mois" },
];

/** Promesse, engagements et déroulé (`atteinte` = nombre d’étapes franchies). */
export function Reassurance({ atteinte }: { atteinte: number }) {
  const t = useT();
  return (
    <aside className="flex flex-col gap-5.5">
      <div>
        <Surtitre>{t("Canal confidentiel")}</Surtitre>
        <h1 className="mt-2 mb-2.5 text-headline-lg font-bold text-primary-container">{t("Signaler un manquement, en toute sécurité")}</h1>
        <p className="text-body-md text-ink-muted">
          {t("Fraude, corruption, harcèlement, danger pour la santé… Décrivez ce que vous avez constaté. Un référent déontologue, tenu au secret, traite votre signalement.")}
        </p>
      </div>
      <ul className={cn(CARTE, "divide-y divide-line px-4.5 py-1.5")}>
        {ENGAGEMENTS.map((e) => (
          <li key={e.titre} className="flex gap-3.25 py-3.5">
            <span className="flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-xl bg-forest-tint text-primary-container">
              <Icon name={e.icone} />
            </span>
            <span>
              <span className="block text-label-md text-ink">{t(e.titre)}</span>
              <span className="mt-0.5 block text-compact text-ink-muted">{t(e.texte)}</span>
            </span>
          </li>
        ))}
      </ul>
      <div>
        <Surtitre className="mb-3">{t("Comment ça se passe")}</Surtitre>
        <ol className="flex flex-col">
          {DEROULE.map((d, i) => {
            const fait = i < atteinte;
            const courant = i === atteinte;
            return (
              <li key={d.titre} className="relative flex gap-3 pb-4 last:pb-0">
                {i < DEROULE.length - 1 && <span aria-hidden className={cn("absolute top-6 bottom-0 left-2.75 w-0.5", fait ? "bg-forest-secondary" : "bg-line")} />}
                <span
                  className={cn(
                    "tabular flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-label-sm font-bold",
                    fait
                      ? "bg-forest-secondary text-on-primary"
                      : courant
                        ? "border-2 border-primary-container bg-surface-container-lowest text-primary-container"
                        : "bg-surface-container-low text-outline",
                  )}
                >
                  {fait ? <Icon name="check" size="xs" /> : i + 1}
                </span>
                <span className="pt-0.5">
                  <span className={cn("block text-compact font-semibold", fait || courant ? "text-ink" : "text-outline")}>{t(d.titre)}</span>
                  <span className="block text-body-sm text-outline">{t(d.texte)}</span>
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </aside>
  );
}

/** Barre de progression du dépôt : trois segments libellés. */
export function EtapesDepot({ actif }: { actif: number }) {
  const t = useT();
  return (
    <ol className="flex gap-2" aria-label={t("Étapes du signalement")}>
      {["Type de faits", "Votre récit", "Vous et l’envoi"].map((l, i) => (
        <li key={l} aria-current={i === actif ? "step" : undefined} className="flex flex-1 flex-col gap-1.75">
          <span className={cn("h-1 rounded-full", i <= actif ? "bg-primary-container" : "bg-line")} />
          <span className={cn("text-label-sm font-semibold", i === actif ? "text-primary-container" : i < actif ? "text-ink-muted" : "text-outline")}>
            {i + 1}. {t(l)}
          </span>
        </li>
      ))}
    </ol>
  );
}
