import { type ReactNode, Suspense } from "react";
import {
  BOUTON_BANDEAU,
  CadreSuivi,
  ChargementOnglet,
  type OngletSuivi,
} from "@/features/commun/cadre-suivi";
import { Action, RangeeIndicateurs } from "@/features/commun/elements-suivi";
import { getMesActions, getSuiviActions } from "@/lib/api/actions";
import { getChoixNouvelleAction } from "@/lib/api/actions-reelles";
import { modeApi } from "@/lib/server/backend";
import type { MesActions } from "@/types/actions";
import { NouvelleActionApi } from "./operations-api";
import { getT } from "@/i18n/serveur";

export const ONGLETS_ACTIONS = {
  aFaire: "/actions",
  aValider: "/actions/a-valider",
  reports: "/actions/reports",
  suivies: "/actions/suivies",
  cloturees: "/actions/cloturees",
} as const;

type Props = { actif: string; children: (donnees: MesActions) => ReactNode };

async function Cadre({ actif, children }: Props) {
  const reel = modeApi();
  const [donnees, suivi, choix] = await Promise.all([
    getMesActions(),
    reel ? null : getSuiviActions(),
    reel ? getChoixNouvelleAction() : null,
  ]);
  const onglets: OngletSuivi[] = [
    {
      href: ONGLETS_ACTIONS.aFaire,
      libelle: "À faire",
      icone: "pending_actions",
      compteur: donnees.compteurs["a-faire"],
    },
    {
      href: ONGLETS_ACTIONS.aValider,
      libelle: "À valider",
      icone: "rule",
      compteur: donnees.compteurs["a-valider"],
    },
    {
      href: ONGLETS_ACTIONS.reports,
      libelle: "Reports demandés",
      icone: "event_repeat",
      compteur: suivi?.reports.length,
    },
    {
      href: ONGLETS_ACTIONS.suivies,
      libelle: "Suivies par moi",
      icone: "visibility",
      compteur: suivi?.suivies.length,
    },
    {
      href: ONGLETS_ACTIONS.cloturees,
      libelle: "Clôturées",
      icone: "task_alt",
      compteur: donnees.compteurs.cloturees,
    },
  ];
  return (
    <CadreSuivi
      section="Suivi"
      module="Mes actions"
      racine={ONGLETS_ACTIONS.aFaire}
      description="Toutes les actions qui vous sont confiées, quel que soit le module d’origine : remédiations, recommandations d’audit, obligations, contrôles."
      onglets={onglets}
      actif={actif}
      actions={
        choix ? (
          <NouvelleActionApi
            choix={choix}
            className={BOUTON_BANDEAU.principal}
          />
        ) : (
          <>
            <Action
              bandeau
              icone="download"
              toast="Export lancé"
              detail="Le fichier de vos actions sera disponible dans le journal des exports."
              titre="Exporter mes actions"
              champs={[
                {
                  nom: "format",
                  label: "Format",
                  type: "cartes",
                  requis: true,
                  defaut: "xlsx",
                  options: [
                    { value: "xlsx", label: "Excel", icone: "table_view" },
                    { value: "pdf", label: "PDF", icone: "picture_as_pdf" },
                  ],
                },
                {
                  nom: "perimetre",
                  label: "Onglet exporté",
                  type: "choix",
                  defaut: "tous",
                  options: [
                    { value: "tous", label: "Tous les onglets" },
                    { value: "a-faire", label: "À faire" },
                    { value: "cloturees", label: "Clôturées" },
                  ],
                },
              ]}
            >
              Exporter
            </Action>
            <Action
              bandeau
              variante="principal"
              icone="add"
              toast="Action créée"
              detail="Le responsable est prévenu ; il accepte l’action avant d’en déclarer l’avancement."
              description="Une action libre du plan d’actions, rattachée si besoin à un objet GRC."
              envoi="Créer l’action"
              etapes={[
                {
                  id: "description",
                  label: "Description",
                  champs: [
                    { nom: "titre", label: "Intitulé", requis: true },
                    { nom: "description", label: "Description", type: "zone" },
                  ],
                },
                {
                  id: "rattachement",
                  label: "Rattachement",
                  champs: [
                    {
                      nom: "objet",
                      label: "Objet d’origine",
                      type: "choix",
                      defaut: "aucun",
                      options: [
                        { value: "aucun", label: "Aucun (action libre)" },
                        { value: "risque", label: "Risque" },
                        {
                          value: "recommandation",
                          label: "Recommandation d’audit",
                        },
                        { value: "obligation", label: "Obligation" },
                        { value: "controle", label: "Contrôle" },
                      ],
                    },
                    {
                      nom: "priorite",
                      label: "Priorité",
                      type: "cartes",
                      requis: true,
                      defaut: "moyenne",
                      options: [
                        { value: "haute", label: "Haute" },
                        { value: "moyenne", label: "Moyenne" },
                        { value: "basse", label: "Basse" },
                      ],
                    },
                  ],
                },
                {
                  id: "responsable",
                  label: "Responsable et échéance",
                  champs: [
                    { nom: "responsable", label: "Responsable", requis: true },
                    {
                      nom: "echeance",
                      label: "Échéance",
                      type: "date",
                      requis: true,
                      demi: true,
                    },
                    { nom: "valideur", label: "Valideur", demi: true },
                    {
                      nom: "preuve",
                      label: "Preuve attendue",
                      type: "zone",
                      aide: "Ce que le responsable devra déposer pour clôturer.",
                    },
                  ],
                },
              ]}
            >
              Nouvelle action
            </Action>
          </>
        )
      }
    >
      {children(donnees)}
    </CadreSuivi>
  );
}

/** Module « Mes actions » : bandeau, onglets en routes, contenu de l’onglet actif. */
export async function ModuleActions(props: Props) {
  const t = await getT();
  return (
    <Suspense
      fallback={<ChargementOnglet libelle={t("Chargement de vos actions")} />}
    >
      <Cadre {...props} />
    </Suspense>
  );
}

/** Rangée d’indicateurs commune aux onglets de file. */
export function IndicateursActions({
  donnees: { kpis, compteurs },
}: {
  donnees: MesActions;
}) {
  return (
    <RangeeIndicateurs
      anneau={{
        pct: kpis.completion.valeur,
        titre: "Taux de complétion",
        detail: kpis.completion.variation,
      }}
      indicateurs={[
        {
          icone: "hourglass_top",
          valeur: kpis.echeancesImminentes.valeur,
          libelle: "Échéances à moins de 7 jours",
          ton: "warning",
        },
        {
          icone: "rule",
          valeur: kpis.enAttenteVisa.valeur,
          libelle: "En attente de visa",
          ton: "info",
        },
        {
          icone: "schedule",
          valeur: compteurs["en-retard"],
          libelle: "En retard",
          ton: "danger",
        },
      ]}
    />
  );
}
