/** Fragment de texte enrichi d'une réponse Govern AI. */
export type Segment = {
  texte: string;
  style?: "fort" | "code";
  /** Lien vers l'objet Govern One cité (route réelle). */
  href?: string;
};

export type GroupeHistorique = "Aujourd'hui" | "Hier" | "7 derniers jours";

/** Session d'échange passée avec l'assistant. */
export type SessionHistorique = {
  id: string;
  titre: string;
  groupe: GroupeHistorique;
  /** Horodatage et thème (ex. « 11:15 UTC · Matrice des risques »). */
  meta: string;
  /** Texte de référence de la session active (ex. « Circulaire 04-2021/CB »). */
  reference?: string;
  /** Question d'origine, réutilisable comme suggestion. */
  question: string;
};

export type Capacite = { id: string; libelle: string; active: boolean };

/** Obligation détaillée dans une réponse, rattachée à une citation. */
export type ObligationReponse = {
  citation: number;
  titre: string;
  statut: "valide" | "suggestion";
  statutLibelle: string;
  texte: string;
};

export type MessageUtilisateur = { id: string; role: "utilisateur"; auteur: string; initiales: string; heure: string; texte: string };

export type MessageAssistant = {
  id: string;
  role: "assistant";
  /** Horodatage, latence et volume (ex. « 14:32:12 UTC · Latence 1.4s · 840 tokens »). */
  meta: string;
  introduction: Segment[];
  obligations: ObligationReponse[];
  recommandation?: { titre: string; segments: Segment[] };
  /** Questions de suivi proposées (cliquables). */
  suggestions?: string[];
};

export type Message = MessageUtilisateur | MessageAssistant;

export type ObjetRattache = {
  type: string;
  icone: string;
  ton: "secondary" | "error";
  code: string;
  href: string;
};

/** Source juridique officielle associée à une citation [n]. */
export type SourceOfficielle = {
  citation: number;
  titre: string;
  badge: string;
  chapitre: string;
  article: string;
  extrait: string;
  journal: string;
  reference: string;
  statut: string;
  force: string;
  revue: string;
  objets: ObjetRattache[];
  pages: number;
};

/** Réponse simulée sélectionnée par mots-clés. */
export type ReponseSimulee = {
  motsCles: string[];
  reponse: Omit<MessageAssistant, "id" | "meta" | "role">;
};

export type EspaceGovernAI = {
  notice: { titre: string; zone: string; texte: string };
  usage: { utilisees: number; quota: number; modele: string; securite: string; hebergement: string; chiffrement: string };
  sessions: SessionHistorique[];
  totalSessions: number;
  capacites: Capacite[];
  habilitation: string;
  conversation: { titre: string; date: string; corpus: string; messages: Message[] };
  sources: SourceOfficielle[];
  perimetres: string[];
  couverture: { titre: string; pourcentage: number; libelle: string; detail: string };
  reponses: ReponseSimulee[];
  reponseParDefaut: Omit<MessageAssistant, "id" | "meta" | "role">;
};
