import type { InstanceId } from "@/types/gouvernance";
import type { Decision, EvenementDecision, Jalon, LiensDecision, Livrable, Mandataire, PreuveDecision, RegistreDecisions, SeanceOrigine, StatutSaisi, TypeDecision, VoteDecision } from "@/types/gouvernance-decisions";
import { actions, actionsOperationnelles } from "./actions";
import { espacePolitiques, espaceReunions } from "./gouvernance";
import { risques } from "./risques";

/* ------------------------------------------------------------------ */
/* Référentiels liés (libellés repris des autres modules)              */
/* ------------------------------------------------------------------ */

function action(id: string) {
  const libelle = actions.find((a) => a.id === id)?.titre ?? actionsOperationnelles.find((a) => a.id === id)?.titreCourt ?? id;
  return { id, libelle };
}

function risque(id: string) {
  return { id, libelle: risques.find((r) => r.id === id)?.libelle ?? id };
}

function politique(code: string) {
  return { code, titre: espacePolitiques.politiques.find((p) => p.code === code)?.titre ?? code };
}

function liens(a: string[], r: string[], p: string[]): LiensDecision {
  return { actions: a.map(action), risques: r.map(risque), politiques: p.map(politique) };
}

/** Décision rattachée à un point de l'ordre du jour de l'espace Réunions (texte, porteur et vote identiques). */
function decisionSeance(seance: string, reference: string) {
  const d = espaceReunions.seances.find((s) => s.id === seance)?.points.find((p) => p.decision?.reference === reference)?.decision;
  if (!d) throw new Error(`Décision ${reference} introuvable dans la séance ${seance}`);
  return d;
}

/* ------------------------------------------------------------------ */
/* Séances d'origine                                                   */
/* ------------------------------------------------------------------ */

function titreSeance(reference: string, defaut: string) {
  return espaceReunions.seances.find((s) => s.id === reference)?.titre ?? defaut;
}

const SEANCES: SeanceOrigine[] = [
  { reference: "CA-2025-S1", instance: "ca", titre: titreSeance("CA-2025-S1", ""), date: "2025-03-15" },
  { reference: "CAC-2025-02", instance: "audit", titre: titreSeance("CAC-2025-02", ""), date: "2025-02-28" },
  { reference: "CR-2025-01", instance: "risques", titre: titreSeance("CR-2025-01", ""), date: "2025-01-10" },
  { reference: "CA-2024-S4", instance: "ca", titre: "Conseil d'Administration — Session Ordinaire T4 2024", date: "2024-12-15" },
  { reference: "CAC-2024-04", instance: "audit", titre: "Comité d'Audit et de Conformité — Séance T4 2024", date: "2024-11-28" },
  { reference: "CR-2024-03", instance: "risques", titre: "Comité des Risques — Séance T3 2024", date: "2024-09-26" },
];

/* ------------------------------------------------------------------ */
/* Personnes                                                           */
/* ------------------------------------------------------------------ */

const P = {
  okonkwo: { nom: "Adesuwa Okonkwo", fonction: "RCCI • Directrice Conformité & Risques", initiales: "AO" },
  toure: { nom: "Koffi Touré", fonction: "CISO • Responsable Sécurité des SI", initiales: "KT" },
  kone: { nom: "Moussa Koné", fonction: "Directeur des Risques de Crédit", initiales: "MK" },
  ba: { nom: "Mariama Ba", fonction: "Responsable Pôle LCB-FT", initiales: "MB" },
  bah: { nom: "Seydou Bah", fonction: "Responsable Habilitations SI", initiales: "SB" },
  ndiaye: { nom: "Babacar Ndiaye", fonction: "Président du Conseil d'Administration", initiales: "BN" },
  sow: { nom: "Ibrahima Sow", fonction: "Directeur Général", initiales: "IS" },
  diop: { nom: "Fatou Diop", fonction: "Directrice de l'Audit Interne", initiales: "FD" },
  faye: { nom: "Ousmane Faye", fonction: "Secrétaire Général du Conseil", initiales: "OF" },
  sarr: { nom: "Aïssatou Sarr", fonction: "Trésorière Groupe • Comité ALM", initiales: "AS" },
} satisfies Record<string, Mandataire>;

/* ------------------------------------------------------------------ */
/* Constructeurs                                                       */
/* ------------------------------------------------------------------ */

