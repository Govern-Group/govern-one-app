import type { EtapeConfirmation } from "@/features/commun/confirmation";

/** Étapes de la fenêtre « Demander une preuve » (bandeau). */
export const ETAPES_DEMANDE_PREUVE: EtapeConfirmation[] = [
  {
    id: "preuve",
    label: "Preuve",
    champs: [
      { nom: "titre", label: "Preuve demandée", requis: true },
      {
        nom: "objet",
        label: "Objet à justifier",
        aide: "Référence d’un contrôle, d’une action, d’une obligation ou d’un tiers.",
      },
    ],
  },
  {
    id: "destinataire",
    label: "Destinataire",
    champs: [
      {
        nom: "type",
        label: "Destinataire",
        type: "cartes",
        requis: true,
        defaut: "interne",
        options: [
          { value: "interne", label: "Collègue", icone: "badge" },
          { value: "externe", label: "Tiers externe", icone: "domain" },
        ],
      },
      {
        nom: "destinataire",
        label: "Nom ou adresse électronique",
        requis: true,
      },
    ],
  },
  {
    id: "echeance",
    label: "Échéance",
    champs: [
      { nom: "echeance", label: "Échéance", type: "date", requis: true },
      { nom: "message", label: "Message", type: "zone" },
    ],
  },
];
