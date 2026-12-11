import type { OngletModule } from "@/features/commun/cadre-onglets";
import type { EthiqueApi } from "@/lib/api/ethique-reel";

const enAttente = (s: string) => ["pending", "pending-approval", "to-approve", "submitted"].includes(s);
const ouvert = (s: string) => !["closed", "destroyed", "inadmissible"].includes(s);

/** Onglets des écrans réels Anticorruption. */
export const ONGLETS_ETHIQUE: readonly OngletModule<EthiqueApi>[] = [
  {
    href: "/anti-corruption/declarations",
    libelle: "Cadeaux et invitations",
    icone: "redeem",
    titre: "Cadeaux, invitations et avantages",
    description: "Déclarés par chacun, approuvés au-delà du seuil de l’entité, cumulés par tiers sur l’année.",
    compteur: (d) => d.aApprouver.length || d.cadeaux.filter((c) => enAttente(c.statut)).length,
  },
  {
    href: "/anti-corruption/conflits",
    libelle: "Conflits d’intérêts",
    icone: "balance",
    titre: "Conflits d’intérêts",
    description: "Déclarés par chacun, qualifiés par la conformité ; la récusation écarte la personne des dossiers concernés.",
    compteur: (d) => d.conflits.filter((c) => !c.finLe).length,
  },
  {
    href: "/anti-corruption/signalements",
    libelle: "Signalements",
    icone: "campaign",
    titre: "Signalements",
    description: "Accusé de réception sous 7 jours, qualification, enquête, clôture puis destruction certifiée.",
    compteur: (d) => d.signalements.filter((s) => ouvert(s.statut)).length,
  },
  {
    href: "/anti-corruption/dispositif",
    libelle: "Dispositif",
    icone: "shield_person",
    titre: "Dispositif anticorruption",
    description: "Qui porte le dispositif, les seuils de chaque entité et la durée de conservation des signalements.",
  },
];
