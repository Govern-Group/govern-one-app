import type { Option } from "@/features/commun/operation-champs";
import { objet, premier, texte } from "@/lib/api/brut";

export const TYPES_INSTANCE: Option[] = [
  { value: "board", label: "Conseil" },
  { value: "committee", label: "Comité" },
  { value: "assembly", label: "Assemblée" },
  { value: "other", label: "Autre" },
];
export const PERIODICITES: Option[] = [
  { value: "monthly", label: "Mensuelle" },
  { value: "quarterly", label: "Trimestrielle" },
  { value: "semiannual", label: "Semestrielle" },
  { value: "annual", label: "Annuelle" },
  { value: "ad-hoc", label: "À la demande" },
];
export const FONCTIONS: Option[] = [
  { value: "member", label: "Membre" },
  { value: "president", label: "Président" },
  { value: "secretary", label: "Secrétaire" },
  { value: "guest", label: "Invité" },
];
export const MODES_SEANCE: Option[] = [
  { value: "in-person", label: "Présentiel" },
  { value: "video", label: "Visioconférence" },
  { value: "hybrid", label: "Hybride" },
];
export const TYPES_POINT: Option[] = [
  { value: "information", label: "Information" },
  { value: "deliberation", label: "Délibération" },
  { value: "decision", label: "Décision" },
];
export const PRESENCES: Option[] = [
  { value: "present", label: "Présent" },
  { value: "video", label: "En visioconférence" },
  { value: "proxy", label: "Représenté" },
  { value: "excused", label: "Excusé" },
  { value: "absent", label: "Absent" },
];
export const OUI_NON: Option[] = [
  { value: "true", label: "Oui" },
  { value: "false", label: "Non" },
];
export const lib = (o: Option[], v: string) => o.find((x) => x.value === v)?.label ?? v;
export const nomDe = (v: unknown) => texte(v) || texte(premier(objet(v), "displayName", "name", "email", "userId", "id"));
export const dateEtHeure = (v: unknown) => (texte(v) ? new Date(texte(v)).toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" }) : "–");
