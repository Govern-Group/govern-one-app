import type {
  AttestationDirection,
  CategoriePolitiqueId,
  DetailPolitique,
  EspacePolitiques,
  EspaceReunions,
  EtapeValidation,
  ExigenceLiee,
  Politique,
  PorteePolitique,
  SousSectionGouvernance,
  StatutPolitique,
} from "@/types/gouvernance";

/** Sous-sections du module Gouvernance (onglets communs). */
export const sousSections: SousSectionGouvernance[] = [
  { id: "instances", libelle: "Instances", icone: "account_balance", nombre: 4, href: "/gouvernance/instances" },
  { id: "reunions", libelle: "Réunions & Séances", icone: "event_note", nombre: 8, href: "/gouvernance/reunions" },
  { id: "decisions", libelle: "Décisions & Mandats", icone: "gavel", nombre: 18, href: "/gouvernance/decisions" },
  { id: "politiques", libelle: "Politiques & Chartes", icone: "policy", nombre: 24, href: "/gouvernance/politiques" },
  { id: "delegations", libelle: "Délégations de pouvoirs", icone: "assignment_ind", nombre: 6, href: "/gouvernance/delegations" },
];

/* ------------------------------------------------------------------ */
/* Réunions & séances — Groupe Atlantique, siège Sénégal (T1 2025)     */
/* ------------------------------------------------------------------ */

