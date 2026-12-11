import { type ReactNode, Suspense } from "react";
import {
  CadreSuivi,
  ChargementOnglet,
  type OngletSuivi,
} from "@/features/commun/cadre-suivi";
import { Action } from "@/features/commun/elements-suivi";
import { getUtilisateur } from "@/lib/api/organisation";
import { getApercuRapport, getOngletsRapports } from "@/lib/api/rapports";
import { getRapportsReels, type RapportsReels } from "@/lib/api/rapports-reels";
import { modeApi } from "@/lib/server/backend";
import type { ApercuRapport, OngletsRapports } from "@/types/rapports";
import { BarreExport } from "./barre-export";
import { PerimetreConsolidation } from "./perimetre-consolidation";
import { ActionsEnTeteRapports } from "./rapports-api";
import {
  FamillesRisques,
  IndicateursRapport,
  NoticeSection,
  Remediations,
  TendanceSection,
} from "./sections";
import { getT } from "@/i18n/serveur";

export const ONGLETS_RAPPORTS = {
  modeles: "/rapports",
  generes: "/rapports/generes",
  signer: "/rapports/signer",
  envois: "/rapports/envois",
  journal: "/rapports/journal",
} as const;

/** Statuts d’un rapport réel qui attend une validation ou une signature. */
export const STATUTS_A_SIGNER = new Set(["submitted", "in-review", "approved"]);

export type DonneesRapports =
  | { reel: RapportsReels; apercu: null; demo: null }
  | { reel: null; apercu: ApercuRapport; demo: OngletsRapports };

type Props = { actif: string; children: (d: DonneesRapports) => ReactNode };

