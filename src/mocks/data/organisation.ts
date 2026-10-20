import type { Filiale, Utilisateur } from "@/types/commun";

/** Groupe Atlantique et ses entités (périmètre de supervision consolidée). */
export const filiales: Filiale[] = [
  { id: "senegal", nom: "Banque Atlantique", nomCourt: "Filiale Sénégal", site: "Siège Sénégal", juridiction: "UEMOA", regulateur: "Commission Bancaire de l'UMOA" },
  { id: "cote-ivoire", nom: "Filiale Côte d'Ivoire", nomCourt: "Filiale Côte d'Ivoire", site: "Abidjan Plateau", juridiction: "UEMOA", regulateur: "Commission Bancaire de l'UMOA" },
  { id: "cameroun", nom: "Filiale Cameroun", nomCourt: "Filiale Cameroun", site: "Douala", juridiction: "CEMAC", regulateur: "COBAC" },
  { id: "paris", nom: "Bureau Paris", nomCourt: "Bureau Paris", site: "Représentation Europe", juridiction: "ACPR", regulateur: "ACPR" },
];

/** Collaborateurs du Groupe Atlantique cités dans l'application. */
export const utilisateurs: Utilisateur[] = [
  { id: "u-okonkwo", prenom: "Adesuwa", nom: "Okonkwo", initiales: "AO", fonction: "Directrice Conformité & Risques", fonctionCourte: "RCCI • Dir. Conformité", email: "a.okonkwo@groupe-atlantique.sn", filiale: "senegal" },
  { id: "u-diallo", prenom: "Mamadou", nom: "Diallo", initiales: "MD", fonction: "Responsable LCB-FT adjoint", email: "m.diallo@groupe-atlantique.sn", filiale: "senegal" },
  { id: "u-toure", prenom: "Koffi", nom: "Touré", initiales: "KT", fonction: "Responsable de la Sécurité des SI", fonctionCourte: "CISO • Sécurité SI", email: "k.toure@groupe-atlantique.sn", filiale: "senegal" },
  { id: "u-bah", prenom: "Seydou", nom: "Bah", initiales: "SB", fonction: "Responsable Habilitations SI", email: "s.bah@groupe-atlantique.sn", filiale: "senegal" },
  { id: "u-ba", prenom: "Mariama", nom: "Ba", initiales: "MB", fonction: "Responsable Pôle LCB-FT", fonctionCourte: "Resp. Pôle LCB-FT", email: "m.ba@groupe-atlantique.sn", filiale: "senegal" },
  { id: "u-ndiaye", prenom: "Babacar", nom: "Ndiaye", initiales: "BN", fonction: "Directeur SI & Télécoms", fonctionCourte: "Directeur SI & Télécoms", email: "b.ndiaye@groupe-atlantique.sn", filiale: "senegal" },
  { id: "u-kone", prenom: "Moussa", nom: "Koné", initiales: "MK", fonction: "Directeur des Risques de Crédit", fonctionCourte: "Dir. Risques de Crédit", email: "m.kone@groupe-atlantique.sn", filiale: "senegal" },
];
