import type { EspaceGovernAI } from "@/types/govern-ai";

/** Espace conversationnel Govern AI (Filiale Sénégal, corpus prudentiel UEMOA). */
export const espaceGovernAI: EspaceGovernAI = {
  notice: {
    titre: "Notice de Conformité & Sécurité Juridique",
    zone: "UEMOA / BCEAO",
    texte:
      "Les réponses ne constituent pas un avis juridique. Vos données d'audit bancaire ne sont jamais exploitées pour l'entraînement des modèles.",
  },
  usage: { utilisees: 124, quota: 500, modele: "Llama 3 70B", securite: "GRC-Secured", hebergement: "Zone UEMOA (Dakar Tier-III)", chiffrement: "AES-256" },
  totalSessions: 18,
  sessions: [
    {
      id: "S-018",
      titre: "Obligations BCEAO contrôle conformité",
      groupe: "Aujourd'hui",
      meta: "14:32 UTC · Contrôle de conformité",
      reference: "Circulaire 04-2021/CB",
      question: "Quelles obligations BCEAO s'appliquent au contrôle de la conformité au sein d'un établissement de crédit ?",
    },
    {
      id: "S-017",
      titre: "Cartographie RCM vs Circulaire 04-2021",
      groupe: "Aujourd'hui",
      meta: "11:15 UTC · Matrice des risques",
      question: "Comment rapprocher notre matrice risques-contrôles (RCM) des exigences de la Circulaire 04-2021 ?",
    },
    {
      id: "S-016",
      titre: "Analyse d'écart DORA vs PCA Banque Centrale",
      groupe: "Hier",
      meta: "16:40 UTC · Cyber-résilience",
      question: "Quels écarts entre le règlement DORA et nos exigences de PCA Banque Centrale pour le Bureau Paris ?",
    },
    {
      id: "S-015",
      titre: "Synthèse des seuils de déclaration CENTIF",
      groupe: "Hier",
      meta: "09:12 UTC · Lutte Anti-Blanchiment",
      question: "Quels sont les seuils de déclaration à la CENTIF applicables à la Filiale Sénégal ?",
    },
    {
      id: "S-014",
      titre: "Contrôles clés sur l'externalisation cloud",
      groupe: "7 derniers jours",
      meta: "14 Mars · Risques opérationnels",
      question: "Quels contrôles clés mettre en place sur l'externalisation cloud de nos systèmes bancaires ?",
    },
    {
      id: "S-013",
      titre: "Politique de gestion des conflits d'intérêts",
      groupe: "7 derniers jours",
      meta: "12 Mars · Déontologie CODIR",
      question: "Que doit contenir la politique de gestion des conflits d'intérêts présentée au CODIR ?",
    },
  ],
  capacites: [
    { id: "recherche", libelle: "Recherche réglementaire", active: true },
    { id: "synthese", libelle: "Synthèse prudentielle", active: true },
    { id: "mapping", libelle: "Aide au mapping RCM", active: true },
    { id: "gap", libelle: "Analyse d'écarts (Gap)", active: true },
    { id: "audit-pieces", libelle: "Audit sur pièces", active: false },
    { id: "redaction", libelle: "Rédaction politique", active: false },
  ],
  habilitation: "Habilitation RBAC : Rôle RCCI / Auditeur Senior requis pour débloquer les fonctions de génération documentaire directe.",
  conversation: {
    titre: "Obligations BCEAO applicables au contrôle de conformité",
    date: "18 Mars 2025 à 14:32 UTC",
    corpus: "Corpus Prudentiel UEMOA (Circulaire 04-2021/CB)",
    messages: [
      {
        id: "M-1",
        role: "utilisateur",
        auteur: "Adesuwa Okonkwo (RCCI)",
        initiales: "AO",
        heure: "14:32:05",
        texte: "Quelles obligations BCEAO s'appliquent au contrôle de la conformité au sein d'un établissement de crédit ?",
      },
      {
        id: "M-2",
        role: "assistant",
        meta: "14:32:12 UTC · Latence 1.4s · 840 tokens",
        introduction: [
          { texte: "Dans le cadre du dispositif prudentiel unifié de l'UEMOA (notamment la " },
          { texte: "Circulaire BCEAO n°04-2021/CB/C", style: "fort" },
          { texte: " relative au gouvernement d'entreprise et au contrôle interne), le contrôle de la conformité repose sur 4 exigences majeures :" },
        ],
        obligations: [
          {
            citation: 1,
            titre: "Indépendance statutaire et rattachement hiérarchique du RCCI",
            statut: "valide",
            statutLibelle: "Mapping validé",
            texte:
              "L'établissement assujetti doit obligatoirement désigner un Responsable de la Conformité et du Contrôle Interne doté d'une autonomie complète vis-à-vis des lignes opérationnelles commerciales. La fonction dispose d'un accès direct et périodique au Conseil d'Administration et au Comité d'Audit.",
          },
          {
            citation: 2,
            titre: "Dispositif formel de veille et cartographie des risques de non-conformité",
            statut: "suggestion",
            statutLibelle: "Suggestion IA (À valider)",
            texte:
              "Obligation de maintenir un registre exhaustif et actualisé recensant l'ensemble des textes légaux, circulaires et instructions prudentielles applicables, assorti d'une matrice d'impact financier, réputationnel et de sanctions administratives.",
          },
          {
            citation: 3,
            titre: "Procédure formalisée d'approbation préalable des nouveaux produits (NAP)",
            statut: "valide",
            statutLibelle: "Mapping validé",
            texte:
              "Tout nouveau produit financier, service bancaire numérique ou partenariat de distribution externalisé doit impérativement faire l'objet d'un avis conforme écrit de la fonction conformité avant sa mise en production commerciale.",
          },
          {
            citation: 4,
            titre: "Programme permanent de formation et sensibilisation LBC/FT",
            statut: "suggestion",
            statutLibelle: "Suggestion IA",
            texte:
              "Déploiement obligatoire d'un plan annuel certifié de formation pour 100% des collaborateurs exposés, traçabilité des évaluations et reporting trimestriel direct aux autorités de tutelle.",
          },
        ],
        recommandation: {
          titre: "Recommandation opérationnelle Govern One :",
          segments: [
            { texte: "Les obligations [1] et [3] sont d'ores et déjà cartographiées dans votre Plan de Conformité (" },
            { texte: "OBL-BCEAO-04.1", style: "code", href: "/plan-conformite" },
            { texte: " et " },
            { texte: "OBL-BCEAO-04.3", style: "code", href: "/plan-conformite" },
            { texte: "). L'obligation [2] nécessite l'association d'une preuve probatoire mise à jour avant l'audit BCEAO T2 2025." },
          ],
        },
      },
    ],
  },
  sources: [
    {
      citation: 1,
      titre: "Circulaire BCEAO n°04-2021/CB/C",
      badge: "PDF Certifié",
      chapitre: "Titre III — De l'organisation du contrôle interne, Chapitre 2 : Du contrôle de la conformité",
      article: "Article 42 (Alinéas 1 à 4) — Date d'application : 01/01/2022",
      extrait:
        "« Les établissements assujettis sont tenus de mettre en place une fonction permanente et indépendante de contrôle de la conformité. Le responsable de cette fonction ne peut exercer aucune activité opérationnelle génératrice de revenus. Il dispose d'un droit d'accès direct et sans restriction à l'ensemble des informations, procès-verbaux, contrats et systèmes d'information nécessaires à l'accomplissement de sa mission. Il informe directement le Conseil d'Administration ou le Comité d'Audit de tout dysfonctionnement majeur constaté. »",
      journal: "Journal Officiel BCEAO / Commission Bancaire",
      reference: "Réf. BCEAO-CB-2021-04-A42",
      statut: "100% En vigueur",
      force: "Contraignant (Art. 89)",
      revue: "PwC / Barreau 12/01/2025",
      pages: 48,
      objets: [
        { type: "Obligation", icone: "task_alt", ton: "secondary", code: "OBL-BCEAO-04.1", href: "/plan-conformite" },
        { type: "Contrôle clé", icone: "rule", ton: "secondary", code: "CTRL-CONF-008", href: "/controle-interne/matrice" },
        { type: "Risque résiduel", icone: "warning", ton: "error", code: "R-014 (Indépendance)", href: "/risques/R-014" },
      ],
    },
    {
      citation: 2,
      titre: "Circulaire BCEAO n°04-2021/CB/C",
      badge: "PDF Certifié",
      chapitre: "Titre III — De l'organisation du contrôle interne, Chapitre 2 : Du contrôle de la conformité",
      article: "Article 44 (Alinéas 1 et 2) — Date d'application : 01/01/2022",
      extrait:
        "« La fonction de conformité tient à jour un inventaire des textes législatifs et réglementaires applicables à l'établissement. Elle procède à l'identification et à l'évaluation des risques de non-conformité et en rend compte périodiquement à l'organe délibérant. »",
      journal: "Journal Officiel BCEAO / Commission Bancaire",
      reference: "Réf. BCEAO-CB-2021-04-A44",
      statut: "100% En vigueur",
      force: "Contraignant (Art. 89)",
      revue: "PwC / Barreau 12/01/2025",
      pages: 48,
      objets: [
        { type: "Obligation", icone: "task_alt", ton: "secondary", code: "OBL-BCEAO-04.2", href: "/plan-conformite" },
        { type: "Contrôle clé", icone: "rule", ton: "secondary", code: "CTRL-CONF-011", href: "/controle-interne/matrice" },
        { type: "Risque résiduel", icone: "warning", ton: "error", code: "R-052 (Veille)", href: "/risques/R-052" },
      ],
    },
    {
      citation: 3,
      titre: "Circulaire BCEAO n°04-2021/CB/C",
      badge: "PDF Certifié",
      chapitre: "Titre III — De l'organisation du contrôle interne, Chapitre 2 : Du contrôle de la conformité",
      article: "Article 46 (Alinéa 1) — Date d'application : 01/01/2022",
      extrait:
        "« Tout nouveau produit ou toute modification significative d'un produit existant fait l'objet d'un avis écrit préalable de la fonction de conformité, versé au dossier d'approbation soumis à la Direction Générale. »",
      journal: "Journal Officiel BCEAO / Commission Bancaire",
      reference: "Réf. BCEAO-CB-2021-04-A46",
      statut: "100% En vigueur",
      force: "Contraignant (Art. 89)",
      revue: "PwC / Barreau 12/01/2025",
      pages: 48,
      objets: [
        { type: "Obligation", icone: "task_alt", ton: "secondary", code: "OBL-BCEAO-04.3", href: "/plan-conformite" },
        { type: "Contrôle clé", icone: "rule", ton: "secondary", code: "CTRL-CONF-014", href: "/controle-interne/matrice" },
      ],
    },
    {
      citation: 4,
      titre: "Instruction BCEAO n°007-09-2017",
      badge: "PDF Certifié",
      chapitre: "Chapitre IV — Des obligations de vigilance, Section 3 : De la formation du personnel",
      article: "Article 21 — Date d'application : 01/10/2017",
      extrait:
        "« Les institutions financières mettent en œuvre des programmes de formation continue destinés à sensibiliser leurs personnels aux obligations de lutte contre le blanchiment de capitaux et le financement du terrorisme. »",
      journal: "Journal Officiel BCEAO / CENTIF",
      reference: "Réf. BCEAO-INS-2017-007-A21",
      statut: "100% En vigueur",
      force: "Contraignant (Art. 89)",
      revue: "PwC / Barreau 12/01/2025",
      pages: 32,
      objets: [
        { type: "Obligation", icone: "task_alt", ton: "secondary", code: "OBL-LBCFT-02.4", href: "/plan-conformite" },
        { type: "Contrôle clé", icone: "rule", ton: "secondary", code: "CTRL-LBC-021", href: "/controle-interne/matrice" },
      ],
    },
  ],
  perimetres: ["Circulaire 04-2021 + FATF/CENTIF", "Circulaire 04-2021", "Règlement COBAC R-2016/04", "Dispositif LBC/FT UEMOA"],
  couverture: {
    titre: "Couverture réglementaire Filiale Sénégal",
    pourcentage: 88.4,
    libelle: "Conformité Circulaire 04-2021",
    detail: "14 exigences auditées · 2 plans d'action en cours",
  },
  reponses: [
    {
      motsCles: ["preuve", "audit", "t2"],
      reponse: {
        introduction: [
          { texte: "Pour l'audit BCEAO T2 2025, la preuve attendue sur l'obligation [2] est le " },
          { texte: "registre de veille réglementaire daté et validé", style: "fort" },
          { texte: ", accompagné de la cartographie des risques de non-conformité présentée au Comité d'Audit." },
        ],
        obligations: [],
        recommandation: {
          titre: "Action proposée :",
          segments: [
            { texte: "Associer le registre à l'obligation " },
            { texte: "OBL-BCEAO-04.2", style: "code", href: "/plan-conformite" },
            { texte: " et rattacher le risque " },
            { texte: "R-052", style: "code", href: "/risques/R-052" },
            { texte: " avant le 30/06/2025." },
          ],
        },
        suggestions: ["Quels contrôles clés couvrent l'indépendance du RCCI ?", "Résume les écarts restants sur la Circulaire 04-2021"],
      },
    },
    {
      motsCles: ["contrôle", "controle", "indépendance", "rcci", "ctrl"],
      reponse: {
        introduction: [
          { texte: "L'indépendance du RCCI est couverte par le contrôle clé " },
          { texte: "CTRL-CONF-008", style: "code", href: "/controle-interne/matrice" },
          { texte: " (revue annuelle du rattachement hiérarchique et des accès au Comité d'Audit), testé efficace au T4 2024." },
        ],
        obligations: [],
        recommandation: {
          titre: "Point de vigilance :",
          segments: [
            { texte: "Le risque résiduel " },
            { texte: "R-014", style: "code", href: "/risques/R-014" },
            { texte: " reste coté « Élevé » tant que le cumul de fonctions opérationnelles n'est pas levé à la Filiale Cameroun." },
          ],
        },
        suggestions: ["Quelle preuve fournir pour l'audit BCEAO T2 2025 ?", "Résume les écarts restants sur la Circulaire 04-2021"],
      },
    },
    {
      motsCles: ["écart", "ecart", "gap", "synthèse", "résume", "resume"],
      reponse: {
        introduction: [
          { texte: "Sur les 14 exigences de la Circulaire 04-2021 auditées pour la Filiale Sénégal, " },
          { texte: "12 sont conformes (88.4%)", style: "fort" },
          { texte: ". Deux écarts restent ouverts, chacun suivi par un plan d'action." },
        ],
        obligations: [],
        recommandation: {
          titre: "Suivi :",
          segments: [
            { texte: "Consultez les plans d'action rattachés à " },
            { texte: "OBL-BCEAO-04.2", style: "code", href: "/plan-conformite" },
            { texte: " et " },
            { texte: "OBL-LBCFT-02.4", style: "code", href: "/plan-conformite" },
            { texte: " dans le Plan de Conformité." },
          ],
        },
        suggestions: ["Quelle preuve fournir pour l'audit BCEAO T2 2025 ?", "Quels contrôles clés couvrent l'indépendance du RCCI ?"],
      },
    },
  ],
  reponseParDefaut: {
    introduction: [
      { texte: "Votre question a été analysée sur le périmètre sélectionné. Les textes les plus pertinents sont la " },
      { texte: "Circulaire BCEAO n°04-2021/CB/C", style: "fort" },
      { texte: " (articles 42 à 46) et les recommandations FATF transposées par la CENTIF. Une revue humaine par la fonction conformité est requise avant tout usage opposable." },
    ],
    obligations: [],
    suggestions: [
      "Quelle preuve fournir pour l'audit BCEAO T2 2025 ?",
      "Quels contrôles clés couvrent l'indépendance du RCCI ?",
      "Résume les écarts restants sur la Circulaire 04-2021",
    ],
  },
};
