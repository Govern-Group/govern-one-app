import { type ReactNode, Suspense } from "react";
import {
  BOUTON_BANDEAU,
  CadreSuivi,
  ChargementOnglet,
  type OngletSuivi,
} from "@/features/commun/cadre-suivi";
import { Action } from "@/features/commun/elements-suivi";
import { ETAPES_DEMANDE_PREUVE } from "./etapes-demande";
import {
  getBibliothequePreuves,
  getGedEtConservation,
} from "@/lib/api/preuves";
import {
  type CoffrePreuves,
  getCoffrePreuves,
} from "@/lib/api/preuves-reelles";
import { modeApi } from "@/lib/server/backend";
import type {
  BibliothequePreuves,
  GedEtConservation,
  LigneValidite,
} from "@/types/preuves";
import { BoutonsCoffreDemo, CoffreDemo } from "./coffre-demo";
import { VerserPreuvesApi } from "./preuves-api";
import { getT } from "@/i18n/serveur";

export const ONGLETS_PREUVES = {
  coffre: "/preuves",
  demandes: "/preuves/demandes",
  documents: "/preuves/documents",
  validite: "/preuves/validite",
  conservation: "/preuves/conservation",
} as const;

/** Données d’un onglet : démonstration, ou coffre réel en mode API. */
export type DonneesPreuves =
  | { reel: CoffrePreuves; demo: null; ged: null }
  | { reel: null; demo: BibliothequePreuves; ged: GedEtConservation };

type Props = { actif: string; children: (d: DonneesPreuves) => ReactNode };

const nombre = (v: string | undefined) =>
  Number((v ?? "").replace(/\D/g, "")) || undefined;

/** Pièces réelles à renouveler ou expirées, au format de l’onglet Validité. */
export function validiteReelle(c: CoffrePreuves): LigneValidite[] {
  return c.preuves
    .filter(
      (p) =>
        p.validite.etat === "a-renouveler" || p.validite.etat === "expiree",
    )
    .map((p) => ({
      id: p.id,
      titre: p.nom,
      type: p.qualification.type || p.typeFichier,
      objet: p.liens[0]?.libelle ?? "–",
      echeance: p.validite.fin,
      dans: p.validite.etat === "expiree" ? "Expirée" : "Sous 30 jours",
      urgent: p.validite.etat === "expiree",
      responsable: p.deposePar,
      statut: p.validite.etat === "expiree" ? "Expirée" : "À renouveler",
      ton: p.validite.etat === "expiree" ? "danger-soft" : "warning",
    }));
}

async function Cadre({ actif, children }: Props) {
  const d: DonneesPreuves = modeApi()
    ? { reel: await getCoffrePreuves(), demo: null, ged: null }
    : {
        reel: null,
        ...(await Promise.all([
          getBibliothequePreuves(),
          getGedEtConservation(),
        ]).then(([demo, ged]) => ({ demo, ged }))),
      };
  const onglets: OngletSuivi[] = [
    {
      href: ONGLETS_PREUVES.coffre,
      libelle: "Coffre de preuves",
      icone: "inventory_2",
      compteur: d.reel ? d.reel.preuves.length : nombre(d.demo.kpis[0]?.valeur),
    },
    {
      href: ONGLETS_PREUVES.demandes,
      libelle: "Demandes de preuve",
      icone: "forward_to_inbox",
      compteur: d.ged?.demandes.length,
    },
    {
      href: ONGLETS_PREUVES.documents,
      libelle: "Documents",
      icone: "folder_open",
    },
    {
      href: ONGLETS_PREUVES.validite,
      libelle: "Validité & expirations",
      icone: "event_busy",
      compteur: d.reel ? validiteReelle(d.reel).length : d.ged.validite.length,
    },
    {
      href: ONGLETS_PREUVES.conservation,
      libelle: "Conservation & gels",
      icone: "ac_unit",
      compteur: d.reel
        ? d.reel.gelsLisibles
          ? d.reel.gels.length
          : undefined
        : d.ged.gels.reduce((s, g) => s + g.objets, 0),
    },
  ];
  const coffreDemo = !d.reel && actif === ONGLETS_PREUVES.coffre;
  const actions = d.reel ? (
    <VerserPreuvesApi donnees={d.reel} className={BOUTON_BANDEAU.principal} />
  ) : coffreDemo ? (
    <BoutonsCoffreDemo />
  ) : (
    <Action
      bandeau
      variante="principal"
      icone="forward_to_inbox"
      toast="Demande de preuve envoyée"
      detail="Le destinataire reçoit un lien de dépôt sécurisé."
      description="Un lien de dépôt sécurisé est envoyé au destinataire."
      etapes={ETAPES_DEMANDE_PREUVE}
      envoi="Envoyer la demande"
    >
      Demander une preuve
    </Action>
  );
  const cadre = (
    <CadreSuivi
      section="Suivi"
      module="Preuves & documents"
      racine={ONGLETS_PREUVES.coffre}
      description="Le coffre des pièces probantes, scellées à leur dépôt, et les documents de référence de l’organisation, avec leur validité et leur conservation."
      onglets={onglets}
      actif={actif}
      actions={actions}
    >
      {children(d)}
    </CadreSuivi>
  );
  // Sur le coffre de démonstration, la modale de versement vit dans le contenu et ses boutons dans le bandeau.
  return coffreDemo ? <CoffreDemo>{cadre}</CoffreDemo> : cadre;
}

export async function ModulePreuves(props: Props) {
  const t = await getT();
  return (
    <Suspense
      fallback={<ChargementOnglet libelle={t("Chargement des preuves")} />}
    >
      <Cadre {...props} />
    </Suspense>
  );
}