async function Cadre({ actif, children }: Props) {
  const d: DonneesRapports = modeApi()
    ? { reel: await getRapportsReels(), apercu: null, demo: null }
    : {
        reel: null,
        ...(await Promise.all([getApercuRapport(), getOngletsRapports()]).then(
          ([apercu, demo]) => ({ apercu, demo }),
        )),
      };
  const onglets: OngletSuivi[] = [
    {
      href: ONGLETS_RAPPORTS.modeles,
      libelle: "Modèles",
      icone: "dashboard_customize",
      compteur: d.reel ? d.reel.modeles.length : d.apercu.modeles.length,
    },
    {
      href: ONGLETS_RAPPORTS.generes,
      libelle: "Rapports générés",
      icone: "description",
      compteur: d.reel ? d.reel.rapports.length : d.demo.generes.length,
    },
    {
      href: ONGLETS_RAPPORTS.signer,
      libelle: "À valider & signer",
      icone: "draw",
      compteur: d.reel
        ? d.reel.rapports.filter((r) => STATUTS_A_SIGNER.has(r.statut)).length
        : d.demo.aSigner.length,
    },
    {
      href: ONGLETS_RAPPORTS.envois,
      libelle: "Envois planifiés",
      icone: "schedule_send",
      compteur: d.reel ? d.reel.planifications.length : d.demo.envois.length,
    },
    {
      href: ONGLETS_RAPPORTS.journal,
      libelle: "Journal des exports",
      icone: "receipt_long",
    },
  ];
  return (
    <CadreSuivi
      section="Suivi"
      module="Rapports"
      racine={ONGLETS_RAPPORTS.modeles}
      description="Générez vos rapports à partir de modèles, faites-les valider par une autre personne puis signez-les : le PDF est alors scellé et ne change plus."
      onglets={onglets}
      actif={actif}
      actions={
        d.reel ? (
          <ActionsEnTeteRapports donnees={d.reel} />
        ) : (
          <>
            <Action
              bandeau
              icone="post_add"
              toast="Modèle enregistré"
              detail="Le modèle est disponible dans l’onglet Modèles ; les rapports déjà générés gardent leur version."
              description="Un modèle fixe les sections et la fréquence d’un rapport ; chaque modification crée une nouvelle version."
              envoi="Enregistrer le modèle"
              etapes={[
                {
                  id: "modele",
                  label: "Modèle",
                  champs: [
                    { nom: "titre", label: "Titre", requis: true },
                    {
                      nom: "frequence",
                      label: "Fréquence",
                      type: "choix",
                      defaut: "Trimestriel",
                      options: [
                        "Annuel",
                        "Semestriel",
                        "Trimestriel",
                        "Mensuel",
                        "À la demande",
                      ].map((f) => ({ value: f, label: f })),
                    },
                    {
                      nom: "description",
                      label: "Destinataires et usage",
                      type: "zone",
                    },
                  ],
                },
                {
                  id: "sections",
                  label: "Sections",
                  champs: [
                    {
                      nom: "sections",
                      label: "Sections du rapport",
                      type: "coches",
                      requis: true,
                      defaut: "synthese,kpi,risques",
                      options: [
                        { value: "synthese", label: "Synthèse de direction" },
                        { value: "kpi", label: "Indicateurs clés" },
                        { value: "risques", label: "Risques majeurs" },
                        { value: "actions", label: "Actions en retard" },
                        { value: "audit", label: "Constats d’audit" },
                        { value: "notice", label: "Notice méthodologique" },
                      ],
                    },
                  ],
                },
                {
                  id: "circuit",
                  label: "Circuit",
                  champs: [
                    {
                      nom: "valideur",
                      label: "Valideur",
                      requis: true,
                      demi: true,
                    },
                    {
                      nom: "signataire",
                      label: "Signataire",
                      requis: true,
                      demi: true,
                    },
                  ],
                },
              ]}
            >
              Nouveau modèle
            </Action>
            <Action
              bandeau
              variante="principal"
              icone="play_arrow"
              toast="Génération lancée"
              detail="Le rapport apparaîtra en brouillon dans l’onglet Rapports générés."
              description="Le rapport est construit à partir d’un modèle, pour un périmètre et une période."
              envoi="Générer"
              etapes={[
                {
                  id: "modele",
                  label: "Modèle",
                  champs: [
                    {
                      nom: "modele",
                      label: "Modèle",
                      type: "choix",
                      requis: true,
                      defaut: d.apercu.modeles[0]?.id,
                      options: d.apercu.modeles.map((m) => ({
                        value: m.id,
                        label: m.titre,
                      })),
                    },
                  ],
                },
                {
                  id: "perimetre",
                  label: "Périmètre",
                  champs: [
                    {
                      nom: "entites",
                      label: "Entités",
                      type: "coches",
                      requis: true,
                      defaut: "groupe",
                      options: [
                        { value: "groupe", label: "Groupe consolidé" },
                        { value: "sn", label: "Filiale Sénégal" },
                        { value: "ci", label: "Filiale Côte d’Ivoire" },
                        { value: "cm", label: "Filiale Cameroun" },
                      ],
                    },
                  ],
                },
                {
                  id: "periode",
                  label: "Période",
                  champs: [
                    {
                      nom: "debut",
                      label: "Du",
                      type: "date",
                      requis: true,
                      demi: true,
                    },
                    {
                      nom: "fin",
                      label: "Au",
                      type: "date",
                      requis: true,
                      demi: true,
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
                  ],
                },
              ]}
            >
              Générer un rapport
            </Action>
          </>
        )
      }
    >
      {children(d)}
    </CadreSuivi>
  );
}

export async function ModuleRapports(props: Props) {
  const t = await getT();
  return (
    <Suspense
      fallback={<ChargementOnglet libelle={t("Chargement des rapports")} />}
    >
      <Cadre {...props} />
    </Suspense>
  );
}

/** Aperçu du rapport consolidé de démonstration, sous la liste des rapports générés. */
export async function ApercuDemo({ apercu }: { apercu: ApercuRapport }) {
  const t = await getT();
  const signataire = await getUtilisateur(apercu.notice.signataireId);
  return (
    <section
      aria-labelledby="titre-apercu"
      className="flex flex-col gap-space-lg"
    >
      <div className="flex flex-wrap items-end justify-between gap-space-md border-t border-line pt-space-lg">
        <div>
          <h2
            id="titre-apercu"
            className="text-headline-sm font-semibold text-forest-darker"
          >
            {t("Aperçu : synthèse prudentielle multi-entités")}
          </h2>
          <p className="text-body-sm text-on-surface-variant">
            {t(
              "Contenu consolidé du rapport annuel de conformité, tel qu’il sera exporté.",
            )}
          </p>
        </div>
        <BarreExport formats={apercu.formats} />
      </div>
      <PerimetreConsolidation
        entites={apercu.perimetre}
        synchronisation={apercu.synchronisation}
        periode={apercu.periode}
        comparaison={apercu.comparaison}
        variationGlobale={apercu.variationGlobale}
      />
      <IndicateursRapport indicateurs={apercu.indicateurs} />
      <TendanceSection tendance={apercu.tendance} />
      <div className="grid grid-cols-1 gap-space-xl lg:grid-cols-2">
        <FamillesRisques familles={apercu.familles} />
        <Remediations
          segments={apercu.remediations.segments}
          filiales={apercu.remediations.filiales}
        />
      </div>
      <NoticeSection
        notice={apercu.notice}
        signataire={signataire ? `${signataire.prenom} ${signataire.nom}` : ""}
      />
    </section>
  );
}