export const espaceReunions: EspaceReunions = {
  filtres: [
    { id: "toutes", libelle: "Toutes" },
    { id: "ca", libelle: "C.A." },
    { id: "audit", libelle: "Comité Audit" },
    { id: "risques", libelle: "Comité Risques" },
  ],
  seanceActiveId: "CA-2025-S1",
  registre: {
    titre: "Registre Unique des Délibérations",
    texte: "Enregistré sous l'identifiant légal BCEAO/DK-2025-CA-001. Intégrité cryptographique assurée par hachage séquentiel SHA-256.",
  },
  seances: [
    {
      id: "CA-2025-S1",
      reference: "CA-2025-S1",
      instance: "ca",
      nature: "Session Ordinaire",
      titre: "Conseil d'Administration — Session Ordinaire T1 2025",
      statut: "en-cours",
      dateCourte: "Aujourd'hui",
      lignesCarte: [
        { icone: "calendar_today", texte: "15 Mars 2025 • 09:00 - 13:30" },
        { icone: "meeting_room", texte: "Salle Walo (Dakar) & Salon Virtuel" },
      ],
      piedCarte: { gauche: "Quorum 85,7% atteint", droite: "6 points ODJ" },
      piedEnBandeau: true,
      plageHoraire: "15 Mars 2025 • 09:00 - 13:30 GMT",
      lieu: "Salle Walo & Visio WebRTC",
      president: "M. Babacar Ndiaye",
      secretaire: "Mme Adesuwa Okonkwo",
      dossier: "Dossier préparatoire (PDF/A - 42 Mo)",
      quorum: { presents: 6, total: 7, seuil: 50, reference: "Conforme Statuts & Circulaire BCEAO n°04-2021 Art. 22" },
      participants: [
        { initiales: "BN", nom: "Babacar Ndiaye", role: "Président du Conseil", avatar: "primaire", emargement: { icone: "check_circle", texte: "Émargé à 08:55 (Siège)", ton: "secondaire" } },
        { initiales: "AT", nom: "Aminata Touré", role: "Administratrice Indépendante", avatar: "teinte", emargement: { icone: "check_circle", texte: "Émargée à 09:02 (Siège)", ton: "secondaire" } },
        { initiales: "JM", nom: "Jean-Luc Mensah", role: "Actionnaire Majoritaire", avatar: "neutre", emargement: { icone: "badge", texte: "Représenté (Mandat à B. Ndiaye)", ton: "neutre", iconePrimaire: true } },
        { initiales: "MB", nom: "Mariama Ba", role: "Prés. Comité d'Audit", avatar: "secondaire", emargement: { icone: "videocam", texte: "Émargée (Visio sécurisée)", ton: "secondaire" } },
        { initiales: "MK", nom: "Moussa Koné", role: "Administrateur Exécutif", avatar: "fort", emargement: { icone: "check_circle", texte: "Émargé à 08:58 (Siège)", ton: "secondaire" } },
        { initiales: "SL", nom: "Sophie Lambert", role: "Commissaire aux Comptes (CAC)", avatar: "attenue", emargement: { icone: "visibility", texte: "Observatrice consultative", ton: "neutre" } },
      ],
      points: [
        {
          numero: 1,
          titre: "Approbation du procès-verbal de la séance ordinaire du 15 décembre 2024",
          statut: "Exécuté",
          statutTon: "fixe",
          document: { nom: "PV-CA-2024-12-15-vFinal.pdf", mention: "(Signé eIDAS)" },
          vote: "Adopté à l'unanimité (7 voix Pour, 0 Contre, 0 Abstention)",
          pieces: [],
        },
        {
          numero: 2,
          titre: "Examen du rapport de conformité prudentielle T4 2024 & Recommandations BCEAO",
          statut: "En délibération",
          statutTon: "conteneur",
          rapporteur: { nom: "Mme Adesuwa Okonkwo (RCCI)", complement: "Durée : 45 min" },
          pieces: [
            { nom: "Rapport_Conformite_T4_2024.pdf", taille: "3.4 Mo", icone: "picture_as_pdf" },
            { nom: "Synthese_Ecarts_BCEAO.xlsx", taille: "1.1 Mo", icone: "table_chart" },
          ],
          decision: {
            reference: "D-2025-01",
            titre: "Mandat de remédiation prudentielle",
            vote: "Adopté (6 Pour, 1 Abstention)",
            voteIcone: "thumb_up",
            texte:
              "« Le Conseil d'Administration donne mandat formel à la Direction Générale et à la Direction de la Conformité d'adresser sous un délai impératif de 15 jours calendaires le plan d'actions correctif détaillé au Secrétariat Général de la Commission Bancaire de l'UMOA. »",
            porteur: "Direction Générale & RCCI",
            echeance: "31 Mars 2025",
            echeanceAlerte: true,
            statutApplication: "En cours d'exécution",
          },
        },
        {
          numero: 3,
          titre: "Adoption de la nouvelle Politique Groupe de Gestion des Risques Tiers & Sous-traitance",
          statut: "Adopté avec réserve",
          statutTon: "fixe",
          rapporteur: { nom: "M. Koffi Touré (Chief Risk Officer)", complement: "Cadre DORA & BCEAO" },
          pieces: [{ nom: "Politique_Tiers_v3.0_Draft.pdf", taille: "5.8 Mo", icone: "policy" }],
          decision: {
            reference: "D-2025-02",
            titre: "Validation sous clause d'audit inopiné Cloud",
            vote: "Adopté à l'unanimité",
            voteIcone: "check",
            texte:
              "« Approbation de la Politique Groupe sous réserve expresse de l'incorporation d'une clause contractuelle de droit d'audit inopiné et de réversibilité opérationnelle immédiate pour l'ensemble des prestataires informatiques hébergeant des données financières critiques. »",
            porteur: "Direction des Risques & DSI",
            echeance: "15 Avril 2025",
            statutApplication: "Amendement en rédaction",
          },
        },
        {
          numero: 4,
          titre: "Examen du budget d'investissement IT",
          statut: "Inscrit",
          statutTon: "neutre",
          rapporteur: { nom: "M. Babacar Ndiaye (Directeur SI & Télécoms)", complement: "Durée : 30 min" },
          pieces: [{ nom: "Budget_Investissement_IT_2025.xlsx", taille: "0.9 Mo", icone: "table_chart" }],
        },
        {
          numero: 5,
          titre: "Point sur les litiges prud'homaux",
          statut: "Inscrit",
          statutTon: "neutre",
          rapporteur: { nom: "Direction Juridique", complement: "Séance à huis clos" },
          pieces: [],
        },
        { numero: 6, titre: "Questions diverses", statut: "Inscrit", statutTon: "neutre", pieces: [] },
      ],
      pointsVisibles: 3,
      empreinte: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      synchronisation: "15/03/2025 11:42:09 UTC",
      conformite: "Conforme OHADA (Acte Uniforme Sociétés Commerciales) & Circulaire BCEAO n°04-2021",
    },
    {
      id: "CAC-2025-02",
      reference: "CAC-2025-02",
      instance: "audit",
      nature: "Revue annuelle",
      titre: "Comité d'Audit et de Conformité — Revue annuelle",
      statut: "pv-scelle",
      dateCourte: "28 Fév. 2025",
      lignesCarte: [{ icone: "pin_drop", texte: "Siège Dakar (Salle Teranga)" }],
      piedCarte: { gauche: "4 décisions actées", droite: "eIDAS certifié", droiteIcone: "lock", droiteMiseEnAvant: true },
      plageHoraire: "28 Fév. 2025 • 10:00 - 12:30 GMT",
      lieu: "Siège Dakar (Salle Teranga)",
      president: "Mme Mariama Ba",
      secretaire: "Mme Adesuwa Okonkwo",
      dossier: "Dossier préparatoire (PDF/A - 18 Mo)",
      quorum: { presents: 4, total: 4, seuil: 50, reference: "Conforme Charte du Comité d'Audit & Circulaire BCEAO n°04-2021" },
      participants: [
        { initiales: "MB", nom: "Mariama Ba", role: "Prés. Comité d'Audit", avatar: "secondaire", emargement: { icone: "check_circle", texte: "Émargée à 09:56 (Siège)", ton: "secondaire" } },
        { initiales: "AT", nom: "Aminata Touré", role: "Administratrice Indépendante", avatar: "teinte", emargement: { icone: "check_circle", texte: "Émargée à 09:58 (Siège)", ton: "secondaire" } },
        { initiales: "AO", nom: "Adesuwa Okonkwo", role: "RCCI • Dir. Conformité", avatar: "primaire", emargement: { icone: "check_circle", texte: "Émargée à 09:50 (Siège)", ton: "secondaire" } },
        { initiales: "SL", nom: "Sophie Lambert", role: "Commissaire aux Comptes (CAC)", avatar: "attenue", emargement: { icone: "videocam", texte: "Émargée (Visio sécurisée)", ton: "secondaire" } },
      ],
      points: [
        { numero: 1, titre: "Bilan annuel du plan d'audit interne 2024", statut: "Exécuté", statutTon: "fixe", vote: "Pris acte à l'unanimité", pieces: [] },
        { numero: 2, titre: "Revue des recommandations d'audit en retard", statut: "Exécuté", statutTon: "fixe", vote: "Adopté à l'unanimité (4 voix Pour)", pieces: [] },
        { numero: 3, titre: "Approbation du plan d'audit 2025", statut: "Exécuté", statutTon: "fixe", vote: "Adopté à l'unanimité (4 voix Pour)", pieces: [] },
        { numero: 4, titre: "Rapport annuel de conformité LCB-FT", statut: "Exécuté", statutTon: "fixe", vote: "Adopté à l'unanimité (4 voix Pour)", pieces: [] },
      ],
      pointsVisibles: 4,
      empreinte: "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
      synchronisation: "28/02/2025 13:05:44 UTC",
      conformite: "Conforme OHADA (Acte Uniforme Sociétés Commerciales) & Circulaire BCEAO n°04-2021",
    },
    {
      id: "CR-2025-01",
      reference: "CR-2025-01",
      instance: "risques",
      nature: "Session Ordinaire",
      titre: "Comité des Risques — Examen cartographie T4",
      statut: "pv-signe",
      dateCourte: "10 Jan. 2025",
      lignesCarte: [{ icone: "videocam", texte: "Séance 100% Visioconférence" }],
      piedCarte: { gauche: "3 décisions actées", droite: "Quorum 100%" },
      plageHoraire: "10 Jan. 2025 • 15:00 - 17:00 GMT",
      lieu: "Visioconférence sécurisée",
      president: "Mme Aminata Touré",
      secretaire: "M. Moussa Koné",
      dossier: "Dossier préparatoire (PDF/A - 24 Mo)",
      quorum: { presents: 5, total: 5, seuil: 50, reference: "Conforme Charte du Comité des Risques & Circulaire BCEAO n°04-2021" },
      participants: [
        { initiales: "AT", nom: "Aminata Touré", role: "Prés. Comité des Risques", avatar: "teinte", emargement: { icone: "videocam", texte: "Émargée (Visio sécurisée)", ton: "secondaire" } },
        { initiales: "MK", nom: "Moussa Koné", role: "Dir. Risques de Crédit", avatar: "fort", emargement: { icone: "videocam", texte: "Émargé (Visio sécurisée)", ton: "secondaire" } },
        { initiales: "KT", nom: "Koffi Touré", role: "CISO • Sécurité SI", avatar: "neutre", emargement: { icone: "videocam", texte: "Émargé (Visio sécurisée)", ton: "secondaire" } },
        { initiales: "AO", nom: "Adesuwa Okonkwo", role: "RCCI • Dir. Conformité", avatar: "primaire", emargement: { icone: "videocam", texte: "Émargée (Visio sécurisée)", ton: "secondaire" } },
        { initiales: "MB", nom: "Mariama Ba", role: "Resp. Pôle LCB-FT", avatar: "secondaire", emargement: { icone: "videocam", texte: "Émargée (Visio sécurisée)", ton: "secondaire" } },
      ],
      points: [
        { numero: 1, titre: "Examen de la cartographie des risques résiduels T4 2024", statut: "Exécuté", statutTon: "fixe", vote: "Adopté à l'unanimité (5 voix Pour)", pieces: [] },
        { numero: 2, titre: "Revue des dépassements du seuil d'appétence", statut: "Exécuté", statutTon: "fixe", vote: "Adopté à l'unanimité (5 voix Pour)", pieces: [] },
        { numero: 3, titre: "Validation des limites de concentration sectorielle 2025", statut: "Exécuté", statutTon: "fixe", vote: "Adopté à l'unanimité (5 voix Pour)", pieces: [] },
      ],
      pointsVisibles: 3,
      empreinte: "2c26b46b68ffc68ff99b453c1d30413413422d706483bfa0f98a5e886266e7ae",
      synchronisation: "10/01/2025 17:21:30 UTC",
      conformite: "Conforme OHADA (Acte Uniforme Sociétés Commerciales) & Circulaire BCEAO n°04-2021",
    },
    {
      id: "CA-2025-E1",
      reference: "CA-2025-E1",
      instance: "ca",
      nature: "Session Extraordinaire",
      titre: "Conseil d'Administration — Session Extraordinaire",
      statut: "programmee",
      dateCourte: "22 Avr. 2025",
      lignesCarte: [{ icone: "forward_to_inbox", texte: "Convocations & ODJ transmis" }],
      piedCarte: { gauche: "Objet : Augmentation capital", droite: "J-38" },
      plageHoraire: "22 Avr. 2025 • 09:00 - 12:00 GMT",
      lieu: "Salle Walo & Visio WebRTC",
      president: "M. Babacar Ndiaye",
      secretaire: "Mme Adesuwa Okonkwo",
      dossier: "Dossier préparatoire (PDF/A - 12 Mo)",
      quorum: { presents: 0, total: 7, seuil: 50, reference: "Conforme Statuts & Acte Uniforme OHADA Art. 454" },
      participants: [],
      points: [
        {
          numero: 1,
          titre: "Projet d'augmentation du capital social par apport en numéraire",
          statut: "Inscrit",
          statutTon: "neutre",
          rapporteur: { nom: "Direction Générale", complement: "Durée : 60 min" },
          pieces: [{ nom: "Note_Augmentation_Capital_2025.pdf", taille: "2.7 Mo", icone: "picture_as_pdf" }],
        },
        { numero: 2, titre: "Modification corrélative des statuts", statut: "Inscrit", statutTon: "neutre", pieces: [] },
        { numero: 3, titre: "Pouvoirs pour formalités", statut: "Inscrit", statutTon: "neutre", pieces: [] },
      ],
      pointsVisibles: 3,
      empreinte: "fcde2b2edba56bf408601fb721fe9b5c338d10ee429ea04fae5511b68fbf8fb9",
      synchronisation: "15/03/2025 11:42:09 UTC",
      conformite: "Conforme OHADA (Acte Uniforme Sociétés Commerciales) & Circulaire BCEAO n°04-2021",
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Politiques & chartes                                                */
/* ------------------------------------------------------------------ */

/** Directions sous périmètre d'attestation (148 collaborateurs, siège Sénégal). */
const DIRECTIONS: [string, number][] = [
  ["Direction Générale & Organes", 12],
  ["Salle des Marchés & Trésorerie", 22],
  ["IT, Cyber & Opérations", 38],
  ["Réseau d'agences & Commercial", 76],
];
const ECARTS_DIRECTIONS = [8, 4, 1, -8];

const EXIGENCES: Record<CategoriePolitiqueId, ExigenceLiee[]> = {
  gov: [
    { icone: "assured_workload", iconeTon: "primary", titre: "Circulaire BCEAO n°04-2021 / WAMU", detail: "Gouvernance des établissements de crédit de l'UMOA" },
    { icone: "verified", iconeTon: "secondary", titre: "Acte Uniforme OHADA (AUSCGIE)", detail: "Fonctionnement des organes d'administration" },
  ],
  risk: [
    { icone: "assured_workload", iconeTon: "primary", titre: "Circulaire BCEAO n°04-2021 / WAMU", detail: "Dispositif de gestion des risques et appétence" },
    { icone: "verified", iconeTon: "secondary", titre: "Dispositif prudentiel Bâle II/III UMOA", detail: "Exigences de fonds propres et limites prudentielles" },
  ],
  sec: [
    { icone: "assured_workload", iconeTon: "primary", titre: "Circulaire BCEAO n°04-2021 / WAMU", detail: "Articles 38 & 42 : Gouvernance du SI et de la cybersécurité" },
    { icone: "verified", iconeTon: "secondary", titre: "ISO/IEC 27001:2022", detail: "Clause 5.2 : Politique de sécurité de l'information approuvée" },
  ],
  eth: [
    { icone: "assured_workload", iconeTon: "primary", titre: "Loi uniforme LCB-FT UEMOA", detail: "Obligations de vigilance et de déclaration à la CENTIF" },
    { icone: "verified", iconeTon: "secondary", titre: "Instruction BCEAO n°007-09-2017", detail: "Modalités d'application par les institutions financières" },
  ],
  rh: [
    { icone: "assured_workload", iconeTon: "primary", titre: "Circulaire BCEAO n°04-2021 / WAMU", detail: "Honorabilité, compétence et rémunération des dirigeants" },
    { icone: "verified", iconeTon: "secondary", titre: "Code du travail sénégalais", detail: "Information et consultation des représentants du personnel" },
  ],
};

function directionsDepuisTaux(taux: number): AttestationDirection[] {
  return DIRECTIONS.map(([direction, total], i) => {
    const pct = taux === 0 ? 0 : Math.min(100, Math.max(0, taux + ECARTS_DIRECTIONS[i]));
    return { direction, total, signes: Math.round((total * pct) / 100) };
  });
}

function circuitDepuisStatut(statut: StatutPolitique, approuveeLe: string): { circuit: EtapeValidation[]; etapeCourante: number } {
  const etapes: Omit<EtapeValidation, "etat">[] = [
    { titre: "1. Rédaction technique", date: "—", commentaire: "Propriétaire de la politique • Visa technique" },
    { titre: "2. Revue conformité RCCI", date: "—", commentaire: "Adesuwa Okonkwo • Conforme BCEAO 04-2021" },
    { titre: "3. Examen Comité spécialisé", date: "—", commentaire: "Avis du comité compétent" },
    { titre: "4. Approbation formelle Conseil", date: "—", commentaire: "Délibération du Conseil d'Administration" },
    { titre: "5. Diffusion & Attestation légale", date: "—", commentaire: "148 collaborateurs sous périmètre" },
  ];
  const courante = statut === "publiee" ? 6 : statut === "approbation" ? 4 : statut === "relecture" ? 2 : 1;
  return {
    etapeCourante: Math.min(courante, 5),
    circuit: etapes.map((e, i) => ({
      ...e,
      date: i + 1 < courante ? (i === 3 || i === 4 ? approuveeLe : "Validé") : i + 1 === courante ? "En cours" : "À venir",
      etat: i + 1 < courante ? "fait" : i + 1 === courante ? "en-cours" : "a-venir",
    })),
  };
}

const LIBELLES_STATUT_DETAIL: Record<StatutPolitique, string> = {
  publiee: "Publiée",
  approbation: "En approbation CA",
  relecture: "En relecture",
  brouillon: "Brouillon",
};

type Ligne = [code: string, titre: string, categorie: CategoriePolitiqueId, version: string, sponsor: string, statut: StatutPolitique, revue: string, attestation: number, portee: PorteePolitique, description: string, approuveeLe: string];

/** Construit une politique avec un détail cohérent avec son statut. */
function politique([code, titre, categorie, version, sponsor, statut, revue, attestation, portee, description, approuveeLe]: Ligne): Politique {
  const { circuit, etapeCourante } = circuitDepuisStatut(statut, approuveeLe);
  const detail: DetailPolitique = {
    description,
    statutDetail: LIBELLES_STATUT_DETAIL[statut],
    versions: version === "v1.0" ? "Versions (v1.0)" : `Versions (v1.0 à ${version.slice(1)})`,
    etapeCourante,
    circuit,
    attestation: {
      version: statut === "brouillon" ? `${version} non diffusée` : `${version} en cours`,
      campagne: "Campagne annuelle 2024-2025",
      mention: "Signature électronique eIDAS avec horodatage certifié RFC 3161.",
      directions: directionsDepuisTaux(attestation),
    },
    exigences: EXIGENCES[categorie],
  };
  return { code, titre, categorie, version, sponsor, statut, prochaineRevue: revue, attestation, portee, detail };
}

/** Politique de Sécurité des SI : détail exact de la maquette (en approbation au CA du 15/03/2025). */
const PSSI: Politique = {
  code: "POL-SEC-04",
  titre: "Politique de Sécurité des Systèmes d'Information (PSSI)",
  categorie: "sec",
  version: "v2.1",
  sponsor: "CISO / Dir. Risques",
  statut: "approbation",
  prochaineRevue: "30/04/2025",
  revueProche: true,
  attestation: 82,
  portee: "groupe",
  detail: {
    description: "Cadre unifié de cyber-gouvernance, contrôle d'accès cryptographique et résilience opérationnelle.",
    statutDetail: "En approbation CA",
    versions: "Versions (v1.0 à 2.1)",
    etapeCourante: 4,
    circuit: [
      { titre: "1. Rédaction technique", date: "10/01/2025", commentaire: "Bureau CISO • Visa technique formel", etat: "fait" },
      { titre: "2. Revue conformité RCCI", date: "25/01/2025", commentaire: "Adesuwa Okonkwo • Conforme BCEAO 04-2021", etat: "fait" },
      { titre: "3. Examen Comité des Risques", date: "14/02/2025", commentaire: "Avis favorable unanime (PV séance n°102)", etat: "fait" },
      { titre: "4. Approbation formelle Conseil", date: "En cours", commentaire: "À l'ordre du jour séance CA du 15/03/2025", etat: "en-cours" },
      { titre: "5. Diffusion & Attestation légale", date: "Post-séance", commentaire: "148 collaborateurs sous périmètre", etat: "a-venir" },
    ],
    attestation: {
      version: "v2.0 en cours",
      campagne: "Campagne annuelle 2024-2025",
      mention: "Signature électronique eIDAS avec horodatage certifié RFC 3161.",
      directions: [
        { direction: "Direction Générale & Organes", signes: 12, total: 12 },
        { direction: "Salle des Marchés & Trésorerie", signes: 21, total: 22 },
        { direction: "IT, Cyber & Opérations", signes: 35, total: 38 },
        { direction: "Réseau d'agences & Commercial", signes: 53, total: 76 },
      ],
    },
    exigences: EXIGENCES.sec,
  },
};

const LIGNES: Ligne[] = [
  ["POL-GOV-01", "Charte de Gouvernance du Conseil & des Comités Spécialisés", "gov", "v3.2", "CA / Secrétariat Général", "publiee", "15/12/2025", 96, "groupe", "Composition, attributions et fonctionnement du Conseil et de ses comités spécialisés.", "12/12/2024"],
  ["POL-ETH-02", "Code d'Éthique, Déontologie & Lutte Anti-Corruption", "eth", "v4.0", "Dir. Conformité (RCCI)", "publiee", "31/01/2026", 94, "groupe", "Principes déontologiques, prévention de la corruption et du trafic d'influence.", "30/01/2025"],
  ["POL-RISK-03", "Politique d'Appétit au Risque & Limites Prudentielles", "risk", "v2.0", "Comité Risques / CRO", "publiee", "15/06/2025", 91, "groupe", "Cadre d'appétence au risque, seuils de tolérance et limites prudentielles du Groupe.", "13/06/2024"],
  ["POL-EXT-05", "Politique de Gestion des Tiers & Prestataires Essentiels", "gov", "v1.3", "Achats & Conformité", "relecture", "15/05/2025", 64, "uemoa", "Sélection, évaluation et surveillance des tiers et prestataires de services essentiels.", "—"],
  ["POL-RH-01", "Politique de Rémunération des Dirigeants & Preneurs de Risques", "rh", "v1.0", "Comité des Rémunérations", "brouillon", "30/09/2025", 0, "groupe", "Principes de rémunération variable alignés sur la prise de risque et la performance durable.", "—"],
  ["POL-GOV-02", "Charte de l'Audit Interne", "gov", "v2.4", "Comité d'Audit", "publiee", "30/11/2025", 97, "groupe", "Mission, indépendance et pouvoirs de la fonction d'audit interne.", "28/11/2024"],
  ["POL-GOV-03", "Politique de Prévention des Conflits d'Intérêts des Administrateurs", "gov", "v1.6", "CA / Secrétariat Général", "publiee", "31/10/2025", 93, "groupe", "Identification, déclaration et gestion des conflits d'intérêts au sein des organes.", "24/10/2024"],
  ["POL-GOV-04", "Charte de la Fonction Conformité", "gov", "v3.0", "Dir. Conformité (RCCI)", "publiee", "31/12/2025", 95, "uemoa", "Rattachement, missions et moyens de la fonction conformité.", "12/12/2024"],
  ["POL-GOV-05", "Politique de Délégation de Pouvoirs & Signatures", "gov", "v2.2", "Direction Générale", "publiee", "30/06/2025", 90, "senegal", "Chaîne de délégations, plafonds d'engagement et régime de double signature.", "20/06/2024"],
  ["POL-RISK-01", "Politique Générale de Crédit & Octroi", "risk", "v5.1", "Dir. Risques de Crédit", "publiee", "31/07/2025", 92, "senegal", "Critères d'octroi, niveaux de délégation et suivi des engagements de crédit.", "18/07/2024"],
  ["POL-RISK-02", "Politique de Gestion du Risque de Liquidité (ALM)", "risk", "v2.3", "Comité ALM / Trésorerie", "publiee", "30/09/2025", 88, "groupe", "Pilotage de la liquidité, indicateurs ALM et plan de financement d'urgence.", "26/09/2024"],
  ["POL-RISK-04", "Politique de Gestion des Risques Opérationnels", "risk", "v1.8", "Comité Risques / CRO", "publiee", "31/08/2025", 87, "groupe", "Collecte des incidents, cartographie et plans de maîtrise des risques opérationnels.", "29/08/2024"],
  ["POL-RISK-05", "Politique de Provisionnement & Déclassement des Créances", "risk", "v2.0", "Dir. Financière & Risques", "publiee", "31/03/2026", 89, "uemoa", "Règles de déclassement et de provisionnement conformes au dispositif prudentiel UMOA.", "27/03/2025"],
  ["POL-SEC-01", "Politique de Continuité d'Activité (PCA/PSI)", "sec", "v3.1", "CISO / Dir. Opérations", "publiee", "31/10/2025", 86, "groupe", "Plans de continuité et de secours informatique, tests et gestion de crise.", "24/10/2024"],
  ["POL-SEC-02", "Politique de Gestion des Habilitations & Accès", "sec", "v2.5", "Resp. Habilitations SI", "publiee", "15/09/2025", 91, "senegal", "Attribution, revue périodique et révocation des droits d'accès au SI.", "12/09/2024"],
  ["POL-SEC-03", "Politique de Protection des Données Personnelles (CDP)", "sec", "v1.4", "DPO / Dir. Conformité", "publiee", "30/11/2025", 85, "senegal", "Traitements de données personnelles conformes à la loi sénégalaise et au RGPD.", "28/11/2024"],
  ["POL-SEC-05", "Politique de Recours au Cloud & Externalisation IT", "sec", "v1.1", "DSI / CISO", "publiee", "30/04/2026", 90, "groupe", "Conditions de recours au cloud, réversibilité et droit d'audit des prestataires.", "24/04/2025"],
  ["POL-ETH-01", "Politique LCB-FT & Connaissance Client (KYC)", "eth", "v6.0", "Resp. Pôle LCB-FT", "publiee", "30/06/2025", 96, "uemoa", "Vigilance client, profilage des risques LCB-FT et déclarations de soupçon.", "20/06/2024"],
  ["POL-ETH-03", "Politique Cadeaux, Invitations & Avantages", "eth", "v2.1", "Dir. Conformité (RCCI)", "publiee", "31/12/2025", 92, "groupe", "Seuils, déclaration et registre des cadeaux et invitations.", "12/12/2024"],
  ["POL-ETH-04", "Procédure d'Alerte Professionnelle", "eth", "v1.2", "Dir. Conformité (RCCI)", "publiee", "31/05/2025", 88, "groupe", "Canal de signalement, protection des lanceurs d'alerte et traitement des alertes.", "23/05/2024"],
  ["POL-ETH-05", "Politique de Sanctions Financières & Embargos", "eth", "v2.0", "Resp. Pôle LCB-FT", "publiee", "30/09/2025", 90, "uemoa", "Filtrage des listes de sanctions et gel des avoirs.", "26/09/2024"],
  ["POL-RH-02", "Politique d'Honorabilité & Compétence des Dirigeants", "rh", "v1.5", "Comité des Nominations", "publiee", "31/01/2026", 94, "groupe", "Évaluation de l'honorabilité et de la compétence des dirigeants et administrateurs.", "30/01/2025"],
  ["POL-RH-03", "Charte de Formation Réglementaire Obligatoire", "rh", "v1.3", "DRH / Conformité", "publiee", "31/12/2025", 89, "senegal", "Parcours de formation réglementaire obligatoires et suivi des attestations.", "12/12/2024"],
];

const politiques = LIGNES.map(politique);

export const espacePolitiques: EspacePolitiques = {
  kpis: {
    referentiel: { valeur: 24, mention: "100% à jour légal", enRevision: 3 },
    attestation: { taux: 89.4, variation: 5.2, seuil: 85 },
    echeances: { valeur: 4, mention: "Dont PSSI & Anti-Corruption", detail: "Charte Anti-Corruption & PSSI incluses" },
    nonAttestes: { valeur: 16, relance: "J-3 programmée" },
  },
  categories: [
    { id: "gov", option: "Gouvernance", etiquette: "Gouvernance" },
    { id: "risk", option: "Risques & Crédit", etiquette: "Risques & Crédit" },
    { id: "sec", option: "Sécurité & IT", etiquette: "Sécurité & IT" },
    { id: "eth", option: "Éthique & LCB-FT", etiquette: "Éthique & LCB-FT" },
    { id: "rh", option: "Ressources Humaines", etiquette: "RH & Rémunération" },
  ],
  statuts: [
    { id: "publiee", libelle: "Publiée" },
    { id: "approbation", libelle: "En approbation" },
    { id: "relecture", libelle: "En relecture" },
    { id: "brouillon", libelle: "Brouillon" },
  ],
  perimetres: [
    { id: "tous", libelle: "Périmètre : Sénégal" },
    { id: "groupe", libelle: "Groupe Atlantique (Holding)" },
    { id: "uemoa", libelle: "Toutes filiales UEMOA" },
  ],
  // Ordre de la maquette : la PSSI en deuxième position.
  politiques: [politiques[0], PSSI, ...politiques.slice(1)],
  politiqueActiveCode: "POL-SEC-04",
  parPage: 6,
  pied: {
    reference: "REF-GOV-2025-Q1",
    synchronisation: "2025-02-28 14:32:00 UTC",
    mention: "Traçabilité intégrale horodatée (SHA-256) • Archivage probatoire eIDAS conforme aux règles UEMOA/BCEAO n°04-2021.",
  },
};