const v = (pour: number, contre: number, abstention: number, mention: string): VoteDecision => ({ pour, contre, abstention, mention });
const l = (...items: [string, boolean][]): Livrable[] => items.map(([libelle, fait]) => ({ libelle, fait }));
const j = (...items: [string, string, boolean][]): Jalon[] => items.map(([libelle, date, fait]) => ({ libelle, date, fait }));
const pr = (...items: [string, string, string, string][]): PreuveDecision[] => items.map(([reference, nom, icone, date]) => ({ reference, nom, icone, date }));
const h = (...items: [string, string, string, string][]): EvenementDecision[] => items.map(([horodatage, auteur, libelle, icone]) => ({ horodatage, auteur, libelle, icone }));

type Base = {
  reference: string;
  intitule: string;
  type: TypeDecision;
  seance: string;
  porteur: string;
  mandataire: Mandataire;
  echeance: string;
  statut: StatutSaisi;
  avancement: number;
  texte: string;
  vote: VoteDecision;
  livrables: Livrable[];
  jalons: Jalon[];
  preuves: PreuveDecision[];
  historique: EvenementDecision[];
  liens: LiensDecision;
};

const decision = (d: Base): Decision => d;

/* ------------------------------------------------------------------ */
/* Registre — 18 décisions et mandats (6 séances, sept. 2024 → mars 2025) */
/* ------------------------------------------------------------------ */

const D01 = decisionSeance("CA-2025-S1", "D-2025-01");
const D02 = decisionSeance("CA-2025-S1", "D-2025-02");

