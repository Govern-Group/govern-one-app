import type { Action } from "@/types/actions";

/** Actions prioritaires sous gouvernance (plan de 68 actions). */
export const actions: Action[] = [
  { id: "ACT-LCB-014", titre: "Mise à jour du registre des Personnes Politiquement Exposées (PEP)", icone: "error", assigneId: "u-diallo", assigne: "M. Diallo", echeance: "14/03/2025", statut: "en-retard", statutLibelle: "En retard de 4j" },
  { id: "ACT-RSK-022", titre: "Rapport de revue périodique du ratio de division des risques", icone: "schedule", assigneId: "u-okonkwo", assigne: "A. Okonkwo", echeance: "18/03/2025", statut: "urgent", statutLibelle: "Urgent (48h)" },
  { id: "ACT-CYBER-101", titre: "Test annuel de restauration des sauvegardes chiffrées PRA", icone: "event_repeat", assigneId: "u-toure", assigne: "K. Touré", echeance: "25/03/2025", statut: "planifie", statutLibelle: "Planifié" },
  { id: "ACT-SEC-037", titre: "Remédiation de l'exception d'habilitation SWIFT Alliance", icone: "sync_alt", assigneId: "u-bah", assigne: "S. Bah", echeance: "30/03/2025", statut: "en-cours", statutLibelle: "En cours" },
  { id: "ACT-REG-009", titre: "Déclaration trimestrielle de liquidité à la Commission Bancaire", icone: "send_time_extension", assigneId: "u-okonkwo", assigne: "A. Okonkwo", echeance: "05/04/2025", statut: "a-lancer", statutLibelle: "À lancer" },
];

/** Nombre total d'actions du plan. */
export const totalActionsPlan = 68;
