import type { ReactNode } from "react";
import { getT } from "@/i18n/serveur";
import { BOUTON_BANDEAU, CadreSuivi, type OngletSuivi } from "@/features/commun/cadre-suivi";
import { Action } from "@/features/commun/elements-suivi";
import { Tuile } from "./elements-tiers";
import { getOngletsTiers, getRegistreTiers } from "@/lib/api/tiers";
import type { KpisTiers, OngletsTiers, RegistreTiers } from "@/types/tiers";
import { LancerReevaluation } from "./lancer-reevaluation";

export const ONGLETS_TIERS = {
  registre: "/tiers",
  diligences: "/tiers/due-diligences",
  questionnaires: "/tiers/questionnaires",
  contrats: "/tiers/contrats",
  alertes: "/tiers/alertes",
} as const;

export type DonneesTiers = { registre: RegistreTiers; onglets: OngletsTiers };

/** Module Tiers (données de démonstration : l’API ne sert pas encore ce module). */
export async function ModuleTiers({ actif, children }: { actif: string; children: (d: DonneesTiers) => ReactNode }) {
  const [registre, onglets] = await Promise.all([getRegistreTiers(), getOngletsTiers()]);
  const destinataire = registre.tiers.find((t) => t.id === registre.tiersSelectionne) ?? registre.tiers[0];
  const liste: OngletSuivi[] = [
    {
      href: ONGLETS_TIERS.registre,
      libelle: "Registre",
      icone: "list_alt",
      compteur: registre.kpis.actifs,
    },
    {
      href: ONGLETS_TIERS.diligences,
      libelle: "Due diligences",
      icone: "assignment",
      compteur: onglets.colonnes.reduce((s, c) => s + c.cartes.length, 0),
    },
    {
      href: ONGLETS_TIERS.questionnaires,
      libelle: "Questionnaires",
      icone: "quiz",
      compteur: onglets.questionnaires.length,
    },
    {
      href: ONGLETS_TIERS.contrats,
      libelle: "Contrats & SLA",
      icone: "contract",
      compteur: onglets.contrats.length,
    },
    {
      href: ONGLETS_TIERS.alertes,
      libelle: "Alertes",
      icone: "notifications_active",
      compteur: onglets.alertes.length,
      alerte: onglets.alertes.some((a) => a.ton === "danger-soft"),
    },
  ];
  return (
    <CadreSuivi
      section="Extensions"
      module="Tiers"
      racine={ONGLETS_TIERS.registre}
      description="Vos prestataires et sous-traitants : évaluation du risque, due diligences, contrats et surveillance continue des prestataires essentiels."
      onglets={liste}
      actif={actif}
      actions={
        <>
          <Action
            bandeau
            icone="download"
            toast="Export du registre lancé"
            detail="Le registre est généré ; l’export est tracé dans le journal."
            titre="Exporter le registre des tiers"
            champs={[
              {
                nom: "format",
                label: "Format",
                type: "cartes",
                requis: true,
                defaut: "xlsx",
                options: [
                  { value: "xlsx", label: "Excel", icone: "table_view" },
                  {
                    value: "pdf",
                    label: "PDF scellé",
                    icone: "picture_as_pdf",
                  },
                ],
              },
            ]}
          >
            Exporter
          </Action>
          {destinataire && <LancerReevaluation destinataire={destinataire} className={BOUTON_BANDEAU.secondaire} />}
          <Action
            bandeau
            variante="principal"
            icone="add"
            toast="Tiers ajouté au registre"
            detail="La due diligence initiale est ouverte dans l’onglet Due diligences."
            description="Entrée en relation : identification, criticité de la prestation, puis lancement de la due diligence."
            envoi="Ajouter le tiers"
            etapes={[
              {
                id: "identite",
                label: "Identification",
                champs: [
                  { nom: "nom", label: "Raison sociale", requis: true },
                  {
                    nom: "pays",
                    label: "Pays d’immatriculation",
                    requis: true,
                    demi: true,
                  },
                  {
                    nom: "registre",
                    label: "Numéro d’immatriculation",
                    demi: true,
                  },
                ],
              },
              {
                id: "prestation",
                label: "Prestation",
                champs: [
                  { nom: "service", label: "Service rendu", requis: true },
                  {
                    nom: "criticite",
                    label: "Criticité",
                    type: "cartes",
                    requis: true,
                    defaut: "standard",
                    options: [
                      {
                        value: "psee",
                        label: "Essentielle (PSEE)",
                        description: "Externalisation critique",
                      },
                      { value: "standard", label: "Standard" },
                    ],
                  },
                  {
                    nom: "donnees",
                    label: "Le tiers traite des données personnelles",
                    type: "case",
                  },
                ],
              },
              {
                id: "diligence",
                label: "Due diligence",
                champs: [
                  {
                    nom: "questionnaire",
                    label: "Questionnaire à envoyer",
                    type: "choix",
                    defaut: "securite",
                    options: [
                      { value: "securite", label: "Sécurité des SI" },
                      { value: "lcb", label: "LCB-FT & sanctions" },
                      { value: "pca", label: "Résilience & PCA" },
                      { value: "ethique", label: "Anti-corruption & ESG" },
                    ],
                  },
                  {
                    nom: "contact",
                    label: "Contact chez le tiers (adresse électronique)",
                    requis: true,
                  },
                ],
              },
            ]}
          >
            Nouveau tiers
          </Action>
        </>
      }
    >
      {children({ registre, onglets })}
    </CadreSuivi>
  );
}

/** Quatre tuiles d’indicateurs au-dessus du registre. */
export async function IndicateursTiers({ kpis }: { kpis: KpisTiers }) {
  const t = await getT();
  return (
    <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2 xl:grid-cols-4">
      <Tuile icone="domain" valeur={kpis.actifs} libelle={t("Tiers actifs")} detail={t("{n} PSEE", { n: kpis.psee })} teinte="success" />
      <Tuile icone="warning" valeur={kpis.risqueEleve} libelle={t("Risque élevé ou critique")} detail={t("{n} sous plan", { n: kpis.sousPlanAttenuation })} teinte="danger" />
      <Tuile icone="assignment" valeur={kpis.dueDiligencesEnCours} libelle={t("Due diligences en cours")} detail={t("délai moyen {n} j", { n: kpis.delaiMoyenJours })} teinte="info" />
      <Tuile icone="event_busy" valeur={kpis.revuesEchues} libelle={t("Revues échues")} detail={t("à relancer")} teinte="warning" />
    </div>
  );
}