const DECISIONS: Decision[] = [
  /* --- CA-2025-S1 — 15/03/2025 --- */
  decision({
    reference: D01.reference,
    intitule: D01.titre,
    type: "mandat",
    seance: "CA-2025-S1",
    porteur: D01.porteur,
    mandataire: P.okonkwo,
    echeance: "2025-03-31",
    statut: "en-cours",
    avancement: 60,
    texte: D01.texte,
    vote: v(6, 0, 1, D01.vote),
    livrables: l(
      ["Synthèse des écarts relevés par la Commission Bancaire (T4 2024)", true],
      ["Plan d'actions correctif détaillé, porteurs et échéances", true],
      ["Visa de la Direction Générale sur le plan d'actions", false],
      ["Transmission au Secrétariat Général de la Commission Bancaire de l'UMOA", false],
    ),
    jalons: j(
      ["Adoption du mandat par le Conseil", "2025-03-15", true],
      ["Consolidation du plan d'actions correctif", "2025-03-22", false],
      ["Visa de la Direction Générale", "2025-03-27", false],
      ["Transmission au SGCB (délai de 15 jours)", "2025-03-31", false],
    ),
    preuves: pr(
      ["DOC-9104", "Extrait_PV_CA-2025-S1_Point2.pdf", "picture_as_pdf", "2025-03-15"],
      ["DOC-9105", "Synthese_Ecarts_BCEAO.xlsx", "table_chart", "2025-03-15"],
    ),
    historique: h(
      ["15/03/2025 11:42", "Secrétariat du Conseil", "Décision adoptée et inscrite au registre (6 Pour, 1 Abstention)", "gavel"],
      ["15/03/2025 12:05", "Adesuwa Okonkwo", "Mandat accepté ; plan d'actions correctif initié", "assignment_turned_in"],
    ),
    liens: liens(["ACT-RSK-022", "ACT-REG-009"], ["R-038", "R-119"], ["POL-RISK-03", "POL-GOV-04"]),
  }),
  decision({
    reference: D02.reference,
    intitule: D02.titre,
    type: "decision",
    seance: "CA-2025-S1",
    porteur: D02.porteur,
    mandataire: P.toure,
    echeance: "2025-04-15",
    statut: "en-cours",
    avancement: 35,
    texte: D02.texte,
    vote: v(7, 0, 0, D02.vote),
    livrables: l(
      ["Clause type de droit d'audit inopiné et de réversibilité", false],
      ["Inventaire des prestataires hébergeant des données financières critiques", true],
      ["Avenants contractuels signés avec les prestataires concernés", false],
      ["Politique Groupe Tiers v3.0 consolidée et publiée", false],
    ),
    jalons: j(
      ["Approbation sous réserve par le Conseil", "2025-03-15", true],
      ["Inventaire des prestataires critiques", "2025-03-20", true],
      ["Rédaction de l'amendement (Direction Juridique)", "2025-03-31", false],
      ["Publication de la Politique Groupe v3.0", "2025-04-15", false],
    ),
    preuves: pr(["DOC-9106", "Politique_Tiers_v3.0_Draft.pdf", "policy", "2025-03-15"]),
    historique: h(
      ["15/03/2025 11:58", "Secrétariat du Conseil", "Décision adoptée à l'unanimité sous réserve d'amendement", "gavel"],
      ["15/03/2025 13:10", "Koffi Touré", "Amendement confié à la Direction Juridique", "edit_note"],
    ),
    liens: liens([], ["R-104", "R-052"], ["POL-EXT-05", "POL-SEC-05"]),
  }),
  decision({
    reference: "D-2025-03",
    intitule: "Approbation du procès-verbal de la séance ordinaire du 15 décembre 2024",
    type: "resolution",
    seance: "CA-2025-S1",
    porteur: "Secrétariat Général du Conseil",
    mandataire: P.faye,
    echeance: "2025-03-15",
    statut: "executee",
    avancement: 100,
    texte: "« Le Conseil d'Administration approuve sans réserve le procès-verbal de sa séance ordinaire du 15 décembre 2024 et autorise son Président à le signer électroniquement et à le verser au registre des délibérations. »",
    vote: v(7, 0, 0, "Adopté à l'unanimité (7 voix Pour, 0 Contre, 0 Abstention)"),
    livrables: l(["Procès-verbal signé eIDAS par le Président et le Secrétaire", true], ["Versement au registre unique des délibérations", true]),
    jalons: j(["Adoption en séance", "2025-03-15", true], ["Signature électronique et scellement", "2025-03-15", true]),
    preuves: pr(["DOC-9101", "PV-CA-2024-12-15-vFinal.pdf", "picture_as_pdf", "2025-03-15"]),
    historique: h(
      ["15/03/2025 09:24", "Secrétariat du Conseil", "Résolution adoptée à l'unanimité", "gavel"],
      ["15/03/2025 09:31", "Babacar Ndiaye", "Procès-verbal signé (eIDAS) et scellé au registre", "verified"],
    ),
    liens: liens([], [], ["POL-GOV-01"]),
  }),

  /* --- CAC-2025-02 — 28/02/2025 --- */
  decision({
    reference: "DCAC-2025-01",
    intitule: "Renforcement des effectifs de l'audit interne à la suite du bilan 2024",
    type: "recommandation",
    seance: "CAC-2025-02",
    porteur: "Direction de l'Audit Interne",
    mandataire: P.diop,
    echeance: "2025-06-30",
    statut: "a-lancer",
    avancement: 0,
    texte: "« Le Comité prend acte du bilan du plan d'audit interne 2024 et recommande au Conseil le recrutement de deux auditeurs spécialisés (systèmes d'information et LCB-FT) afin de couvrir l'univers d'audit sur un cycle de trois ans. »",
    vote: v(4, 0, 0, "Pris acte à l'unanimité"),
    livrables: l(["Note d'évaluation des besoins en effectifs", false], ["Fiches de poste validées par la DRH", false], ["Inscription au budget rectificatif 2025", false]),
    jalons: j(["Note d'évaluation au Comité d'Audit", "2025-04-30", false], ["Validation budgétaire par le Conseil", "2025-06-30", false]),
    preuves: pr(["DOC-9088", "Bilan_Plan_Audit_2024.pdf", "picture_as_pdf", "2025-02-28"]),
    historique: h(["28/02/2025 10:42", "Secrétariat du Comité", "Recommandation inscrite au registre", "gavel"]),
    liens: liens([], ["R-014"], ["POL-GOV-02"]),
  }),
  decision({
    reference: "DCAC-2025-02",
    intitule: "Mandat d'apurement des recommandations d'audit en retard",
    type: "mandat",
    seance: "CAC-2025-02",
    porteur: "Direction de la Conformité (RCCI)",
    mandataire: P.okonkwo,
    echeance: "2025-03-14",
    statut: "en-cours",
    avancement: 70,
    texte: "« Le Comité donne mandat à la Direction de la Conformité de présenter, sous quinzaine, un plan d'apurement des recommandations d'audit échues, assorti de nouvelles échéances fermes et d'un porteur désigné pour chacune d'elles. »",
    vote: v(4, 0, 0, "Adopté à l'unanimité (4 voix Pour)"),
    livrables: l(
      ["Revue contradictoire des recommandations échues", true],
      ["Plan d'apurement avec nouvelles échéances", true],
      ["Présentation au Comité d'Audit", false],
    ),
    jalons: j(["Adoption du mandat", "2025-02-28", true], ["Revue contradictoire avec les directions", "2025-03-07", true], ["Remise du plan d'apurement", "2025-03-14", false]),
    preuves: pr(["DOC-9089", "Suivi_Recommandations_Echues_Fev2025.xlsx", "table_chart", "2025-03-07"]),
    historique: h(
      ["28/02/2025 11:15", "Secrétariat du Comité", "Mandat inscrit au registre", "gavel"],
      ["07/03/2025 16:20", "Adesuwa Okonkwo", "Revue contradictoire achevée (avancement 70 %)", "update"],
    ),
    liens: liens(["REC-2024-18", "REC-2024-11"], ["R-014", "R-038"], ["POL-GOV-02"]),
  }),
  decision({
    reference: "DCAC-2025-03",
    intitule: "Approbation du plan d'audit interne 2025",
    type: "decision",
    seance: "CAC-2025-02",
    porteur: "Direction de l'Audit Interne",
    mandataire: P.diop,
    echeance: "2025-03-15",
    statut: "executee",
    avancement: 100,
    texte: "« Le Comité approuve le plan d'audit interne 2025 fondé sur les risques, comprenant 14 missions dont 3 missions transverses Groupe (Côte d'Ivoire, Cameroun, Bureau Paris), et en autorise la diffusion aux directions auditées. »",
    vote: v(4, 0, 0, "Adopté à l'unanimité (4 voix Pour)"),
    livrables: l(["Plan d'audit 2025 signé", true], ["Calendrier des missions diffusé aux directions", true]),
    jalons: j(["Approbation en séance", "2025-02-28", true], ["Diffusion aux directions auditées", "2025-03-05", true]),
    preuves: pr(["DOC-9090", "Plan_Audit_Interne_2025_Signe.pdf", "picture_as_pdf", "2025-03-05"]),
    historique: h(
      ["28/02/2025 11:30", "Secrétariat du Comité", "Décision inscrite au registre", "gavel"],
      ["05/03/2025 09:12", "Fatou Diop", "Plan diffusé ; décision marquée exécutée", "task_alt"],
    ),
    liens: liens([], [], ["POL-GOV-02"]),
  }),
  decision({
    reference: "DCAC-2025-04",
    intitule: "Adoption du rapport annuel de conformité LCB-FT et transmission aux autorités",
    type: "resolution",
    seance: "CAC-2025-02",
    porteur: "Pôle LCB-FT",
    mandataire: P.ba,
    echeance: "2025-03-31",
    statut: "en-cours",
    avancement: 80,
    texte: "« Le Comité adopte le rapport annuel de conformité LCB-FT 2024 et charge le Pôle LCB-FT de sa transmission à la Commission Bancaire et à la CENTIF, accompagné du plan de résorption des insuffisances relevées sur les personnes politiquement exposées. »",
    vote: v(4, 0, 0, "Adopté à l'unanimité (4 voix Pour)"),
    livrables: l(["Rapport annuel LCB-FT 2024 adopté", true], ["Plan de résorption PEP", true], ["Accusés de réception Commission Bancaire et CENTIF", false]),
    jalons: j(["Adoption en séance", "2025-02-28", true], ["Mise à jour du registre PEP", "2025-03-14", false], ["Transmission aux autorités", "2025-03-31", false]),
    preuves: pr(["DOC-9091", "Rapport_Annuel_LCB-FT_2024.pdf", "picture_as_pdf", "2025-02-28"]),
    historique: h(["28/02/2025 12:05", "Secrétariat du Comité", "Résolution inscrite au registre", "gavel"], ["10/03/2025 14:40", "Mariama Ba", "Avancement porté à 80 %", "update"]),
    liens: liens(["ACT-LCB-014"], ["R-087"], ["POL-ETH-01", "POL-ETH-05"]),
  }),

  /* --- CR-2025-01 — 10/01/2025 --- */
  decision({
    reference: "DCR-2025-01",
    intitule: "Validation de la cartographie des risques résiduels T4 2024",
    type: "decision",
    seance: "CR-2025-01",
    porteur: "Direction des Risques",
    mandataire: P.kone,
    echeance: "2025-01-31",
    statut: "executee",
    avancement: 100,
    texte: "« Le Comité valide la cartographie des risques résiduels arrêtée au 31 décembre 2024 et demande sa présentation au Conseil d'Administration, en soulignant les deux risques critiques relatifs à la cybersécurité. »",
    vote: v(5, 0, 0, "Adopté à l'unanimité (5 voix Pour)"),
    livrables: l(["Cartographie des risques résiduels T4 2024", true], ["Note de synthèse au Conseil", true]),
    jalons: j(["Validation en séance", "2025-01-10", true], ["Publication dans le registre des risques", "2025-01-24", true]),
    preuves: pr(["DOC-9052", "Cartographie_Risques_T4_2024.pdf", "picture_as_pdf", "2025-01-24"]),
    historique: h(["10/01/2025 15:48", "Secrétariat du Comité", "Décision inscrite au registre", "gavel"], ["24/01/2025 10:05", "Moussa Koné", "Cartographie publiée ; décision exécutée", "task_alt"]),
    liens: liens([], ["R-052", "R-134"], ["POL-RISK-04"]),
  }),
  decision({
    reference: "DCR-2025-02",
    intitule: "Plan de retour sous le seuil d'appétence — cyber-résilience du core banking",
    type: "mandat",
    seance: "CR-2025-01",
    porteur: "Sécurité des SI (CISO)",
    mandataire: P.toure,
    echeance: "2025-02-28",
    statut: "en-cours",
    avancement: 55,
    texte: "« Constatant le dépassement du seuil d'appétence sur le risque de rançongiciel, le Comité mandate le CISO pour déployer des sauvegardes immuables hors site et conduire un test de restauration intégral avant le 28 février 2025. »",
    vote: v(5, 0, 0, "Adopté à l'unanimité (5 voix Pour)"),
    livrables: l(
      ["Solution de sauvegarde immuable Air-Gap déployée", true],
      ["Procès-verbal de test de restauration intégral", false],
      ["Note de retour sous le seuil d'appétence", false],
    ),
    jalons: j(["Adoption du mandat", "2025-01-10", true], ["Déploiement des sauvegardes immuables", "2025-02-07", true], ["Test de restauration intégral", "2025-02-28", false]),
    preuves: pr(["DOC-9060", "Recette_Sauvegarde_AirGap.pdf", "picture_as_pdf", "2025-02-07"]),
    historique: h(
      ["10/01/2025 16:10", "Secrétariat du Comité", "Mandat inscrit au registre", "gavel"],
      ["07/02/2025 18:02", "Koffi Touré", "Sauvegardes immuables en production", "update"],
      ["03/03/2025 08:30", "Govern One", "Échéance dépassée : relance automatique du porteur", "notification_important"],
    ),
    liens: liens(["ACT-CYBER-101"], ["R-052"], ["POL-SEC-01", "POL-SEC-04"]),
  }),
  decision({
    reference: "DCR-2025-03",
    intitule: "Limites de concentration sectorielle 2025",
    type: "decision",
    seance: "CR-2025-01",
    porteur: "Direction des Risques de Crédit",
    mandataire: P.kone,
    echeance: "2025-03-31",
    statut: "en-cours",
    avancement: 75,
    texte: "« Le Comité fixe les limites de concentration sectorielle pour l'exercice 2025, dont un plafond de 20 % des fonds propres effectifs sur le secteur agro-industriel, et demande leur paramétrage dans le système d'octroi avant la fin du premier trimestre. »",
    vote: v(5, 0, 0, "Adopté à l'unanimité (5 voix Pour)"),
    livrables: l(["Grille des limites sectorielles 2025", true], ["Paramétrage dans le système d'octroi", false], ["Rapport de revue du ratio de division des risques", false]),
    jalons: j(["Adoption en séance", "2025-01-10", true], ["Paramétrage des limites", "2025-03-14", true], ["Revue du ratio de division des risques", "2025-03-31", false]),
    preuves: pr(["DOC-9053", "Limites_Concentration_2025.xlsx", "table_chart", "2025-01-10"]),
    historique: h(["10/01/2025 16:32", "Secrétariat du Comité", "Décision inscrite au registre", "gavel"], ["14/03/2025 17:45", "Moussa Koné", "Limites paramétrées (avancement 75 %)", "update"]),
    liens: liens(["ACT-RSK-022"], ["R-119"], ["POL-RISK-03", "POL-RISK-01"]),
  }),

  /* --- CA-2024-S4 — 15/12/2024 --- */
  decision({
    reference: "D-2024-14",
    intitule: "Approbation du budget 2025 et du plan stratégique 2025-2027",
    type: "resolution",
    seance: "CA-2024-S4",
    porteur: "Direction Générale",
    mandataire: P.sow,
    echeance: "2024-12-31",
    statut: "executee",
    avancement: 100,
    texte: "« Le Conseil d'Administration approuve le budget de l'exercice 2025 et le plan stratégique 2025-2027 du Groupe, et charge la Direction Générale de leur déclinaison par filiale. »",
    vote: v(6, 1, 0, "Adopté (6 Pour, 1 Contre)"),
    livrables: l(["Budget 2025 approuvé", true], ["Déclinaison par filiale transmise", true]),
    jalons: j(["Adoption en séance", "2024-12-15", true], ["Notification aux filiales", "2024-12-20", true]),
    preuves: pr(["DOC-8990", "Budget_2025_Approuve.pdf", "picture_as_pdf", "2024-12-15"]),
    historique: h(["15/12/2024 11:20", "Secrétariat du Conseil", "Résolution inscrite au registre", "gavel"], ["20/12/2024 15:00", "Ibrahima Sow", "Budget notifié aux filiales ; résolution exécutée", "task_alt"]),
    liens: liens([], [], []),
  }),
  decision({
    reference: "D-2024-15",
    intitule: "Évaluation indépendante du fonctionnement du Conseil et de ses comités",
    type: "mandat",
    seance: "CA-2024-S4",
    porteur: "Secrétariat Général du Conseil",
    mandataire: P.faye,
    echeance: "2025-04-30",
    statut: "en-cours",
    avancement: 40,
    texte: "« En application de la Circulaire BCEAO n°04-2021, le Conseil mandate le Secrétariat Général pour confier à un cabinet indépendant l'évaluation de sa composition, de son fonctionnement et de celui de ses comités spécialisés. »",
    vote: v(7, 0, 0, "Adopté à l'unanimité"),
    livrables: l(["Sélection du cabinet indépendant", true], ["Questionnaires d'auto-évaluation des administrateurs", true], ["Rapport d'évaluation et plan d'amélioration", false]),
    jalons: j(["Sélection du cabinet", "2025-01-31", true], ["Entretiens individuels des administrateurs", "2025-03-28", false], ["Restitution au Conseil", "2025-04-30", false]),
    preuves: pr(["DOC-9012", "Lettre_Mission_Evaluation_Conseil.pdf", "picture_as_pdf", "2025-01-31"]),
    historique: h(["15/12/2024 11:40", "Secrétariat du Conseil", "Mandat inscrit au registre", "gavel"], ["31/01/2025 10:00", "Ousmane Faye", "Cabinet retenu ; lettre de mission signée", "update"]),
    liens: liens([], ["R-014"], ["POL-GOV-01", "POL-GOV-03"]),
  }),
  decision({
    reference: "D-2024-16",
    intitule: "Mandat d'étude d'une augmentation de capital par apport en numéraire",
    type: "mandat",
    seance: "CA-2024-S4",
    porteur: "Direction Générale",
    mandataire: P.sow,
    echeance: "2025-03-31",
    statut: "en-cours",
    avancement: 85,
    texte: "« Le Conseil mandate le Directeur Général pour étudier les modalités d'une augmentation du capital social par apport en numéraire, en vue de renforcer les fonds propres de base au regard des exigences prudentielles de l'UMOA, et de lui soumettre un projet en session extraordinaire. »",
    vote: v(7, 0, 0, "Adopté à l'unanimité"),
    livrables: l(["Note d'opportunité et simulation des ratios prudentiels", true], ["Rapport du Conseil à l'assemblée (AUSCGIE)", true], ["Convocation de la session extraordinaire", true], ["Projet de résolutions", false]),
    jalons: j(["Note d'opportunité", "2025-02-14", true], ["Convocation de la séance CA-2025-E1", "2025-03-14", true], ["Remise du projet de résolutions", "2025-03-31", false]),
    preuves: pr(["DOC-9095", "Note_Augmentation_Capital_2025.pdf", "picture_as_pdf", "2025-03-14"]),
    historique: h(["15/12/2024 12:02", "Secrétariat du Conseil", "Mandat inscrit au registre", "gavel"], ["14/03/2025 09:00", "Ibrahima Sow", "Session extraordinaire du 22/04/2025 convoquée", "forward_to_inbox"]),
    liens: liens([], ["R-038"], []),
  }),
  decision({
    reference: "D-2024-17",
    intitule: "Renouvellement du mandat du commissaire aux comptes — recommandation à l'AGO",
    type: "recommandation",
    seance: "CA-2024-S4",
    porteur: "Secrétariat Général du Conseil",
    mandataire: P.faye,
    echeance: "2025-06-30",
    statut: "a-lancer",
    avancement: 0,
    texte: "« Le Conseil recommande à l'assemblée générale ordinaire le lancement d'un appel d'offres pour le renouvellement du mandat de commissaire aux comptes, conformément à l'Acte uniforme OHADA et sous réserve de l'agrément de la Commission Bancaire. »",
    vote: v(6, 0, 1, "Adopté (6 Pour, 1 Abstention)"),
    livrables: l(["Cahier des charges de l'appel d'offres", false], ["Rapport d'analyse des offres au Comité d'Audit", false], ["Projet de résolution pour l'AGO", false]),
    jalons: j(["Lancement de l'appel d'offres", "2025-04-15", false], ["Choix soumis à l'AGO", "2025-06-30", false]),
    preuves: [],
    historique: h(["15/12/2024 12:20", "Secrétariat du Conseil", "Recommandation inscrite au registre", "gavel"]),
    liens: liens([], [], ["POL-GOV-02"]),
  }),

  /* --- CAC-2024-04 — 28/11/2024 --- */
  decision({
    reference: "DCAC-2024-07",
    intitule: "Approbation de la Charte de l'Audit Interne v2.4",
    type: "decision",
    seance: "CAC-2024-04",
    porteur: "Direction de l'Audit Interne",
    mandataire: P.diop,
    echeance: "2024-12-31",
    statut: "executee",
    avancement: 100,
    texte: "« Le Comité approuve la Charte de l'Audit Interne v2.4 réaffirmant le rattachement fonctionnel de l'audit interne au Comité d'Audit et son accès sans restriction à l'ensemble des informations du Groupe. »",
    vote: v(4, 0, 0, "Adopté à l'unanimité (4 voix Pour)"),
    livrables: l(["Charte v2.4 signée", true], ["Campagne d'attestation lancée", true]),
    jalons: j(["Approbation en séance", "2024-11-28", true], ["Diffusion et attestation", "2024-12-16", true]),
    preuves: pr(["DOC-8961", "Charte_Audit_Interne_v2.4.pdf", "policy", "2024-11-28"]),
    historique: h(["28/11/2024 11:05", "Secrétariat du Comité", "Décision inscrite au registre", "gavel"], ["16/12/2024 09:40", "Fatou Diop", "Charte publiée ; décision exécutée", "task_alt"]),
    liens: liens([], [], ["POL-GOV-02"]),
  }),
  decision({
    reference: "DCAC-2024-08",
    intitule: "Revue indépendante des habilitations SWIFT Alliance",
    type: "recommandation",
    seance: "CAC-2024-04",
    porteur: "Habilitations SI",
    mandataire: P.bah,
    echeance: "2025-01-31",
    statut: "en-cours",
    avancement: 60,
    texte: "« Le Comité recommande une revue indépendante des habilitations à privilèges sur SWIFT Alliance et la levée de l'exception d'habilitation constatée lors de la mission d'audit, dans le respect du principe de séparation des tâches. »",
    vote: v(4, 0, 0, "Adopté à l'unanimité (4 voix Pour)"),
    livrables: l(["Extraction et revue des comptes à privilèges", true], ["Levée de l'exception d'habilitation", false], ["Attestation de conformité CSP SWIFT", false]),
    jalons: j(["Revue des comptes à privilèges", "2024-12-20", true], ["Levée de l'exception", "2025-01-31", false]),
    preuves: pr(["DOC-8975", "Revue_Habilitations_SWIFT_Dec2024.xlsx", "table_chart", "2024-12-20"]),
    historique: h(
      ["28/11/2024 11:40", "Secrétariat du Comité", "Recommandation inscrite au registre", "gavel"],
      ["03/02/2025 08:30", "Govern One", "Échéance dépassée : relance automatique du porteur", "notification_important"],
      ["28/02/2025 10:10", "Comité d'Audit", "Nouvelle échéance opérationnelle fixée au 30/03/2025 (ACT-SEC-037)", "event_repeat"],
    ),
    liens: liens(["ACT-SEC-037"], ["R-134"], ["POL-SEC-02"]),
  }),

  /* --- CR-2024-03 — 26/09/2024 --- */
  decision({
    reference: "DCR-2024-05",
    intitule: "Approbation de la Politique de Gestion du Risque de Liquidité v2.3",
    type: "decision",
    seance: "CR-2024-03",
    porteur: "Comité ALM / Trésorerie",
    mandataire: P.sarr,
    echeance: "2024-10-31",
    statut: "executee",
    avancement: 100,
    texte: "« Le Comité approuve la Politique de Gestion du Risque de Liquidité v2.3 intégrant les nouveaux indicateurs de liquidité à court terme et le plan de financement d'urgence actualisé. »",
    vote: v(5, 0, 0, "Adopté à l'unanimité (5 voix Pour)"),
    livrables: l(["Politique ALM v2.3 publiée", true]),
    jalons: j(["Approbation en séance", "2024-09-26", true], ["Publication", "2024-10-07", true]),
    preuves: pr(["DOC-8902", "Politique_Liquidite_ALM_v2.3.pdf", "policy", "2024-09-26"]),
    historique: h(["26/09/2024 16:20", "Secrétariat du Comité", "Décision inscrite au registre", "gavel"], ["07/10/2024 11:00", "Aïssatou Sarr", "Politique publiée ; décision exécutée", "task_alt"]),
    liens: liens([], [], ["POL-RISK-02"]),
  }),
  decision({
    reference: "DCR-2024-06",
    intitule: "Test annuel du plan de financement d'urgence (PFU)",
    type: "mandat",
    seance: "CR-2024-03",
    porteur: "Comité ALM / Trésorerie",
    mandataire: P.sarr,
    echeance: "2025-04-15",
    statut: "a-lancer",
    avancement: 0,
    texte: "« Le Comité mandate la Trésorerie Groupe pour conduire un test annuel du plan de financement d'urgence simulant un retrait massif de dépôts, et lui en présenter les résultats avant la déclaration trimestrielle de liquidité. »",
    vote: v(5, 0, 0, "Adopté à l'unanimité (5 voix Pour)"),
    livrables: l(["Scénario de stress de liquidité validé", false], ["Rapport de test du PFU", false]),
    jalons: j(["Validation du scénario", "2025-03-28", false], ["Exécution du test", "2025-04-15", false]),
    preuves: [],
    historique: h(["26/09/2024 16:45", "Secrétariat du Comité", "Mandat inscrit au registre", "gavel"]),
    liens: liens(["ACT-REG-009"], [], ["POL-RISK-02"]),
  }),
];

