import type { ReactNode } from "react";
import { getT } from "@/i18n/serveur";
import { CadreSuivi, type OngletSuivi } from "@/features/commun/cadre-suivi";
import { Action, RangeeIndicateurs } from "@/features/commun/elements-suivi";
import { getOngletsViePrivee, getViePrivee } from "@/lib/api/vie-privee";
import type { OngletsViePrivee, ViePrivee } from "@/types/vie-privee";
import { BandeauViolation } from "./onglets-vie-privee";
import { CertificationDpo } from "./sections";

export const ONGLETS_VIE_PRIVEE = {
  traitements: "/vie-privee",
  analyses: "/vie-privee/analyses-impact",
  demandes: "/vie-privee/demandes",
  violations: "/vie-privee/violations",
  sousTraitants: "/vie-privee/sous-traitants",
  consentements: "/vie-privee/consentements",
} as const;

export type DonneesViePrivee = {
  registre: ViePrivee;
  onglets: OngletsViePrivee;
};

/** Module Vie privée (données de démonstration : l’API ne sert pas encore ce module). */
export async function ModuleViePrivee({
  actif,
  children,
}: {
  actif: string;
  children: (d: DonneesViePrivee) => ReactNode;
}) {
  const [registre, onglets, t] = await Promise.all([
    getViePrivee(),
    getOngletsViePrivee(),
    getT(),
  ]);
  const { kpis } = registre;
  const liste: OngletSuivi[] = [
    {
      href: ONGLETS_VIE_PRIVEE.traitements,
      libelle: "Registre des traitements",
      icone: "folder_special",
      compteur: kpis.traitements,
    },
    {
      href: ONGLETS_VIE_PRIVEE.analyses,
      libelle: "Analyses d’impact",
      icone: "troubleshoot",
      compteur: onglets.analyses.length,
    },
    {
      href: ONGLETS_VIE_PRIVEE.demandes,
      libelle: "Demandes des personnes",
      icone: "person_search",
      compteur: onglets.demandes.length,
    },
    {
      href: ONGLETS_VIE_PRIVEE.violations,
      libelle: "Violations",
      icone: "crisis_alert",
      compteur: kpis.violationsEnCours,
      alerte: kpis.violationsEnCours > 0,
    },
    {
      href: ONGLETS_VIE_PRIVEE.sousTraitants,
      libelle: "Sous-traitants & transferts",
      icone: "public",
      compteur: onglets.sousTraitants.length,
    },
    {
      href: ONGLETS_VIE_PRIVEE.consentements,
      libelle: "Consentements",
      icone: "fact_check",
    },
  ];
  const urgentes = onglets.demandes.filter((d) => d.urgent).length;
  return (
    <CadreSuivi
      section="Extensions"
      module="Vie privée"
      racine={ONGLETS_VIE_PRIVEE.traitements}
      description="Le registre des traitements de données personnelles, les analyses d’impact, les demandes des personnes et la gestion des violations."
      onglets={liste}
      actif={actif}
      actions={
        <>
          <Action
            bandeau
            icone="download"
            toast="Export du registre lancé"
            detail="Le registre est généré au format attendu par l’autorité de protection des données."
            champs={[
              {
                nom: "format",
                label: "Format",
                type: "cartes",
                requis: true,
                defaut: "pdf",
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
            Exporter le registre
          </Action>
          <Action
            bandeau
            variante="principal"
            icone="add"
            toast="Traitement ajouté au registre"
            detail="Le DPO est prévenu ; il indique si une analyse d’impact est nécessaire."
            description="Déclaration d’un traitement au registre : finalité, données, conservation et sécurité."
            envoi="Ajouter au registre"
            etapes={[
              {
                id: "traitement",
                label: "Traitement",
                champs: [
                  { nom: "nom", label: "Nom du traitement", requis: true },
                  {
                    nom: "responsable",
                    label: "Direction responsable",
                    requis: true,
                  },
                  {
                    nom: "finalite",
                    label: "Finalité",
                    type: "zone",
                    requis: true,
                  },
                ],
              },
              {
                id: "donnees",
                label: "Données",
                champs: [
                  {
                    nom: "base",
                    label: "Base légale",
                    type: "choix",
                    requis: true,
                    defaut: "contrat",
                    options: [
                      { value: "obligation", label: "Obligation légale" },
                      { value: "contrat", label: "Exécution du contrat" },
                      { value: "consentement", label: "Consentement" },
                      { value: "interet", label: "Intérêt légitime" },
                    ],
                  },
                  {
                    nom: "categories",
                    label: "Catégories de données",
                    type: "coches",
                    options: [
                      { value: "identite", label: "Identité" },
                      { value: "bancaires", label: "Données bancaires" },
                      { value: "sante", label: "Santé" },
                      { value: "biometrie", label: "Biométrie" },
                      { value: "localisation", label: "Localisation" },
                    ],
                  },
                ],
              },
              {
                id: "conservation",
                label: "Conservation",
                champs: [
                  {
                    nom: "duree",
                    label: "Durée de conservation",
                    requis: true,
                    demi: true,
                  },
                  {
                    nom: "transfert",
                    label: "Transfert hors du pays",
                    type: "choix",
                    defaut: "non",
                    demi: true,
                    options: [
                      { value: "non", label: "Non" },
                      { value: "oui", label: "Oui" },
                    ],
                  },
                  {
                    nom: "securite",
                    label: "Mesures de sécurité",
                    type: "zone",
                  },
                ],
              },
            ]}
          >
            Nouveau traitement
          </Action>
        </>
      }
    >
      {kpis.violationsEnCours > 0 &&
        actif !== ONGLETS_VIE_PRIVEE.violations && (
          <BandeauViolation
            violation={registre.violation}
            href={ONGLETS_VIE_PRIVEE.violations}
          />
        )}
      {actif === ONGLETS_VIE_PRIVEE.traitements && (
        <RangeeIndicateurs
          anneau={{
            pct: kpis.tauxArt35,
            titre: "Analyses d’impact réalisées",
            detail: t("{validees} validées, {revue} en revue", {
              validees: kpis.aipdValidees,
              revue: kpis.aipdEnRevue,
            }),
          }}
          indicateurs={[
            {
              icone: "troubleshoot",
              valeur: kpis.aipdEnRevue,
              libelle: "Analyses d’impact à valider",
              ton: "info",
            },
            {
              icone: "person_search",
              valeur: kpis.demandesActives,
              libelle: urgentes
                ? `Demandes en cours, ${urgentes} sous 7 jours`
                : "Demandes en cours",
              ton: "warning",
            },
            {
              icone: "public",
              valeur: kpis.transferts,
              libelle: "Transferts hors pays encadrés",
              ton: "success",
            },
          ]}
        />
      )}
      {children({ registre, onglets })}
      <CertificationDpo certification={registre.certification} />
    </CadreSuivi>
  );
}
