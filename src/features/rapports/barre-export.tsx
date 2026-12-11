"use client";

import { Icon } from "@/components/ui";
import { Recap, useConfirmation } from "@/features/commun/confirmation";
import type { FormatExport } from "@/types/rapports";
import { useT } from "@/i18n/client";

/** Export du rapport dans un format (après confirmation) et planification guidée d'un envoi récurrent. */
export function BarreExport({ formats }: { formats: FormatExport[] }) {
  const t = useT();
  const { confirmer, fenetre } = useConfirmation();
  return (
    <div className="flex flex-wrap items-center gap-space-xs">
      <div
        className="inline-flex rounded-lg bg-surface-container-low p-0.5 shadow-xs"
        role="group"
        aria-label={t("Exporter le rapport")}
      >
        {formats.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() =>
              confirmer({
                titre: "Exporter le rapport",
                description:
                  "Le document est horodaté ; l’export est tracé dans le journal des exports.",
                icone: f.icone,
                envoi: "Exporter",
                toast: t("Export {format} lancé", { format: t(f.libelle) }),
                detail:
                  "Le document horodaté sera disponible dans le journal des exports.",
                recapitulatif: (
                  <Recap
                    lignes={[
                      ["Rapport", "Synthèse prudentielle multi-entités"],
                      ["Format", f.libelle],
                    ]}
                  />
                ),
              })
            }
            className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-label-sm font-medium text-on-surface-variant transition-all hover:bg-surface-container hover:text-on-surface"
          >
            <Icon name={f.icone} size="sm" className="text-outline" />
            <span>{t(f.libelle)}</span>
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={() =>
          confirmer({
            titre: "Planifier un envoi récurrent",
            description:
              "Le rapport est généré, scellé et envoyé automatiquement selon la fréquence choisie.",
            icone: "schedule_send",
            envoi: "Planifier",
            toast: "Envoi récurrent planifié",
            detail: "Il apparaît dans l’onglet Envois planifiés.",
            etapes: [
              {
                id: "frequence",
                label: "Fréquence",
                champs: [
                  {
                    nom: "frequence",
                    label: "Fréquence",
                    type: "choix",
                    requis: true,
                    defaut: "mensuel",
                    options: [
                      { value: "hebdo", label: "Chaque semaine" },
                      { value: "mensuel", label: "Chaque mois" },
                      { value: "trimestriel", label: "Chaque trimestre" },
                    ],
                  },
                  {
                    nom: "heure",
                    label: "Heure d’envoi",
                    type: "texte",
                    defaut: "08:00",
                    demi: true,
                  },
                  {
                    nom: "debut",
                    label: "Premier envoi",
                    type: "date",
                    requis: true,
                    demi: true,
                  },
                ],
              },
              {
                id: "destinataires",
                label: "Destinataires",
                champs: [
                  {
                    nom: "destinataires",
                    label: "Destinataires",
                    type: "zone",
                    requis: true,
                    aide: "Une adresse électronique par ligne.",
                  },
                ],
              },
              {
                id: "format",
                label: "Format",
                champs: [
                  {
                    nom: "format",
                    label: "Format",
                    type: "cartes",
                    requis: true,
                    defaut: formats[0]?.id,
                    options: formats.map((f) => ({
                      value: f.id,
                      label: f.libelle,
                      icone: f.icone,
                    })),
                  },
                ],
              },
            ],
          })
        }
        className="flex items-center gap-2 rounded-lg bg-primary-container px-space-md py-2 text-label-sm font-semibold text-on-primary shadow-xs transition-all hover:bg-primary"
      >
        <Icon name="schedule_send" size="md" />
        <span>{t("Planifier un envoi récurrent")}</span>
      </button>
      {fenetre}
    </div>
  );
}