const INSTANCES: { id: InstanceId; libelle: string; court: string }[] = [
  { id: "ca", libelle: "Conseil d'Administration", court: "C.A." },
  { id: "audit", libelle: "Comité d'Audit & Conformité", court: "Comité Audit" },
  { id: "risques", libelle: "Comité des Risques", court: "Comité Risques" },
];

export const registreDecisions: RegistreDecisions = {
  dateReference: "2025-03-15",
  horizonJours: 30,
  instances: INSTANCES,
  types: [
    { id: "decision", libelle: "Décision" },
    { id: "mandat", libelle: "Mandat" },
    { id: "resolution", libelle: "Résolution" },
    { id: "recommandation", libelle: "Recommandation" },
  ],
  statuts: [
    { id: "a-lancer", libelle: "À lancer" },
    { id: "en-cours", libelle: "En cours" },
    { id: "en-retard", libelle: "En retard" },
    { id: "executee", libelle: "Exécutée" },
  ],
  seances: SEANCES,
  decisions: DECISIONS,
  registre: {
    identifiant: "BCEAO/DK-2025-CA-001",
    mention: "Registre tenu conformément à l'Acte uniforme OHADA (AUSCGIE) et à la Circulaire BCEAO n°04-2021 ; chaque inscription est horodatée et chaînée par hachage SHA-256.",
  },
};
