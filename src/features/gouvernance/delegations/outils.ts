import type { ActeurDelegation, Delegation, RegistreDelegations, StatutDelegation } from "@/types/gouvernance-delegations";

const JOUR = 86_400_000;

/** « 2025-04-01 » → « 01/04/2025 ». */
export function dateFr(iso: string) {
  const [a, m, j] = iso.split("-");
  return `${j}/${m}/${a}`;
}

function temps(iso: string) {
  const [a, m, j] = iso.split("-").map(Number);
  return Date.UTC(a, m - 1, j);
}

/** Nombre de jours de `de` à `a` (négatif si `a` est antérieure). */
export function joursEntre(de: string, a: string) {
  return Math.round((temps(a) - temps(de)) / JOUR);
}

/** Ajoute des jours à une date ISO. */
export function ajouterJours(iso: string, jours: number) {
  return new Date(temps(iso) + jours * JOUR).toISOString().slice(0, 10);
}

const NOMBRE = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 });
/** Entier groupé par milliers avec une espace insécable (rendu identique quelle que soit la police). */
const ENTIER = {
  format: (n: number) =>
    Math.round(n)
      .toString()
      .replace(/\B(?=(\d{3})+(?!\d))/g, " "),
};

/** Montant complet en XOF (« 2 500 000 000 XOF »). */
export function xof(montant: number) {
  return `${ENTIER.format(montant)} XOF`;
}

/** Montant abrégé en XOF (« 2,5 Md XOF », « 750 M XOF »). */
export function xofAbrege(montant: number) {
  if (montant >= 1e9) return `${NOMBRE.format(montant / 1e9)} Md XOF`;
  if (montant >= 1e6) return `${NOMBRE.format(montant / 1e6)} M XOF`;
  return xof(montant);
}

export const STATUTS: Record<StatutDelegation, { libelle: string; pluriel: string; icone: string; classes: string }> = {
  active: { libelle: "Active", pluriel: "Actives", icone: "check_circle", classes: "bg-secondary-fixed text-on-secondary-fixed-variant" },
  planifiee: { libelle: "Planifiée", pluriel: "Planifiées", icone: "schedule", classes: "bg-info-tint text-info" },
  expiree: { libelle: "Expirée", pluriel: "Expirées", icone: "event_busy", classes: "bg-surface-container text-on-surface-variant" },
  revoquee: { libelle: "Révoquée", pluriel: "Révoquées", icone: "block", classes: "bg-error-container text-on-error-container" },
};

export const ORDRE_STATUTS: StatutDelegation[] = ["active", "planifiee", "expiree", "revoquee"];

export const NIVEAUX = ["Conseil", "Direction générale", "Directeur", "Responsable"] as const;

export function acteurParId(registre: Pick<RegistreDelegations, "acteurs">, id: string): ActeurDelegation | undefined {
  return registre.acteurs.find((a) => a.id === id);
}

/** Jours restants avant la fin d'une délégation active (ou avant sa prise d'effet si planifiée). */
export function joursRestants(d: Delegation, reference: string) {
  return joursEntre(reference, d.statut === "planifiee" ? d.debut : d.fin);
}

/** Délégation active dont l'échéance tombe dans la fenêtre d'alerte. */
export function expireBientot(d: Delegation, reference: string, seuil: number) {
  if (d.statut !== "active") return false;
  const j = joursEntre(reference, d.fin);
  return j >= 0 && j <= seuil;
}

export type Alerte = {
  id: string;
  delegationId: string;
  type: "expiration" | "conflit" | "prise-effet" | "subdelegation";
  titre: string;
  detail: string;
  icone: string;
  ton: "warning" | "danger" | "info";
};

/** Contrôle d'une subdélégation : l'acte parent doit l'autoriser et le plafond rester dans la limite. */
export function controleSubdelegation(d: Delegation, delegations: Delegation[]) {
  if (!d.parentId) return null;
  const parent = delegations.find((p) => p.id === d.parentId);
  if (!parent) return { conforme: false, motif: `Délégation mère ${d.parentId} introuvable` };
  if (!parent.subdelegation.autorisee) return { conforme: false, motif: `${parent.id} n'autorise pas la subdélégation` };
  if (parent.plafond !== null && d.plafond !== null && d.plafond > parent.plafond) return { conforme: false, motif: `Plafond supérieur à celui de ${parent.id} (${xofAbrege(parent.plafond)})` };
  if (joursEntre(parent.fin, d.fin) > 0) return { conforme: false, motif: `Échéance postérieure à celle de ${parent.id} (${dateFr(parent.fin)})` };
  return { conforme: true, motif: `Dans les limites de ${parent.id}` };
}

/** Alertes du registre, calculées à la date de situation. */
export function calculerAlertes(delegations: Delegation[], reference: string, seuil: number): Alerte[] {
  const alertes: Alerte[] = [];
  for (const d of delegations) {
    if (expireBientot(d, reference, seuil)) {
      const j = joursEntre(reference, d.fin);
      alertes.push({
        id: `${d.id}-exp`,
        delegationId: d.id,
        type: "expiration",
        titre: `${d.id} expire dans ${j} jours`,
        detail: `${d.intitule} · échéance le ${dateFr(d.fin)}. Prolonger ou laisser expirer avant la revue du Conseil.`,
        icone: "hourglass_bottom",
        ton: "warning",
      });
    }
    if (d.conflitSod && (d.statut === "active" || d.statut === "planifiee")) {
      alertes.push({
        id: `${d.id}-sod`,
        delegationId: d.id,
        type: "conflit",
        titre: `Conflit de séparation des tâches · ${d.id}`,
        detail: `${d.conflitSod.libelle} (${d.conflitSod.code}, ${d.conflitSod.reference}).`,
        icone: "safety_divider",
        ton: "danger",
      });
    }
    if (d.statut === "planifiee") {
      const j = joursEntre(reference, d.debut);
      if (j >= 0 && j <= seuil) {
        alertes.push({
          id: `${d.id}-eff`,
          delegationId: d.id,
          type: "prise-effet",
          titre: `${d.id} prend effet dans ${j} jours`,
          detail: `${d.intitule} à compter du ${dateFr(d.debut)} · informer les contreparties concernées.`,
          icone: "event_upcoming",
          ton: "info",
        });
      }
    }
    if (d.statut === "active" || d.statut === "planifiee") {
      const ctrl = controleSubdelegation(d, delegations);
      if (ctrl && !ctrl.conforme) {
        alertes.push({ id: `${d.id}-sub`, delegationId: d.id, type: "subdelegation", titre: `Subdélégation non conforme · ${d.id}`, detail: ctrl.motif, icone: "account_tree", ton: "danger" });
      }
    }
  }
  return alertes;
}

function normaliser(texte: string) {
  return texte
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

/** Recherche plein texte sur une délégation et ses parties. */
export function correspond(d: Delegation, recherche: string, acteurs: ActeurDelegation[]) {
  if (!recherche) return true;
  const noms = acteurs.filter((a) => a.id === d.delegantId || a.id === d.delegataireId).flatMap((a) => [a.nom, a.fonction]);
  const corpus = [d.id, d.intitule, ...d.perimetre, ...d.bases.map((b) => b.libelle), ...noms].join(" ");
  return normaliser(corpus).includes(normaliser(recherche));
}
